import { writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { openPreview, expectAccessible, expectNoHorizontalScroll } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9F27ZJSR63WX7EJ76C2R90E';
const node = (page: Page, id: string) => page.locator(`[data-node-id="${id}"]`);
async function host(page: Page) {
 await page.addInitScript(() => {
  const tools = new Map();
  (window as any).localTools = tools;
  Object.defineProperty(document, 'modelContext', {configurable:true, value:{registerTool(tool: any, options: any) {
   tools.set(tool.name, tool);
   options.signal.addEventListener('abort', () => tools.delete(tool.name), {once:true});
   return Promise.resolve();
  }}});
 });
}
async function invoke(page: Page, name: string, input: any = {}) {
 return page.evaluate(async ({name,input}) => (window as any).localTools.get(name).execute(input, {signal:new AbortController().signal}), {name,input});
}
async function ready(page: Page) { await expect.poll(() => page.evaluate(() => (window as any).localTools?.size)).toBe(3); }
async function shot(page: Page, name: string) { await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true,animations:'disabled'}); }

test('live registered tools preserve the inserted node through interleaving and undo every edit', async ({page}) => {
 await host(page); await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/nodes'); await ready(page);
 await page.getByRole('button',{name:'Watch Petra build'}).click();
 const panel = page.getByRole('complementary',{name:'Petra build log'});
 await expect(panel.locator('li').first()).toHaveAttribute('data-status','done');
 const select = await invoke(page,'act',{steps:[{ref:'Workflow canvas',action:'select',args:[['refund'],[]]}]});
 expect(select.ok).toBe(true);
 await expect(page.getByRole('textbox',{name:'Title',exact:true})).toHaveValue('Refund agent');
 const dialog = page.getByRole('alertdialog'); await expect(dialog).toBeVisible();
 await expect(node(page,'refund')).toContainText('Refund agent');
 await expect(node(page,'step-1')).toContainText('Order follow-up');
 await shot(page,'desktop-delete-confirmation');
 await dialog.getByRole('button',{name:'Confirm delete'}).click();
 await expect(panel).toHaveAttribute('data-phase','done');
 const final = await invoke(page,'snapshot');
 await writeFile(`${evidence}/builder-final-snapshot.json`, JSON.stringify(final,null,2));
 const canvas = final.find((entry:any) => entry.label === 'Workflow canvas');
 expect(canvas.positions['step-1']).toEqual({x:700,y:120});
 await expect(page.locator('[data-edge-from="step-1"][data-edge-to="end"]')).toHaveCount(1);
 await expect(node(page,'faq')).toHaveCount(0);
 await shot(page,'desktop-petra-complete');
 const undo = page.getByRole('button',{name:'Undo (⌘Z)'});
 await undo.click(); await expect(node(page,'faq')).toHaveCount(1);
 await undo.click();
 const movedBack = (await invoke(page,'snapshot')).find((entry:any) => entry.label === 'Workflow canvas');
 expect(movedBack.positions['step-1']).not.toEqual({x:700,y:120});
 await undo.click(); await expect(page.locator('[data-edge-from="step-1"][data-edge-to="end"]')).toHaveCount(0);
 await undo.click(); await expect(node(page,'step-1')).not.toContainText('Order follow-up');
 await undo.click(); await expect(node(page,'step-1')).toHaveCount(0);
 await expect(node(page,'refund')).toContainText('Refund agent');
 await shot(page,'desktop-undo-restored');
});

test('live modal blocks Delete Backspace undo duplicate palette tidy theme and external search before Cancel', async ({page}) => {
 await page.setViewportSize({width:1440,height:900}); await page.emulateMedia({reducedMotion:'reduce'});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/nodes');
 await page.getByRole('button',{name:'Watch Petra build'}).click();
 const dialog=page.getByRole('alertdialog'); await expect(dialog).toBeVisible();
 const cancel=dialog.getByRole('button',{name:'Cancel'}); await cancel.focus();
 for (const key of ['Delete','Backspace','a','v','s','Control+z','Control+d','Control+k','Control+Shift+z','Control+Shift+l','Control+Shift+t','Meta+z','Meta+d','Meta+k','Meta+Shift+z','Meta+Shift+l','Meta+Shift+t']) await page.keyboard.press(key);
 await page.evaluate(() => window.dispatchEvent(new CustomEvent('tensquads:site-search')));
 await expect(dialog).toBeVisible(); await expect(cancel).toBeFocused();
 await expect(page.getByRole('dialog',{name:'Search workflow'})).toHaveCount(0);
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(page.locator('[data-node-id]')).toHaveCount(7);
 await cancel.click();
 const panel=page.getByRole('complementary',{name:'Petra build log'});
 await expect(panel).toHaveAttribute('data-phase','done'); await expect(node(page,'faq')).toHaveCount(1);
 await expect(panel).toContainText('Cancelled — kept “Answer from FAQ”');
 await shot(page,'cancel-keeps-faq');
});

