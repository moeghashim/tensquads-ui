import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.setDefaultTimeout(8000);
const log=[];
try{
 for(const dir of ['ltr','rtl']){
 const ar=dir==='rtl';
 await page.goto('http://127.0.0.1:5197/components/RecordTable?locale='+ (ar?'ar':'en')+'&dir='+dir+'&theme=light');
 const card=page.getByTestId('record-table-products-card');
 const grid=card.getByRole('grid',{name:ar?'المنتجات':'Products',exact:true});
 await expect(grid).toBeVisible();
 await grid.locator('th[data-th="price"] button').click();
 await page.getByRole('menuitem',{name:ar?'تصفية':'Filter',exact:true}).click();
 await page.getByRole('combobox',{name:ar?'الشرط لـ السعر':'Operator for Price',exact:true}).click();
 await page.getByRole('option',{name:ar?'أكبر من':'greater than',exact:true}).click();
 await page.getByLabel(ar?'القيمة لـ السعر':'Value for Price',{exact:true}).fill('9999');
 await page.getByRole('button',{name:ar?'تطبيق التصفية':'Apply filter',exact:true}).click();
 const empty=card.locator('.ts-rt-empty-inner');
 await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});
 await expect(empty).toBeVisible();
 const scroll=grid.locator('..');
 await scroll.evaluate((e,ar)=>{e.scrollLeft=ar?-e.scrollWidth:e.scrollWidth},ar);
 const clear=card.getByRole('button',{name:ar?'مسح التصفيات':'Clear filters',exact:true});
 await expect(clear).toBeInViewport();
 await card.scrollIntoViewIfNeeded();
 const box=await clear.boundingBox(), viewport=await scroll.boundingBox();
 expect(box.x).toBeGreaterThanOrEqual(viewport.x);
 expect(box.x+box.width).toBeLessThanOrEqual(viewport.x+viewport.width);
 await card.screenshot({path:evidence+'/round4-empty-'+dir+'.png',animations:'disabled'});
 log.push({surface:'390px '+dir+' filtered empty state after inline scrolling',visibleClearFilters:true,rows:0,clearBounds:box,scrollBounds:viewport});
 await clear.click();await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(10);
 await page.setViewportSize({width:1440,height:900});
 }
 await page.goto('http://127.0.0.1:5197/components?locale=en&dir=ltr&theme=light');
 await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(es=>es.length>0 && es.every(e=>e.dataset.scaled==='true'))).toBe(true);
 const card=page.locator('[data-component="RecordTable"]');
 await card.scrollIntoViewIfNeeded();
 await card.screenshot({path:evidence+'/round4-catalog-scaled.png'});
 log.push({surface:'Components catalog',allSpecimensScaled:true,recordTableVisible:true});
 console.log(JSON.stringify(log,null,2));
} finally {await writeFile(evidence+'/round4-preview-results.json',JSON.stringify(log,null,2));await browser.close()}
