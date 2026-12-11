import { chromium, expect } from '@playwright/test';
import { writeFile,readFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9JGA5NSH8VQDARRJYTDPT82';
const previous=JSON.parse(await readFile(`${evidence}/live-results.json`,'utf8'));const results=previous.filter(r=>!r.name.startsWith('Virtualized'));
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
async function scenario(name,run){try{const detail=await run();results.push({name,result:'pass',detail});console.log('PASS',name);}catch(e){results.push({name,result:'fail',error:String(e)});console.log('FAIL',name,String(e));await page.screenshot({path:`${evidence}/failure-${results.length}.png`});}await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2));}
async function open(path){await page.goto(`http://127.0.0.1:5187${path}`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');}
const snapshot=()=>page.evaluate(()=>window.agent.snapshot());
const act=(action,args)=>page.evaluate(async({action,args})=>window.agent.act({steps:[{ref:'Workflow',action,args}]}),{action,args});
try {
await scenario('Virtualized 1000-row table keeps arrow-key focus across rendered windows and clamps at both ends',async()=>{
 await open('/components/RecordTable?locale=en&dir=ltr&theme=light');
 const grid=page.getByRole('grid',{name:'Full catalog',exact:true});await grid.scrollIntoViewIfNeeded();
 const scroll=grid.locator('..');const initial=await scroll.evaluate(e=>({scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollTop:e.scrollTop}));
 const first=grid.locator('[data-cell="0:0"]');await first.focus();await first.press('ArrowUp');const header=grid.locator('th[data-th="name"]');await expect(header).toBeFocused();await header.press('ArrowUp');await expect(header).toBeFocused();await header.press('ArrowDown');await expect(first).toBeFocused();
 for(let i=1;i<=40;i++){await page.keyboard.press('ArrowDown');await expect(grid.locator(`[data-cell="${i}:0"]`)).toBeFocused();}
 const crossed=await scroll.evaluate(e=>e.scrollTop);expect(crossed).toBeGreaterThan(0);expect(await grid.locator('tbody tr[data-row-id]').count()).toBeLessThan(60);
 await scroll.evaluate(e=>{e.scrollTop=e.scrollHeight;});const last=grid.locator('[data-cell="999:0"]');await expect(last).toBeVisible();await last.focus();await last.press('ArrowDown');const total=grid.locator('td[data-grid-row="1001"][data-grid-col="1"]');await expect(total).toBeFocused();await total.press('ArrowDown');await expect(total).toBeFocused();await total.press('ArrowUp');await expect(last).toBeFocused();
 const bottom=await scroll.evaluate(e=>({scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollTop:e.scrollTop}));expect(bottom.scrollTop).toBeLessThanOrEqual(bottom.scrollHeight-bottom.clientHeight);
 await page.screenshot({path:`${evidence}/virtual-table-bottom.png`});
 for(let i=998;i>=960;i--){await page.keyboard.press('ArrowUp');await expect(grid.locator(`[data-cell="${i}:0"]`)).toBeFocused();}
 const back=await scroll.evaluate(e=>e.scrollTop);expect(back).toBeLessThan(bottom.scrollTop);await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
 return {initial,crossed,bottom,back,lastFocusedCell:'960:0',renderedRows:await grid.locator('tbody tr[data-row-id]').count()};
});
} finally {await browser.close();}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
