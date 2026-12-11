import { test, expect, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openPreview } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9JQV31HDGS6GJZ4YWYGH9SG';
async function removeLayer(page: Page) {
 return page.evaluate(() => {
  let removed = 0;
  const visit = (sheet: any) => {
   for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
    const r = sheet.cssRules[i];
    if (r.constructor.name === 'CSSLayerBlockRule' && r.name === 'ui-sdk') { sheet.deleteRule(i); removed++; }
    else if (r.styleSheet) visit(r.styleSheet);
    else if (r.cssRules) visit(r);
   }
  };
  Array.from(document.styleSheets).forEach(visit);
  return removed;
 });
}
async function shot(page: Page, name: string) {
 await page.evaluate(() => document.fonts.ready);
 await page.screenshot({ path: `${evidence}/${name}.png`, fullPage: true, animations: 'disabled' });
}
test('SSR negative control removes upstream layer with JavaScript disabled', async ({ browser }) => {
 const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } });
 const page = await context.newPage();
 const report = [];
 const routes = ['/', ...['Accordion','Tabs','Menu','Select','Dialog','AlertDialog','Drawer','Popover','HoverCard','Tooltip','DateRangePicker','Combobox','Tree','BulkGeneration'].map(n=>`/components/${n}`), '/templates/list-detail'];
 try {
  for (const route of routes) {
   await page.goto(`http://127.0.0.1:5197${route}?locale=en&dir=ltr&theme=light`);
   const hidden = page.locator('[data-slot][hidden]:not([hidden="until-found"])');
   const before = [];
   for (const p of await hidden.all()) { expect(await p.isVisible()).toBe(false); before.push(await p.getAttribute('data-slot')); }
   if (route === '/components/Accordion') await shot(page, 'ssr-accordion-layer');
   expect(await removeLayer(page)).toBeGreaterThan(0);
   const visible = [];
   for (const p of await hidden.all()) if (await p.isVisible()) visible.push(await p.getAttribute('data-slot'));
   report.push({route, hiddenWithLayer: before, visibleWithoutLayer: visible});
   if (visible.length) await shot(page, `negative-${route.replaceAll('/','-') || 'home'}`);
  }
  await writeFile(`${evidence}/ssr-negative-control.json`, JSON.stringify(report, null, 2));
 } finally { await context.close(); }
});
for (const locale of ['en','ar'] as const) for (const legacy of [false,true]) {
 test(`full upstream layer ${legacy ? 'removed' : 'loaded'} icons ${locale} with screenshots`, async ({page})=>{
  const state = {locale, direction: locale==='ar'?'rtl' as const:'ltr' as const, theme:'light' as const};
  const report = [];
  for (const name of ['AgentRun','Menu','Select','Toolbar']) {
   await openPreview(page,state,`/components/${name}`);
   if (legacy) expect(await removeLayer(page)).toBeGreaterThan(0);
   if (name==='Select') await page.getByRole('combobox').first().click();
   const icons = page.locator(name==='AgentRun'?'.ts-agent-run__action-icon[data-mirror]':name==='Menu'?'[data-slot="menu-item-icon"][data-mirror]':name==='Select'?'[data-slot="select-item-icon"][data-mirror]':'.ts-toolbar [data-mirror]');
   expect(await icons.count()).toBeGreaterThan(0);
   for (const icon of await icons.all()) {
    await expect(icon).toBeVisible();
    const flipped = await icon.evaluate(el=>[el,...Array.from(el.querySelectorAll('svg'))].reduce((n,e)=>{
     const s=getComputedStyle(e);
     const scale=s.scale!=='none' && parseFloat(s.scale)<0;
     const transform=s.transform!=='none' && new DOMMatrix(s.transform).a<0;
     return n+Number(scale)+Number(transform);
    },0));
    expect(flipped).toBe(locale==='ar'?1:0);
    report.push({name,flips:flipped});
   }
   if (locale==='ar' || name==='Select') await shot(page, `${name}-${locale}-${legacy?'legacy':'layer'}`);
  }
  await writeFile(`${evidence}/icons-${locale}-${legacy?'legacy':'layer'}.json`, JSON.stringify(report,null,2));
 });
}
for (const locale of ['en','ar'] as const) test(`OTP entry and hidden form input visibility ${locale}`,async({page})=>{
 const state={locale,direction:locale==='ar'?'rtl' as const:'ltr' as const,theme:'light' as const};
 await openPreview(page,state,'/components/OtpInput');
 const otp=page.locator('[data-slot="otp-input"]').first();
 await otp.locator('input').fill('482910');
 await expect(otp.locator('[data-slot="otp-input-slot"]')).toHaveText(['4','8','2','9','1','0']);
 await shot(page,`otp-${locale}`);
 await openPreview(page,state,'/components/Checkbox');
 const checkbox=page.getByRole('checkbox').first();
 await checkbox.focus();
 await page.keyboard.press('Space');
 await expect(checkbox).toHaveAttribute('aria-checked','true');
 for (const input of await page.locator('input[data-slot][aria-hidden="true"][tabindex="-1"]').all()) {
  const box=await input.boundingBox();
  if (box) { expect(box.width).toBeLessThanOrEqual(1); expect(box.height).toBeLessThanOrEqual(1); }
 }
 await shot(page,`checkbox-${locale}`);
});
test('rendered setup CSS entry is first and public Markdown agrees',async({page})=>{
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/get-started');
 const css=page.locator('.get-started-code code').nth(1);
 expect((await css.innerText()).trim().split('\n')[0]).toBe('@import "@tensquads/ui/layer.css";');
 await css.scrollIntoViewIfNeeded();
 await shot(page,'get-started-layer');
 const response=await page.request.get('/get-started.md');
 expect(response.ok()).toBe(true);
 const markdown=await response.text();
 expect(markdown).toContain('@import "@tensquads/ui/layer.css";');
 await writeFile(`${evidence}/get-started.md`,markdown);
});
