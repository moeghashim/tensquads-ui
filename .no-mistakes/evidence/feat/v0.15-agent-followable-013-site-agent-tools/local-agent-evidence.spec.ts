import { test, expect, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openPreview, expectAccessible, expectNoHorizontalScroll } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9F27ZJSR63WX7EJ76C2R90E';
async function registry(page: Page) {
 await page.addInitScript(() => {
  const w = window as any; w.tools = {}; w.toolLog = [];
  Object.defineProperty(document, 'modelContext', { configurable:true, value: {
   registerTool(tool:any, options:any) { w.tools[tool.name] = tool; w.toolLog.push(['register',tool.name]); options?.signal?.addEventListener('abort',()=> {delete w.tools[tool.name]; w.toolLog.push(['abort',tool.name]);}); return Promise.resolve(); },
   unregisterTool(name:string) { delete w.tools[name]; w.toolLog.push(['unregister',name]); }
  }});
 });
}
async function call(page: Page, name: string, args: any = {}) {
 return page.evaluate(async ({name,args}) => {
  const w = window as any;
  const key = Object.keys(w.tools).find(k=>k===name || k.endsWith('_'+name));
  if (!key) throw new Error('Missing '+name+': '+Object.keys(w.tools));
  const result = await w.tools[key].execute(args, { signal: new AbortController().signal });
  if (result?.content) return JSON.parse(result.content.find((c:any)=>c.type==='text').text);
  return result;
 }, {name,args});
}
async function snapshot(page: Page) { return call(page,'snapshot'); }
const node = (page:Page,id:string) => page.locator(`[data-node-id="${id}"]`);

test('registered WebMCP tools read and mutate the local builder but refuse delete and dashboard money',async ({page})=>{
 await registry(page); await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/nodes');
 await expect.poll(()=>page.evaluate(()=>Object.keys((window as any).tools).length)).toBe(3);
 const before = await snapshot(page); console.log('SNAPSHOT',JSON.stringify(before).slice(0,1800));
 const entries = Array.isArray(before) ? before : before.components;
 const canvas = entries.find((e:any)=>e.component==='workflow-canvas'&&!e.offPage);
 expect(canvas.nodes).toHaveLength(6);
 const selected = await call(page,'act',{steps:[{ref:canvas.ref,action:'select',args:[['faq'],[]]}]});
 expect(selected.ok).toBe(true);
 await expect(node(page,'faq')).toHaveAttribute('aria-selected','true');
 const current = await snapshot(page); const list = Array.isArray(current)?current:current.components;
 const remove = list.find((e:any)=>e.component==='workflow-canvas-remove'&&!e.offPage);
 const denied = await call(page,'act',{steps:[{ref:remove.ref,action:'remove'}]});
 expect(denied.ok).toBe(false); await expect(node(page,'faq')).toBeVisible();
 await page.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:'Nodes'}).click();
 await expect.poll(()=>page.evaluate(()=>Object.keys((window as any).tools).length)).toBe(0);
 const cleanup = await page.evaluate(()=>(window as any).toolLog);
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/dashboards/home');
 await expect.poll(()=>page.evaluate(()=>Object.keys((window as any).tools).length)).toBe(3);
 const dashboard = await snapshot(page); const cards = Array.isArray(dashboard)?dashboard:dashboard.components;
 const guarded = cards.filter((e:any)=>!e.offPage&&e.confirm&&e.actions.includes('press'));
 expect(guarded.length).toBeGreaterThan(0);
 const money = guarded.find((e:any)=>/1042|damaged|refund/i.test(JSON.stringify(e)));
 expect(money).toBeTruthy();
 const beforeCount = await page.locator('.approval-list > *').count();
 const moneyDenied = await call(page,'act',{steps:[{ref:money.ref,action:'press'}]});
 expect(moneyDenied.ok).toBe(false);
 await expect(page.locator('.approval-list > *')).toHaveCount(beforeCount);
 await expect(page.locator('.sent-commands')).toHaveCount(0);
 await page.screenshot({path:`${evidence}/dashboard-money-guard.png`,fullPage:true});
 await writeFile(`${evidence}/webmcp-runtime.json`,JSON.stringify({surface:'Real built preview and UI SDK; synthetic document.modelContext browser API only',builder:before,selected,denied,cleanup,dashboard,moneyDenied,approvalCount:beforeCount},null,2));
});

