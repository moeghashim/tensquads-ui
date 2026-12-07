import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M98HK5KF3VXVKKPPY9SDPV6P';
const browser = await chromium.launch();
const results = [];
try {
 const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
 for (const locale of ['en','ar']) {
  await page.goto(`http://127.0.0.1:5198/templates/products?locale=${locale}&theme=light&frame=true`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const text = page.locator('.ts-rt-agent-text').first();
  await expect(text).toBeAttached();
  await expect(text).toHaveCSS('direction','rtl');
  const agentCell = page.locator('[data-row-id="p-01"] td[data-col="arabicDesc"]');
  await agentCell.scrollIntoViewIfNeeded();
  await expect(agentCell.locator('.ts-rt-agent-text')).toHaveCSS('direction','rtl');
  const nav = page.locator('.template-shell__sidebar');
  const current = nav.locator('[aria-current="page"]');
  await expect(current).toContainText(locale === 'en' ? 'Products' : 'المنتجات');
  await expect(current.locator('svg')).toBeVisible();
  const paths = await nav.locator('[data-slot="sidebar-item"] svg path').evaluateAll(els => els.map(e=>e.getAttribute('d')));
  const productPath = await current.locator('svg path').getAttribute('d');
  const overviewPath = await nav.getByRole('link',{ name: locale === 'en' ? 'Overview' : 'نظرة عامة', exact:true }).locator('svg path').getAttribute('d');
  expect(productPath).not.toBe(overviewPath);
  await page.screenshot({path:`${evidence}/products-direction-icon-${locale}.png`,fullPage:true});
  results.push({scenario:'Arabic agent text and distinct Products navigation icon',locale,documentDirection:await page.locator('html').getAttribute('dir'),text:await text.textContent(),textDirection:await text.evaluate(e=>getComputedStyle(e).direction),productPath,overviewPath,result:'pass'});
 }
 for (const action of ['Add product','Duplicate']) {
  await page.goto('http://127.0.0.1:5198/templates/products?locale=en&theme=light&frame=true');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+1000));
  const grid=page.getByRole('grid',{name:'Products'});
  const search=page.getByRole('searchbox',{name:'Search products'});
  await grid.getByRole('button',{name:'Run Arabic description'}).click();
  await search.fill('COF-0459');
  await grid.locator('[data-row-id="p-40"] td[data-col="product"]').click({button:'right'});
  await page.getByRole('menuitem',{name:'Delete product',exact:true}).click();
  if(action==='Add product') {
   await page.getByRole('button',{name:'Add product',exact:true}).click();
   await search.fill('NEW-0041');
  } else {
   await search.fill('OUD-0101');
   // Find an existing, completed row through the search UI before duplicating it.
   await search.fill('Royal Cambodian');
   await grid.locator('[data-row-id="p-01"] td[data-col="product"]').click({button:'right'});
   await page.getByRole('menuitem',{name:'Duplicate',exact:true}).click();
  }
  const newRow=grid.locator('[data-row-id="p-41"]');
  await expect(newRow).toBeAttached();
  const expected=action==='Add product'?'queued':'done';
  await expect(newRow.locator('[data-agent-state]')).toHaveAttribute('data-agent-state',expected);
  await page.clock.runFor(6000);
  await expect(newRow.locator('[data-agent-state]')).toHaveAttribute('data-agent-state',expected);
  await expect(grid.locator('[data-row-id="p-40"]')).toHaveCount(0);
  await page.screenshot({path:`${evidence}/ids-${action==='Duplicate'?'duplicate':'add'}.png`,fullPage:true});
  results.push({scenario:`Delete p-40 with pending run, then ${action}`,newId:'p-41',stateAfterOldCallbacks:expected,result:'pass'});
  // Delete the newest allocation, then create again: session IDs must still advance.
  await newRow.locator('td[data-col="product"]').click({button:'right'});
  await page.getByRole('menuitem',{name:'Delete product',exact:true}).click();
  await page.getByRole('button',{name:'Add product',exact:true}).click();
  await search.fill('NEW-0042');
  await expect(grid.locator('[data-row-id="p-42"]')).toBeAttached();
  results.push({scenario:`Add after deleting newest ${action} allocation`,newId:'p-42',result:'pass'});
 }
 await writeFile(`${evidence}/live-checks.json`,JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally { await browser.close(); }
