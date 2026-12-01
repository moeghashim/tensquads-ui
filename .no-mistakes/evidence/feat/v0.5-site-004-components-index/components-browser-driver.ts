import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openPreview } from './helpers/preview';
const evidence='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9';
// Oracles: task 004 responsive/a11y requirements and the published README catalog.
for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
 test(`index evidence responsive accessibility ${locale} ${theme}`,async({page})=>{
  const errors:string[]=[]; page.on('pageerror',e=>errors.push(e.message));
  for (const width of [1440,390]) {
   await page.setViewportSize({width,height:900});
   await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/components');
   await expect(page.locator('.component-card')).toHaveCount(36);
   await expect(page.locator('.component-card__stage[inert][aria-hidden="true"]')).toHaveCount(36);
   await expect(page.getByRole('tab')).toHaveCount(8);
   await expect(page.locator('main aside')).toHaveCount(0);
   await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(es=>es.every(e=>getComputedStyle(e).getPropertyValue('--specimen-scale').trim()))).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   const axe=await new AxeBuilder({page}).analyze();
   expect(axe.violations).toEqual([]);
   await page.screenshot({path:`${evidence}/components-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
   const tabs=page.getByRole('tab');
   await tabs.last().click(); await expect(page.locator('.component-card')).toHaveCount(6);
   await page.getByRole('searchbox').fill('zz-no-component-004');
   await expect(page.getByRole('status')).toHaveText(locale==='ar'?/[\u0600-\u06ff]/:'No components match your search.');
   await expect(page.locator('.component-card')).toHaveCount(0);
   await page.getByRole('searchbox').clear(); await expect(page.locator('.component-card')).toHaveCount(6);
   await tabs.first().click(); await expect(page.locator('.component-card')).toHaveCount(36);
  }
  expect(errors).toEqual([]);
 });
}
test('index evidence inventory links navigate to real docs',async({page})=>{
 await openPreview(page,{locale:'en',direction:'ltr',theme:'dark'},'/components');
 const links=await page.locator('.component-card').evaluateAll(es=>es.map(e=>({name:e.querySelector('strong')!.textContent!,href:(e as HTMLAnchorElement).href})));
 expect(new Set(links.map(x=>x.name)).size).toBe(36);
 for (const link of links){
  await page.goto(link.href);
  await expect(page.getByRole('heading',{level:1,name:link.name,exact:true})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 }
});
