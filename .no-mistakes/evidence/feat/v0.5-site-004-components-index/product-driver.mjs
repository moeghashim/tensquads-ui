import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9';
const browser=await chromium.launch();
const results=[];
const errors=[];
try {
const context=await browser.newContext();
const page=await context.newPage();
page.on('pageerror',e=>errors.push({url:page.url(),message:e.message}));
for(const locale of ['en','ar']) for(const theme of ['light','dark']) {
 const dir=locale==='ar'?'rtl':'ltr';
 const query=`locale=${locale}&dir=${dir}&theme=${theme}`;
 const url=`http://127.0.0.1:5187/components?${query}`;
 await page.setViewportSize({width:1440,height:900});
 await page.goto(url);
 await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('html')).toHaveAttribute('lang',locale);
 await expect(page.locator('html')).toHaveAttribute('dir',dir);
 await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
 await expect(page.locator('.component-card')).toHaveCount(36);
 await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(es=>es.every(e=>e.children.length>0 && Number.parseFloat(getComputedStyle(e).getPropertyValue('--specimen-scale'))>0))).toBe(true);
 const links=await page.locator('.component-card').evaluateAll(es=>es.map(e=>({name:e.querySelector('strong').textContent,href:e.getAttribute('href')})));
 expect(new Set(links.map(l=>l.name)).size).toBe(36);
 expect(new Set(links.map(l=>l.href)).size).toBe(36);
 for(const width of [1440,390]) {
  await page.setViewportSize({width,height:900});
  await expect.poll(()=>page.locator('.idx-grid').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(width===390?1:3);
  const overflow=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
  expect(overflow.content).toBeLessThanOrEqual(overflow.viewport);
  const axe=await new AxeBuilder({page}).analyze();
  await writeFile(`${evidence}/axe-${locale}-${theme}-${width}.json`,JSON.stringify(axe.violations,null,2));
  expect(axe.violations).toEqual([]);
  await page.screenshot({path:`${evidence}/components-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
  results.push({scenario:'layout and accessibility',locale,theme,width,cards:links.length,overflow,axeViolations:axe.violations.length});
 }
 // A zero-result group must remain reachable and recover when the filter clears.
 const search=page.getByRole('searchbox');
 await search.fill('  nO sUcH CoMpOnEnT  ');
 await expect(page.getByRole('status')).toHaveText(locale==='ar'?'لا توجد مكوّنات تطابق البحث.':'No components match your search.');
 await expect(page.locator('.component-card')).toHaveCount(0);
 const tabs=page.getByRole('tablist').getByRole('tab');
 await tabs.nth(7).click();
 await expect(tabs.nth(7)).toHaveAttribute('aria-selected','true');
 await expect(page.getByRole('status')).toBeVisible();
 await search.clear();
 await expect(page.locator('.component-card')).toHaveCount(6);
 await tabs.nth(0).click();
 await search.fill('  bUtToN  ');
 await expect(page.locator('.component-card')).toHaveCount(1);
 await expect(page.locator('.component-card strong')).toHaveText('Button');
 await search.clear();
 await expect(page.locator('.component-card')).toHaveCount(36);
 results.push({scenario:'empty result and mixed case whitespace recovery',locale,theme,result:'pass'});
 // The task requires each card to link to its component page.
 for(const {name,href} of links) {
  await page.goto(url);
  await expect.poll(()=>page.locator('.component-card__specimen').first().evaluate(e=>Number.parseFloat(getComputedStyle(e).getPropertyValue('--specimen-scale'))>0)).toBe(true);
  const link=page.locator('.component-card').filter({has:page.locator('strong',{hasText:new RegExp(`^${name}$`)})});
  await link.click();
  await expect(page).toHaveURL(`http://127.0.0.1:5187${href}`);
  await expect(page.getByRole('heading',{level:1,name,exact:true})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang',locale);
  await expect(page.locator('html')).toHaveAttribute('dir',dir);
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  results.push({scenario:'card navigation',locale,theme,name,url:page.url(),result:'pass'});
 }
 await page.goto(url);
 const credit=page.locator('footer').getByRole('link',{name:locale==='ar'?'شكر وتقدير':'Credits',exact:true});
 await credit.click();
 await expect(page.locator('#credits')).toBeVisible();
 await expect(page).toHaveURL(new RegExp(`\\?${query}#credits$`));
 await page.locator('#credits').screenshot({path:`${evidence}/credits-${locale}-${theme}.png`});
 results.push({scenario:'footer credits navigation',locale,theme,url:page.url(),result:'pass'});
 console.log(`Completed ${locale} ${theme}: layout at 1440/390, axe, search boundaries, 36 card links, credits.`);
}
expect(errors).toEqual([]);
} catch(e) {
results.push({failure:e.stack});
console.error(e.stack);
process.exitCode=1;
} finally {
await writeFile(`${evidence}/product-results.json`,JSON.stringify({results,errors},null,2));
await browser.close();
}
