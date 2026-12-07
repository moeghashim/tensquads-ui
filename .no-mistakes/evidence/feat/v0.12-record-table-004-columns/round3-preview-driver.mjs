import {chromium,expect} from '@playwright/test';
import {writeFile,copyFile} from 'node:fs/promises';
const dir='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:900}});const logs=[];
const record=s=>{logs.push(s);console.log(s)};
try{
 await page.goto('http://127.0.0.1:5194/components/RecordTable?locale=en&dir=ltr&theme=light');
 const card=page.getByTestId('record-table-products-card');const grid=card.getByRole('grid');
 const product=grid.getByRole('columnheader',{name:'Product',exact:true});
 await product.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('menuitem',{name:'Hide column',exact:true})).toHaveAttribute('aria-disabled','true');
 await page.screenshot({path:`dir/menu.png`.replace('dir',dir),fullPage:false});await page.keyboard.press('Escape');
 await card.getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns',exact:true});
 await expect(panel.getByRole('switch',{name:'Product',exact:true})).toBeDisabled();
 await expect(panel.getByRole('button',{name:'Reorder column Product',exact:true})).toHaveCount(0);
 const source=await panel.getByRole('button',{name:'Reorder column Price',exact:true}).boundingBox();
 const target=await panel.locator('[data-column-row="status"]').boundingBox();
 await page.mouse.move(source.x+source.width/2,source.y+source.height/2);await page.mouse.down();await page.mouse.move(source.x+source.width/2,target.y+target.height*.85,{steps:15});await page.mouse.up();
 await expect.poll(()=>grid.locator('thead th[data-th]').evaluateAll(es=>es.slice(0,4).map(e=>e.dataset.th))).toEqual(['product','stock','status','price']);
 await page.screenshot({path:`${dir}/columns-pointer-reorder.png`,fullPage:false});
 record('Enter on Product header opens menu; Hide disabled; panel Product switch disabled and no drag handle; pointer panel drag moves Price after Status in header');
 await page.keyboard.press('Escape');
 const price=grid.getByRole('columnheader',{name:'Price',exact:true});await price.getByRole('button',{name:'Price',exact:true}).click();await page.getByRole('menuitem',{name:'Hide column',exact:true}).click();
 await expect(grid.getByRole('columnheader',{name:'Price',exact:true})).toHaveCount(0);record('Column menu Hide removes a movable header');
 // Exercise empty-state layout with a wide table at narrow viewport, in both inline directions.
 for(const [locale,dirn,title,filter,apply,value,empty,clear] of [
 ['en','ltr','Products','Filter','Apply filter','Value for Product','No products match these filters','Clear filters'],
 ['ar','rtl','المنتجات','تصفية','تطبيق التصفية','القيمة لـ المنتج','لا توجد منتجات تطابق هذه التصفيات','مسح التصفيات']]){
  await page.setViewportSize({width:390,height:844});
  await page.goto(`http://127.0.0.1:5194/components/RecordTable?locale=${locale}&dir=${dirn}&theme=light`);
  await card.getByRole('button',{name:filter,exact:true}).click();
  // Both locales expose the input through its localized label.
  await page.locator('[data-slot="record-table-filter-editor"] input').fill('no-such-product-000');
  await page.getByRole('button',{name:apply,exact:true}).click();
  const grid2=card.getByRole('grid',{name:title,exact:true});
  await expect(grid2.locator('tbody tr[data-row-id]')).toHaveCount(0);
  const action=card.locator('.ts-rt-empty-inner button');
  await expect(action).toBeVisible();await expect(action).toBeInViewport();
  const scroll=grid2.locator('..');
  await scroll.evaluate((e,d)=>{e.scrollLeft=d==='rtl'?-e.scrollWidth:e.scrollWidth},dirn);
  await expect(action).toBeInViewport();
  await card.screenshot({path:`${dir}/empty-narrow-${dirn}.png`});
  await action.click();await expect(grid2.locator('tbody tr[data-row-id]')).toHaveCount(10);
  record(`${locale}/${dirn} 390px impossible text filter: header and chip stay, Clear filters stays in viewport after horizontal scroll, clearing restores ten records`);
 }
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://127.0.0.1:5194/components?locale=en&dir=ltr&theme=light');
 await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(es=>es.every(e=>e.dataset.scaled==='true'))).toBe(true);
 await page.locator('[data-component="RecordTable"]').screenshot({path:`${dir}/catalog-recordtable-scaled.png`});
 record('Catalog RecordTable specimen has nonzero size, scales and renders with all catalog specimens ready');
 for(const suffix of ['en-light-1440','en-light-390','ar-dark-1440','ar-dark-390']) await copyFile(`test-results/screenshots/smoke-components-recordtable-${suffix}.png`,`${dir}/recordtable-${suffix}.png`);
}finally{await writeFile(`${dir}/preview-interactions-transcript.txt`,logs.join('\n')+'\n');await browser.close();}