test('selection interference cannot rename an existing node; modal shortcuts cannot edit graph',async ({page})=>{
 await registry(page); await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/nodes');
 await page.getByRole('button',{name:'Watch Petra build'}).click();
 const panel=page.getByRole('complementary',{name:'Petra build log'});
 await expect(panel.getByRole('listitem').nth(0)).toHaveAttribute('data-status','done');
 const insertedState=await snapshot(page);
 const interleave=await call(page,'act',{steps:[{ref:'Workflow canvas',action:'select',args:[['refund'],[]]}]});
 expect(interleave.ok).toBe(true);
 await expect(page.getByRole('textbox',{name:'Title',exact:true})).toHaveValue('Refund agent');
 const dialog=page.getByRole('alertdialog',{name:'Confirm step deletion'});
 await expect(dialog).toBeVisible();
 await expect(node(page,'refund')).toContainText('Refund agent');
 await expect(node(page,'step-1')).toContainText('Order follow-up');
 const before = await snapshot(page);
 const cancel=dialog.getByRole('button',{name:'Cancel'}); await cancel.focus();
 for(const key of ['Delete','Backspace','a','v','s','Control+z','Control+Shift+z','Control+d','Control+k','Control+Shift+l','Control+Shift+t','Meta+z','Meta+d','Meta+k']) await page.keyboard.press(key);
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('tensquads:site-search')));
 await expect(dialog).toBeVisible(); await expect(page.getByRole('dialog',{name:'Search workflow'})).toHaveCount(0);
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 const after = await snapshot(page);
 const canvas=(s:any)=> (Array.isArray(s)?s:s.components).find((e:any)=>e.component==='workflow-canvas'&&!e.offPage);
 expect(canvas(after).nodes).toEqual(canvas(before).nodes);
 expect(canvas(after).connections).toEqual(canvas(before).connections);
 await page.screenshot({path:`${evidence}/builder-confirmation-guard.png`,fullPage:true});
 await cancel.click(); await expect(panel).toHaveAttribute('data-phase','done');
 await expect(node(page,'faq')).toBeVisible();
 await page.screenshot({path:`${evidence}/builder-completed.png`,fullPage:true});
 const history=[];
 for(let i=0;i<4;i++) { await page.getByRole('button',{name:'Undo (⌘Z)'}).click(); const s=canvas(await snapshot(page));history.push({nodes:s.nodes,connections:s.connections}); }
 await expect(node(page,'step-1')).toHaveCount(0); await expect(node(page,'refund')).toContainText('Refund agent');
 const initialNode=canvas(insertedState).nodes.find((n:any)=>n.id==='step-1');
 expect(canvas(before).nodes.find((n:any)=>n.id==='step-1')).toMatchObject({x:700,y:120});
 expect(history[0].nodes.find((n:any)=>n.id==='step-1')).toMatchObject({x:initialNode.x,y:initialNode.y});
 expect(history[2].nodes.find((n:any)=>n.id==='step-1').title).toBe(initialNode.title);
 expect(history[1].connections.some((e:any)=>e.from==='Order follow-up'&&e.to==='End')).toBe(false);
 await writeFile(`${evidence}/builder-interference-history.json`,JSON.stringify({interleave,before:canvas(before),after:canvas(after),history},null,2));
});

test('Petra translated log and dashboard note render in both locales and themes at desktop and mobile',async ({page})=>{
 for(const locale of ['en','ar'] as const) for(const theme of ['light','dark'] as const) {
  await page.setViewportSize({width:1440,height:900}); await page.emulateMedia({reducedMotion:'reduce'});
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/nodes');
  await page.getByRole('button',{name:locale==='ar'?'شاهد بترا تبني':'Watch Petra build'}).click();
  const dialog=page.getByRole('alertdialog'); await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:locale==='ar'?'إلغاء':'Cancel',exact:true}).click();
  const panel=page.getByRole('complementary',{name:locale==='ar'?'سجل بناء بترا':'Petra build log'});
  await expect(panel).toHaveAttribute('data-phase','done'); await expect(panel).toHaveAttribute('data-reduced-motion','true');
  await expect(panel).toContainText(locale==='ar'?'متابعة الطلب':'Order follow-up');
  await expectAccessible(page); await page.screenshot({path:`${evidence}/petra-${locale}-${theme}-1440.png`,fullPage:true});
  await expectNoHorizontalScroll(page); await page.screenshot({path:`${evidence}/petra-${locale}-${theme}-390.png`,fullPage:true});
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/dashboards/home');
  await expect(page.locator('.dashboard-agent-note')).toBeVisible();
  await expectAccessible(page); await expectNoHorizontalScroll(page);
  await page.screenshot({path:`${evidence}/dashboard-${locale}-${theme}-390.png`,fullPage:true});
 }
});
