import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M92X2V22EMN7AW9XT5G44VVT';
const browser = await chromium.launch();
const rows = [];
async function open(page, route, locale, theme) {
 await page.goto(`http://127.0.0.1:5197${route}?locale=${locale}&dir=${locale === 'ar' ? 'rtl' : 'ltr'}&theme=${theme}`);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.evaluate(() => document.fonts.ready);
}
async function settle(page) {
 for (const frame of page.frames()) await frame.evaluate(async () => {
  await Promise.allSettled(document.getAnimations().filter(a => a.playState === 'running' && Number.isFinite(a.effect?.getTiming().iterations)).map(a => a.finished));
 });
}
try {
 const context = await browser.newContext();
 const page = await context.newPage();
 for (const locale of ['en','ar']) for (const theme of ['light','dark']) for (const route of ['/templates','/templates/team-board']) {
  for (const width of [1440,390]) {
   await page.setViewportSize({width,height:900});
   await open(page,route,locale,theme);
   await expect(page.locator('html')).toHaveAttribute('dir',locale === 'ar' ? 'rtl' : 'ltr');
   await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
   expect(await page.locator('.site-header').boundingBox()).toMatchObject({x:0,width,height:64});
   if (route.endsWith('team-board')) await expect(page.frameLocator('.stage-frame').locator('html')).toHaveAttribute('data-hydrated','true');
   await settle(page);
   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   if (width === 1440) {
    const side = await page.locator('.sl-sidebar').boundingBox();
    expect(side.width).toBe(248);
    expect(side.x).toBe(locale === 'ar' ? 1192 : 0);
    if (route.endsWith('team-board')) {
     const rail = await page.locator('.sl-rail').boundingBox();
     expect(rail).toMatchObject({x:locale === 'ar' ? 0 : 1200,width:240});
    } else await expect(page.locator('.sl-rail')).toHaveCount(0);
   }
   const result = await new AxeBuilder({page}).analyze();
   const filename = `${route.endsWith('team-board')?'template-stage':'template-catalog'}-${locale}-${theme}-${width}.png`;
   await page.screenshot({path:`${evidence}/${filename}`,fullPage:true,animations:'disabled'});
   rows.push({route,locale,theme,width,overflow:false,axe:result.violations.map(v=>({id:v.id,description:v.description,nodes:v.nodes.map(n=>n.target)})),screenshot:filename});
   expect(result.violations).toEqual([]);
  }
 }
 await page.setViewportSize({width:390,height:844});
 for (const locale of ['en','ar']) {
  await open(page,'/templates',locale,'light');
  const menu = page.getByRole('button',{name:locale === 'ar' ? 'القائمة' : 'Menu',exact:true});
  await menu.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button',{name:locale === 'ar' ? 'إغلاق' : 'Close',exact:true});
  await expect(close).toBeVisible();
  for (let i=0;i<20;i++) {
   await page.keyboard.press('Tab');
   await expect.poll(() => dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  }
  await settle(page);
  await page.screenshot({path:`${evidence}/template-drawer-${locale}.png`,animations:'disabled'});
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  await close.click();
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  const group = dialog.locator('.sl-sidebar__group-head').nth(1);
  await group.click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/group=data/);
  await expect(page.locator('.tpl-grid .tpl-card')).toHaveCount(3);
  rows.push({route:'/templates',locale,drawer:'translated labels, focus trap, Escape/Close restore focus, group selection closes drawer and filters 3 data cards'});
 }
 for (const route of ['/','/components','/foundations','/get-started','/chat','/dashboards/home']) {
  await open(page,route,'en','light');
  expect(await page.locator('.site-header').boundingBox()).toMatchObject({x:0,width:390,height:64});
  const menu = page.getByRole('button',{name:'Menu',exact:true});
  await menu.click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button',{name:'Close',exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();
  rows.push({route,width:390,header:64,menu:'opens; Escape closes and restores focus'});
 }
 console.log(JSON.stringify(rows,null,2));
} finally {
 await writeFile(`${evidence}/live-product-results.json`,JSON.stringify(rows,null,2));
 await browser.close();
}
