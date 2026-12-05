import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openPreview, expectAccessible, waitForAnimationsToSettle } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M92ZGJVCSTM3NZ62HRKGM93M';
// Oracle: PLAN.md D50 and task 005 specify viewport width, 24/16px gutters,
// readable 760px prose, no site sidebar, and a retained dashboard sidebar.
for (const route of ['/', '/dashboards/home', '/dashboards/admin', '/chat']) {
 test(`D50 live responsive and locale-theme evidence ${route}`, async ({page}) => {
  test.setTimeout(120000);
  const measurements = [];
  for (const locale of ['en', 'ar'] as const) for (const theme of ['light','dark'] as const) {
   await page.emulateMedia({reducedMotion:'reduce'});
   await openPreview(page, {locale, direction:locale==='ar'?'rtl':'ltr',theme}, route);
   await expect(page.locator('.sl-sidebar')).toHaveCount(0);
   await expect(page.getByRole('heading',{level:1})).toBeVisible();
   for (const width of [1440,1024,1023,390]) {
    await page.setViewportSize({width,height:900});
    await waitForAnimationsToSettle(page);
    const gutter = width>=1024?24:16;
    const main = await page.getByRole('main').boundingBox();
    expect(main?.x).toBe(0); expect(main?.width).toBe(width);
    const section = page.locator(route==='/'?'.wall-wrap':route==='/chat'?'.chat-hero':'.dashboard-window');
    const box = (await section.boundingBox())!;
    expect(Math.round(box.x)).toBe(gutter); expect(Math.round(box.width)).toBe(width-2*gutter);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (route==='/') {
     expect((await page.locator('.home-hero__lead').boundingBox())!.width).toBeLessThanOrEqual(760);
     for (const selector of ['.home-browse','.stream-demo']) {
      const bounds=(await page.locator(selector).boundingBox())!;
      expect(Math.round(bounds.width)).toBe(width-2*gutter);
     }
    }
    if (route.startsWith('/dashboards')) {
     await expect(page.locator('.sl-demo-intro__actions a')).toHaveCount(3);
     if (width===1440) await expect(page.locator('.dashboard-window nav.ts-sidebar')).toBeVisible();
    }
    measurements.push({route,locale,theme,width,gutter,section:{x:box.x,width:box.width}});
    if (width===1440 || width===390) {
     await expectAccessible(page);
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:`${evidence}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
    }
   }
  }
  await writeFile(`${evidence}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-measurements.json`,JSON.stringify(measurements,null,2));
 });
}
test('dashboard intro links work by keyboard and retain Arabic dark URL state',async({page})=>{
 const state={locale:'ar',direction:'rtl',theme:'dark'} as const;
 for(const route of ['/dashboards/home','/dashboards/admin']){
  for(const index of [0,1,2]){
   await openPreview(page,state,route);
   const link=page.locator('.sl-demo-intro__actions a').nth(index);
   const target=new URL((await link.getAttribute('href'))!,'http://localhost');
   await link.focus(); await page.keyboard.press('Enter');
   await expect(page).toHaveURL(url=>url.pathname===target.pathname && url.searchParams.get('locale')==='ar' && url.searchParams.get('dir')==='rtl' && url.searchParams.get('theme')==='dark');
   await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();
  }
 }
});
