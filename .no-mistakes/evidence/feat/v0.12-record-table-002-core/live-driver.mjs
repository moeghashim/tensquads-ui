import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const out='~/.no-mistakes/evidence/01M97SKBQWEP72Y2SVG73WW1TJ';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.setDefaultTimeout(5000);
const results=[];
async function run(name,fn){if(process.env.RUN_ONLY && !name.includes(process.env.RUN_ONLY)) return;try{await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:String(e)});await page.screenshot({path:`${out}/failure-${results.length}.png`,fullPage:true});} await writeFile(`${out}/live-regressions.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results.at(-1)));}
async function preview(){await page.goto('http://127.0.0.1:5197/components/RecordTable?locale=en&dir=ltr&theme=light');await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');return page.getByRole('grid',{name:'Products',exact:true}).first();}
try{
await run('Selection range follows row identity after reversing sort',async()=>{
 const g=await preview();const check=id=>g.locator(`[data-row-id="${id}"]`).getByRole('checkbox').first();
 await check('p-01').click();const price=g.getByRole('columnheader',{name:'Price'});
 await price.getByRole('button').click();await price.getByRole('button').click();
 await expect(price).toHaveAttribute('aria-sort','ascending');await check('p-02').click({modifiers:['Shift']});
 await expect(g.locator('tbody tr[aria-selected="true"]')).toHaveCount(2);
 await expect(check('p-01')).toHaveAttribute('aria-checked','true');await expect(check('p-02')).toHaveAttribute('aria-checked','true');
 await expect(g).toHaveAttribute('aria-multiselectable','true');
 await page.screenshot({path:`${out}/selection-after-sort.png`,fullPage:true});
});
await run('Focused checkbox context menu deletes its row; headers never open row menu',async()=>{
 const g=await preview();await g.locator('[data-row-id="p-01"] [data-cell]').first().focus();
 await g.locator('[data-row-id="p-02"]').getByRole('checkbox').first().focus();await page.keyboard.press('Shift+F10');
 const del=page.getByRole('menuitem',{name:'Delete product',exact:true});await expect(del).toHaveAttribute('data-agent-confirm','Delete product');await del.click();
 await expect(g.locator('[data-row-id="p-02"]')).toHaveCount(0);await expect(g.locator('[data-row-id="p-01"]')).toHaveCount(1);
 await expect(page.getByTestId('record-table-last-event')).toHaveText('delete:p-02');
 await g.getByRole('columnheader',{name:'Price'}).focus();await page.keyboard.press('Shift+F10');await expect(page.getByRole('menu')).toHaveCount(0);
 await g.locator('[data-row-id="p-03"] [data-cell]').first().click({button:'right'});await expect(del).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('menu')).toHaveCount(0);
 const touchCell=g.locator('[data-row-id="p-04"] [data-cell]').first();await touchCell.scrollIntoViewIfNeeded();const box=await touchCell.boundingBox();const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
 try {await expect(del).toBeVisible();} finally {await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();}
 await page.keyboard.press('Escape');await expect(page.getByRole('menu')).toHaveCount(0);
 await page.screenshot({path:`${out}/focused-row-deletion.png`,fullPage:true});
});
await run('Keyboard reaches sort, select-all and totals through one grid Tab stop',async()=>{
 const g=await preview();await expect(g.locator('[tabindex="0"]')).toHaveCount(1);
 const cell=g.locator('[data-cell="0:0"]');await cell.focus();await page.keyboard.press('ArrowUp');
 const header=g.getByRole('columnheader',{name:'Product',exact:true});await expect(header).toBeFocused();await page.keyboard.press('Enter');await expect(header).toHaveAttribute('aria-sort','ascending');
 await page.keyboard.press('Home');await page.keyboard.press(' ');await expect(g.getByRole('checkbox',{name:'Select all rows'})).toHaveAttribute('aria-checked','true');
 await cell.focus();await page.keyboard.press('Enter');await expect(page.getByTestId('record-table-last-event')).toContainText('row-open:');
 await cell.focus();await page.keyboard.press('End');await expect(g.locator('[data-active]')).toHaveAttribute('data-col','featured');
 await page.keyboard.press('Home');await expect(g.locator('[data-active]')).toHaveAttribute('data-grid-col','0');
 await page.keyboard.press('Control+End');await expect(g.locator('[data-active]')).toHaveAttribute('data-grid-row','11');
 await g.locator('tfoot [data-grid-col="2"]').focus();await page.keyboard.press('Enter');await expect(page.getByRole('menu')).toBeVisible();await page.keyboard.press('Escape');
 await expect(g.locator('[tabindex="0"]')).toHaveCount(1);
});
await run('Typed display and boolean read-only states match synthetic product data',async()=>{
 const g=await preview();const row=g.locator('[data-row-id="p-01"]');
 await expect(row.locator('[data-col="price"]')).toContainText('890');await expect(row.locator('[data-col="stock"]')).toHaveText('14');
 await expect(row.locator('[data-col="owner"]')).toContainText('Noura Al-Otaibi');await expect(row.locator('[data-col="url"]')).toContainText('store.tensquads.sa/oud-100');await expect(row.locator('[data-col="status"]')).toHaveText('Live');
 const bool=row.getByRole('checkbox',{name:'Featured: True'});await expect(bool).toHaveAttribute('aria-checked','true');await bool.dispatchEvent('click');await expect(bool).toHaveAttribute('aria-checked','true');
 await expect(page.getByText('No matching products',{exact:true})).toBeVisible();
 for(const locale of ['en','ar']){await page.goto(`http://127.0.0.1:5197/?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=light#credits`);const credit=page.locator('#credits');await expect(credit.getByRole('link',{name:"Signalt's table"})).toHaveAttribute('href','https://github.com/Codehagen/Table');await expect(credit).toContainText('MIT');await credit.screenshot({path:`${out}/credits-${locale}.png`});}
});
await run('Virtual scrolling keeps geometry and pinned header, first column and totals',async()=>{
 await page.setViewportSize({width:700,height:1000});await preview();const g=page.getByRole('grid',{name:'Full catalog',exact:true});const sc=g.locator('..');await g.scrollIntoViewIfNeeded();
 const pos=()=>g.evaluate(el=>{const h=el.querySelector('thead th.ts-rt-pin-first').getBoundingClientRect();const f=el.querySelector('tfoot .ts-rt-td').getBoundingClientRect();return {header:h.y,first:h.x,footer:f.y,height:el.parentElement.scrollHeight};});
 const before=await pos();await sc.evaluate(el=>{el.scrollTop=el.scrollHeight;el.scrollLeft=250;});await expect(g.locator('[data-row-id="row-1000"]')).toBeVisible();
 const after=await pos();expect(Math.abs(before.header-after.header)).toBeLessThan(2);expect(Math.abs(before.footer-after.footer)).toBeLessThan(2);expect(Math.abs(before.first-after.first)).toBeLessThan(2);expect(after.height).toBe(before.height);
 await expect(g).toHaveAttribute('data-scrolled-inline','');expect(await g.locator('tbody tr[data-row-id]').count()).toBeLessThan(60);await expect(g.locator('[tabindex="0"]')).toHaveCount(1);
 await page.screenshot({path:`${out}/virtual-bottom-pinned.png`,fullPage:true});
 await g.locator('[data-cell="0:0"]').focus();await page.keyboard.press('PageDown');await expect(g.locator('[data-active]')).not.toHaveAttribute('data-grid-row','1');
 await page.keyboard.press('PageUp');await expect(g.locator('[data-active]')).toHaveAttribute('data-grid-row','1');
});
await run('Controlled active cell supersedes header and selection navigation',async()=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:5198');const g=page.getByRole('grid',{name:'Controlled records'});await expect(g).toBeVisible();
 await g.getByRole('columnheader',{name:'Name'}).focus();await page.getByRole('button',{name:'Host activates Beta price'}).click();await expect(g.locator('[data-cell="1:1"]')).toHaveAttribute('data-active','');
 await g.locator('[data-row-id="A"] [data-grid-col="0"]').focus();await page.getByRole('button',{name:'Host activates Beta price'}).click();await expect(g.locator('[data-cell="1:1"]')).toHaveAttribute('data-active','');
 await page.screenshot({path:`${out}/controlled-active-cell.png`,fullPage:true});
});
await run('Totals choices match independently worked ten-product stock values',async()=>{
 await page.setViewportSize({width:1440,height:1000});const g=await preview();const total=g.locator('tfoot [data-grid-col="3"]');await expect(total).toContainText('221');
 for(const [name,val] of [['Count','10'],['Count empty','0'],['Count filled','10'],['Percent filled','100%'],['Sum','221'],['Average','22.1'],['Min','0'],['Max','64']]){
  await expect(page.getByRole('menu')).toHaveCount(0);await total.getByRole('button').click();await expect(total.getByRole('button')).toHaveAttribute('aria-expanded','true');await expect(page.locator('[data-starting-style]')).toHaveCount(0);await page.getByRole('menuitemradio',{name,exact:true}).click();await expect(total.locator('.ts-rt-total__val')).toHaveText(val);await page.keyboard.press('Escape');await expect(page.getByRole('menu')).toHaveCount(0);
 }
 await page.screenshot({path:`${out}/totals-maximum.png`,fullPage:true});
});
await run('Read-only OpenUI accepts later streamed sort and keeps header sorting interactive',async()=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:5198');const g=page.getByRole('grid',{name:'Stream records'});await expect(g).toBeVisible();
 const order=()=>g.locator('tbody tr[data-row-id]').evaluateAll(els=>els.map(el=>el.dataset.rowId));expect(await order()).toEqual(['A','B']);
 await page.getByRole('button',{name:'Stream ascending'}).click();await expect.poll(order).toEqual(['B','A']);const h=g.getByRole('columnheader',{name:'Price'});await expect(h).toHaveAttribute('aria-sort','ascending');
 await h.getByRole('button').click();await expect.poll(order).toEqual(['A','B']);await expect(h).toHaveAttribute('aria-sort','descending');
 await page.getByRole('button',{name:'Stream descending'}).click();await expect(h).toHaveAttribute('aria-sort','descending');await h.getByRole('button').click();await expect(h).toHaveAttribute('aria-sort','none');
 await page.getByRole('button',{name:'Stream ascending'}).click();await expect.poll(order).toEqual(['B','A']);await expect(g.locator('[role="checkbox"]')).toHaveCount(0);await expect(g.locator('tfoot button')).toHaveCount(0);
 await g.locator('[data-cell="0:0"]').focus();await page.keyboard.press('Shift+F10');await expect(page.getByRole('menu')).toHaveCount(0);
 await page.screenshot({path:`${out}/openui-streamed-sort.png`,fullPage:true});
});
}finally{await browser.close();await writeFile(`${out}/live-regressions.json`,JSON.stringify(results,null,2));}
process.exitCode=results.some(x=>x.result==='fail')?1:0;
