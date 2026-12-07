const {createRequire}=require('node:module');
const req=createRequire(process.cwd()+'/package.json');
const {chromium,expect}=req('@playwright/test');
const fs=require('node:fs');
const evidence='~/.no-mistakes/evidence/01M97WF0VPQSR8JAJFE3GSPYJC';
(async()=>{
 const browser=await chromium.launch(); const page=await browser.newPage({viewport:{width:1440,height:1000}}); const log=[];
 try {
 const open=async(locale='en',theme='light')=>{await page.goto(`http://127.0.0.1:5194/components/RecordTable?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);};
 await open();
 const grid=page.getByRole('grid',{name:'Products',exact:true}).first();
 const first=grid.locator('[data-row-id="p-01"] [data-cell]').first();
 await expect(first).toContainText('OUD-0104');await expect(first.locator('.ts-rt-tile')).toHaveText('RC');
 await first.getByRole('button').click();await expect(page.getByTestId('record-table-last-event')).toContainText('row-open:p-01');
 await first.focus();await page.keyboard.press('Enter');await expect(page.getByTestId('record-table-last-event')).toContainText('row-open:p-01');
 await grid.screenshot({path:evidence+'/visual/product-detail.png'});
 log.push({action:'Open first-column product title by click and Enter',result:await page.getByTestId('record-table-last-event').innerText(),detail:await first.innerText()});
 const total=grid.getByRole('button',{name:'Calculate total for Status'});const totalCell=grid.locator('tfoot [aria-colindex="5"]');
 await first.hover();await first.focus();await expect(total).not.toHaveAttribute('data-revealed','');
 await grid.locator('tfoot').screenshot({path:evidence+'/visual/totals-rest.png'});
 await totalCell.hover();await expect(total).toHaveAttribute('data-revealed','');await grid.locator('tfoot').screenshot({path:evidence+'/visual/totals-hover.png'});
 await first.hover();await expect(total).not.toHaveAttribute('data-revealed','');await totalCell.focus();await expect(total).toHaveAttribute('data-revealed','');await page.keyboard.press('Enter');
 log.push({action:'Focus quiet Status totals cell and press Enter',menu:await page.getByRole('menu').innerText()});
 await page.getByRole('menuitemradio',{name:'Count',exact:true}).click();await expect(totalCell).toContainText('10');
 log.push({action:'Choose Count for Status',result:await totalCell.innerText()});
 await open();
 const checkbox=(id)=>grid.locator(`[data-row-id="${id}"]`).getByRole('checkbox').first();
 await checkbox('p-02').focus();await page.keyboard.press('Shift+F10');await page.getByRole('menuitem',{name:'Delete product',exact:true}).click();
 await expect(grid.locator('[data-row-id="p-02"]')).toHaveCount(0);await expect(grid.locator('[data-row-id="p-01"]')).toHaveCount(1);
 log.push({action:'Focus second-row checkbox while first-row cell is active; Shift+F10 then Delete',result:'p-02 removed; p-01 preserved'});
 await open();await checkbox('p-01').click();const price=grid.getByRole('columnheader',{name:'Price'});await price.getByRole('button').click();await price.getByRole('button').click();await expect(price).toHaveAttribute('aria-sort','ascending');await checkbox('p-02').click({modifiers:['Shift']});
 const selected=await grid.locator('tbody tr[aria-selected="true"]').evaluateAll(els=>els.map(el=>el.dataset.rowId).sort());expect(selected).toEqual(['p-01','p-02']);await expect(grid).toHaveAttribute('aria-multiselectable','true');log.push({action:'Select highest-price record, reverse sort, then Shift-select next highest',selected});
 const streamed=page.getByRole('region',{name:'OpenUI fixture'}).getByRole('grid');const header=streamed.getByRole('columnheader',{name:'Price'});await expect(header).toHaveAttribute('aria-sort','descending');await header.getByRole('button').click();await expect(header).toHaveAttribute('aria-sort','none');await header.getByRole('button').click();await expect(header).toHaveAttribute('aria-sort','ascending');log.push({action:'Interactively sort rendered OpenUI fixture by Price',result:await streamed.locator('tbody').innerText()});
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 await open(locale,theme);const preview=page.getByTestId('record-table-preview');await preview.screenshot({path:`${evidence}/visual/focused-${locale}-${theme}.png`});
 if(locale==='ar'){const bulk=page.getByRole('grid',{name:'الكتالوج الكامل',exact:true});await expect(bulk.locator('[data-cell="0:0"]')).toContainText('عود رقم ١');const scroller=bulk.locator('..');await scroller.evaluate(el=>el.scrollTop=el.scrollHeight);await expect(bulk.locator('[data-row-id="row-1000"]')).toBeVisible();await expect(bulk.locator('[data-row-id="row-1000"]')).toContainText('١٠٠٠');await scroller.screenshot({path:`${evidence}/visual/arabic-last-row-${theme}.png`});log.push({action:`Read final Arabic catalog row in ${theme}`,result:await bulk.locator('[data-row-id="row-1000"]').innerText()});}
 }
 await page.goto('file://'+process.cwd()+'/apps/preview/.impeccable/mocks/record-table/default-a-en-light.html');await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:evidence+'/visual/option-a-reference.png',fullPage:true});
 fs.writeFileSync(evidence+'/interaction-results.json',JSON.stringify(log,null,2));console.log(JSON.stringify(log,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