test('live missing inserted node stops safely and WebMCP refuses destructive steps', async ({page}) => {
 await host(page); await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/nodes'); await ready(page);
 const initial = await invoke(page,'snapshot');
 const removal=initial.find((entry:any) => entry.component === 'workflow-canvas-remove' && !entry.offPage);
 expect(removal.confirm).toBeTruthy();
 const refused = await invoke(page,'act',{steps:[{ref:removal.ref,action:'remove'}]});
 expect(refused.ok).toBe(false);
 await expect(node(page,'refund')).toHaveCount(1);
 await writeFile(`${evidence}/webmcp-destructive-refusal.json`,JSON.stringify({removal,refused},null,2));
 await page.getByRole('button',{name:'Watch Petra build'}).click();
 const panel=page.getByRole('complementary',{name:'Petra build log'});
 await expect(panel.locator('li').first()).toHaveAttribute('data-status','done');
 await page.keyboard.press('Delete'); await expect(node(page,'step-1')).toHaveCount(0);
 await expect(panel).toHaveAttribute('data-phase','stopped');
 await expect(panel).toContainText('The step no longer exists.');
 await expect(node(page,'refund')).toContainText('Refund agent');
 await shot(page,'removed-node-stops-run');
});

test('live Arabic dark mobile run and dashboard tools render accessible localized surfaces', async ({page}) => {
 await host(page); await page.setViewportSize({width:390,height:844}); await page.emulateMedia({reducedMotion:'reduce'});
 await openPreview(page,{locale:'ar',direction:'rtl',theme:'dark'},'/nodes'); await ready(page);
 await page.getByRole('button',{name:'إجراءات مسار العمل'}).click();
 await page.getByRole('menuitem',{name:'شاهد بترا تبني'}).click();
 const dialog=page.getByRole('alertdialog'); await expect(dialog).toBeVisible();
 await shot(page,'arabic-dark-mobile-confirmation');
 await dialog.getByRole('button',{name:'إلغاء',exact:true}).click();
 const panel=page.getByRole('complementary',{name:'سجل بناء بترا'});
 await expect(panel).toHaveAttribute('data-phase','done'); await expect(panel).toHaveAttribute('data-reduced-motion','true');
 await expect(panel).toContainText('متابعة الطلب'); await expectAccessible(page); await expectNoHorizontalScroll(page);
 await shot(page,'arabic-dark-mobile-petra-complete');
 await openPreview(page,{locale:'ar',direction:'rtl',theme:'dark'},'/dashboards/home'); await ready(page);
 const snap=await invoke(page,'snapshot'); expect(snap.length).toBeGreaterThan(0);
 const query=await invoke(page,'query',{text:'',closed:true});
 await writeFile(`${evidence}/dashboard-agent-responses.json`, JSON.stringify({snapshot:snap,query},null,2));
 await expectAccessible(page); await expectNoHorizontalScroll(page); await shot(page,'arabic-dark-mobile-dashboard');
 await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/dashboards/home'); await ready(page);
 await expect(page.getByText('In a WebMCP browser, an assistant can read this dashboard and answer questions. It cannot approve money without you.')).toBeVisible();
 await shot(page,'english-light-dashboard');
 const english = await invoke(page,'snapshot');
 const approvals = english.filter((entry:any) => entry.label === 'Approve' && entry.confirm);
 expect(approvals).toHaveLength(4);
 const refused = await invoke(page,'act',{steps:[{ref:approvals[0].ref,action:'press'}]});
 expect(refused.ok).toBe(false);
 expect(refused.error.message).toContain('person said no');
 await expect(page.getByRole('button',{name:'Approve',exact:true})).toHaveCount(4);
 const read = await invoke(page,'query',{text:'Refund',closed:true});
 await writeFile(`${evidence}/dashboard-money-refusal.json`,JSON.stringify({approval:approvals[0],refused,read},null,2));
 await page.getByRole('button',{name:'Approve',exact:true}).first().click();
 await expect(page.getByRole('button',{name:'Approve',exact:true})).toHaveCount(3);
 await shot(page,'dashboard-owner-approval');
});
