import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
const require=createRequire('{run-worktree}/package.json');
const {chromium,expect}=require('@playwright/test');
const dir='~/.no-mistakes/evidence/01M983QVG06TNDSHFPDN2Z49A1';
const browser=await chromium.launch();
const results=[];
async function measure(cell){return cell.evaluate(el=>{const table=el.closest('table'), view=table.parentElement, rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}};const target=rect(el),viewport=rect(view),pin=rect(el.closest('tr').querySelector('[data-col="product"]')),header=rect(table.querySelector('thead')),footer=rect(table.querySelector('tfoot')); const rtl=getComputedStyle(table).direction==='rtl';return {target,viewport,pin,header,footer,scrollLeft:view.scrollLeft,focused:document.activeElement===el,clearInline:rtl?target.right<=pin.left+1&&target.left>=viewport.left-1:target.left>=pin.right-1&&target.right<=viewport.right+1,clearSticky:target.top>=header.bottom-1&&target.bottom<=footer.top+1,text:el.textContent};});}
async function scenario(name,locale,sourceCol,key,destCol,nextRow=false){
 const page=await browser.newPage({viewport:{width:1100,height:1000}});
 try {
 await page.goto(`http://127.0.0.1:5197/components/RecordTable?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=light`);
 const card=page.getByTestId('record-table-products-card'),grid=card.getByRole('grid'),scroll=grid.locator('..');
 await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(10);
 const rows=grid.locator('tbody tr[data-row-id]'),source=rows.nth(0).locator(`[data-col="${sourceCol}"]`),dest=rows.nth(nextRow?1:0).locator(`[data-col="${destCol}"]`);
 const old=await source.textContent();
 await source.evaluate(el=>el.scrollIntoView({inline:'end',block:'center'}));
 await source.focus();await page.keyboard.press('F2');
 const input=source.locator('input');await expect(input).toBeFocused();
 if(sourceCol==='stock')await input.fill('23');
 // Scroll while editing to force a clipped destination without changing product code or styles.
 await scroll.evaluate((el,rtl)=>{el.scrollLeft=rtl?-el.scrollWidth:el.scrollWidth;},locale==='ar');
 if(sourceCol==='url')await scroll.evaluate(el=>{el.scrollLeft=0;});
 const before=await measure(dest);
 if(before.clearInline)throw new Error('Setup did not clip destination');
 await page.screenshot({path:`${dir}/${name}-before.png`});
 await input.press(key);await expect(dest).toBeFocused();await expect(input).toHaveCount(0);
 await expect.poll(async()=>{const m=await measure(dest);return m.clearInline&&m.clearSticky;}).toBe(true);
 if(key==='Escape')await expect(source).toHaveText(old);
 if(sourceCol==='stock'&&key!=='Escape')await expect(source).toContainText(locale==='ar'?'٢٣':'23');
 const after=await measure(dest);
 await page.screenshot({path:`${dir}/${name}-after.png`});
 results.push({name,result:'pass',before,after});
 }catch(e){await page.screenshot({path:`${dir}/${name}-failure.png`});results.push({name,result:'fail',error:String(e)});}
 finally{await page.close();}
}
try{
 await scenario('ltr-tab','en','url','Tab','updated');
 await scenario('ltr-shift-tab','en','stock','Shift+Tab','price');
 await scenario('ltr-enter','en','stock','Enter','stock',true);
 await scenario('ltr-escape','en','stock','Escape','stock');
 await scenario('rtl-tab','ar','url','Tab','updated');
 await scenario('rtl-shift-tab','ar','stock','Shift+Tab','price');
}finally{await browser.close();await writeFile(`${dir}/reveal-results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
