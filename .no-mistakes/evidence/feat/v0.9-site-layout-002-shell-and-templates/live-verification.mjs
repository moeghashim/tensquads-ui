import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const require = createRequire(process.cwd() + '/package.json');
const { chromium, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const evidence = '~/.no-mistakes/evidence/01M92X2V22EMN7AW9XT5G44VVT';
const browser = await chromium.launch();
const context = await browser.newContext({baseURL:'http://127.0.0.1:5197', reducedMotion:'reduce'});
const page = await context.newPage();
const results = [];
const observations = [];
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
async function open(route, width=1440, locale='en', theme='light') {
 await page.setViewportSize({width,height:900});
 await page.goto(`${route}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.evaluate(()=>document.fonts.ready);
}
async function shot(name) {
 await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true,animations:'disabled'});
}
async function scenario(name, fn) {
 try {await fn(); results.push({name,result:'pass'});}
 catch(e) {results.push({name,result:'fail',error:String(e),stack:e.stack}); await shot(`failure-${results.length}`).catch(()=>{});}
 await writeFile(`${evidence}/live-results.json`,JSON.stringify({results,observations,errors},null,2));
}
try {
await scenario('Responsive site shell and keyboard drawer navigation', async()=>{
 for(const route of ['/', '/components', '/templates', '/templates/team-board']) {
  for(const width of [390,768,1023,1024,1440]) {
   await open(route,width);
   const box=await page.locator('.site-header').boundingBox();
   expect(box).toMatchObject({x:0,width,height:64});
   const menu=page.locator('.site-header').getByRole('button',{name:'Menu',exact:true});
   if(width<1024) await expect(menu).toBeVisible(); else await expect(menu).toBeHidden();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   observations.push({route,width,header:box,menuVisible:await menu.isVisible()});
  }
 }
 await open('/templates',390);
 await page.keyboard.press('Tab');
 await expect(page.locator('.site-skip')).toBeFocused();
 expect(await page.locator('.site-skip').evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 await shot('mobile-skip-focus');
 const trigger=page.getByRole('button',{name:'Menu',exact:true});
 await trigger.press('Enter');
 const drawer=page.getByRole('dialog');
 await expect(drawer).toBeVisible();
 await expect(drawer.getByRole('button',{name:'Close',exact:true})).toBeVisible();
 for(let i=0;i<24;i++) {await page.keyboard.press('Tab'); await expect.poll(()=>drawer.evaluate(e=>e.contains(document.activeElement))).toBe(true);}
 for(let i=0;i<24;i++) {await page.keyboard.press('Shift+Tab'); await expect.poll(()=>drawer.evaluate(e=>e.contains(document.activeElement))).toBe(true);}
 await shot('mobile-menu-focus-trap');
 await page.keyboard.press('Escape');
 await expect(drawer).toHaveCount(0); await expect(trigger).toBeFocused();
});
await scenario('Sidebar-only Templates filtering survives navigation, reload and invalid group input', async()=>{
 await open('/templates',1440);
 await expect(page.getByRole('main').getByRole('tablist')).toHaveCount(0);
 await page.locator('.sl-sidebar').getByRole('link',{name:/^Data/}).press('Enter');
 await expect(page.locator('.tpl-grid .tpl-card')).toHaveCount(3);
 await expect(page).toHaveURL(/group=data/);
 await shot('desktop-data-filter');
 await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await expect(page.locator('.tpl-grid .tpl-card')).toHaveCount(3);
 await page.goBack(); await expect(page.locator('.tpl-featured')).toBeVisible();
 await page.goto('/templates?locale=en&theme=light&group=invalid');
 await expect(page.locator('.tpl-featured')).toBeVisible();
 await expect(page.locator('.tpl-grid .tpl-card')).toHaveCount(6);
 await open('/templates',390);
 await page.getByRole('button',{name:'Menu',exact:true}).click();
 await page.getByRole('dialog').getByRole('link',{name:/^Workspace/}).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.locator('.tpl-grid .tpl-card')).toHaveCount(2);
 await expect(page).toHaveURL(/group=workspace/);
 await shot('mobile-workspace-filter');
});
await scenario('Fit retains desktop layout at 1280px and 390px mode stays usable without toolbar wrapping', async()=>{
 for(const width of [1440,1024,390]) {
  await open('/templates/team-board',width);
  const bar=page.locator('.stage-bar');
  await bar.getByRole('radio',{name:'Fit',exact:true}).click();
  const frame=page.frameLocator('.stage-frame');
  await expect(frame.locator('html')).toHaveAttribute('data-hydrated','true');
  await expect.poll(()=>frame.locator('html').evaluate(()=>window.innerWidth)).toBe(1280);
  await expect(frame.getByRole('navigation',{name:'Workspace navigation'})).toBeVisible();
  expect(await bar.evaluate(e=>{const rs=[...e.querySelectorAll('button,[role="radio"]')].map(x=>x.getBoundingClientRect()); return Math.max(...rs.map(r=>r.top))<Math.min(...rs.map(r=>r.bottom));})).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await bar.scrollIntoViewIfNeeded();
  await shot(`fit-${width}`);
  await bar.getByRole('radio',{name:'390px',exact:true}).click();
  if(width>=1024) await expect.poll(()=>frame.locator('html').evaluate(()=>window.innerWidth)).toBe(390);
  else {const phoneWidth=await frame.locator('html').evaluate(()=>window.innerWidth); expect(phoneWidth).toBeLessThanOrEqual(390); expect(phoneWidth).toBeGreaterThan(0); expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width); observations.push({width,phoneWidth});}
  await expect(bar.getByRole('radio',{name:'390px',exact:true})).toBeChecked();
  await bar.getByRole('radio',{name:'Components used',exact:true}).click();
  await expect(page.locator('.stage-box .doc-comp-link').first()).toBeVisible();
  await bar.getByRole('radio',{name:'Preview',exact:true}).click();
 }
});
await scenario('Expand consumes nested menu Escape before closing from iframe focus and restores focus', async()=>{
 await open('/templates/team-board');
 const trigger=page.getByRole('button',{name:'Expand',exact:true}); await trigger.click();
 const dialog=page.getByRole('dialog',{name:'Team board'}); await expect(dialog).toBeVisible();
 const frame=page.frameLocator('.sl-expand-dialog__frame');
 await expect(frame.locator('html')).toHaveAttribute('data-hydrated','true');
 await frame.getByRole('button',{name:'Mention a member'}).click();
 await expect(frame.getByRole('menu')).toBeVisible(); await shot('expanded-nested-menu');
 await page.keyboard.press('Escape'); await expect(frame.getByRole('menu')).toBeHidden(); await expect(dialog).toBeVisible();
 await frame.getByRole('textbox',{name:'Message the team or @mention a squadmate'}).focus();
 await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused();
});
await scenario('Arabic RTL and both themes preserve template layout, localized drawer labels and accessibility', async()=>{
 for(const locale of ['en','ar']) for(const theme of ['light','dark']) for(const route of ['/templates','/templates/team-board']) {
  await open(route,1440,locale,theme);
  const side=await page.locator('.sl-sidebar').boundingBox();
  expect(side.width).toBe(248); expect(locale==='ar'?side.x+side.width:side.x).toBe(locale==='ar'?1440:0);
  if(route==='/templates') await expect(page.locator('.sl-rail')).toHaveCount(0);
  else {const rail=await page.locator('.sl-rail').boundingBox(); expect(rail.width).toBe(240); expect(locale==='ar'?rail.x:rail.x+rail.width).toBe(locale==='ar'?0:1440);}
  const axe=await new AxeBuilder({page}).analyze(); expect(axe.violations).toEqual([]);
  await shot(`${route.endsWith('team-board')?'article':'index'}-${locale}-${theme}-desktop`);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const menu=page.getByRole('button',{name:locale==='ar'?'القائمة':'Menu',exact:true}); await menu.click();
  const drawer=page.getByRole('dialog'); await expect(drawer.getByRole('button',{name:locale==='ar'?'إغلاق':'Close',exact:true})).toBeVisible();
  await shot(`${route.endsWith('team-board')?'article':'index'}-${locale}-${theme}-mobile-menu`);
  await drawer.getByRole('button',{name:locale==='ar'?'إغلاق':'Close',exact:true}).click();
  await expect(drawer).toHaveCount(0); await expect(menu).toBeFocused();
 }
});
} finally {await browser.close();}
console.log(JSON.stringify({results,observations,errors},null,2));
process.exitCode=results.some(r=>r.result==='fail')?1:0;
