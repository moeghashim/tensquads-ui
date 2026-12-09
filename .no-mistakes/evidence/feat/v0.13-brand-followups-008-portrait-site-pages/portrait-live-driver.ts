import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
import { openPreview, expectSharedInlineEdges, waitForAnimationsToSettle } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9CVKTK1GNE3X4C9T2NH1DXQ';
const states = ['idle','waiting','planning','running','checking','done','sentback','blocked','escalated','dropped'];
for (const route of ['/', '/foundations/mascots', '/foundations/mascots/motion', '/reference/mascot-states']) {
 test(`portrait acceptance matrix ${route}`, async ({page}) => {
  test.setTimeout(90000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
   await page.setViewportSize({width:1440,height:900});
   const state = {locale,theme,direction:locale==='ar'?'rtl' as const:'ltr' as const};
   await openPreview(page,state,route);
   await expect(page.locator('h1').first()).toBeVisible();
   if (locale==='ar') await expect(page.locator('h1').first()).toContainText(/[\u0600-\u06ff]/);
   if (route==='/foundations/mascots') {
    const disclosures = page.locator('.foundation-mascot details');
    await expect(disclosures).toHaveCount(13);
    for (const d of await disclosures.all()) await d.locator('summary').click();
    await expect(page.locator('.squadmate-state-grid img')).toHaveCount(130);
    await expect(page.locator('.squadmate-state-grid .ts-squadmate[data-crop="bust"]')).toHaveCount(130);
   }
   if (route==='/reference/mascot-states') {
    await expect(page.locator('.reference-state-group')).toHaveCount(13);
    await expect(page.locator('.squadmate-state-grid img')).toHaveCount(130);
    for (const group of await page.locator('.reference-state-group').all()) {
     expect(await group.locator('.ts-squadmate').evaluateAll(els=>els.map(el=>el.getAttribute('data-state')))).toEqual(states);
     for (const badge of ['planning','done','blocked','escalated','dropped']) await expect(group.locator(`[data-state="${badge}"] [data-badge="${badge}"]`)).toHaveCount(1);
    }
   }
   const portraits = page.locator('main .ts-squadmate img');
   expect(await portraits.count()).toBeGreaterThan(0);
   for (const img of await portraits.all()) {
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete && el.naturalWidth>0)).toBe(true);
    await expect(img).toHaveAttribute('src',/(?:\.webp$|^data:image\/webp;base64,)/);
    await expect(img).toHaveAttribute('alt',/\S+/);
   }
   if (route==='/foundations/mascots/motion') {
    await expect(page.locator('.mascot-motion__states img')).toHaveCount(10);
    await expect(page.locator('.mascot-motion__spec tbody tr')).toHaveCount(10);
    await expect(page.locator('#spec')).toContainText('SQUADMATE_PARTS');
   }
   await waitForAnimationsToSettle(page);
   expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
   for (const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    await expectSharedInlineEdges(page,route,width,state.direction);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    await page.screenshot({path:`${evidence}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
   }
  }
  expect(errors).toEqual([]);
 });
}
test('portrait Markdown twins match rendered state specs in both languages', async ({page,request})=>{
 for (const locale of ['en','ar'] as const) {
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme:'light'},'/foundations/mascots/motion');
  const response = await request.get(`/foundations/mascots/motion.md?locale=${locale}`);
  expect(response.ok()).toBe(true); expect(response.headers()['content-type']).toContain('text/markdown');
  const md = await response.text();
  for (const row of await page.locator('.mascot-motion__spec tbody tr').all()) for (const cell of await row.locator('th,td').all()) expect(md).toContain((await cell.innerText()).trim());
  expect(md.match(/SQUADMATE_PARTS/g)).toHaveLength(1);
  expect(md).not.toMatch(/sm-(?:arm|foot|face|torso)|drawing units/);
  await writeFile(`${evidence}/mascot-motion-${locale}.md`,md);
  const statesResponse=await request.get(`/reference/mascot-states.md?locale=${locale}`);
  expect(statesResponse.ok()).toBe(true);
  const stateMd=await statesResponse.text(); expect(stateMd).toContain(locale==='en'?'130 portraits':'١٣٠ صورة');
  await writeFile(`${evidence}/mascot-states-${locale}.md`,stateMd);
 }
 const index=await (await request.get('/llms.txt')).text();
 expect(index).toContain('/foundations/mascots/motion.md'); expect(index).toContain('/reference/mascot-states.md');
 await writeFile(`${evidence}/served-llms.txt`,index);
});
