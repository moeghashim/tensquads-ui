import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9JGA5NSH8VQDARRJYTDPT82';
const results=[];
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
async function scenario(name,run){try{const detail=await run();results.push({name,result:'pass',detail});console.log('PASS',name);}catch(e){results.push({name,result:'fail',error:String(e)});console.log('FAIL',name,String(e));await page.screenshot({path:`${evidence}/failure-${results.length}.png`});}await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2));}
async function open(path){await page.goto(`http://127.0.0.1:5187${path}`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');}
const snapshot=()=>page.evaluate(()=>window.agent.snapshot());
const act=(action,args)=>page.evaluate(async({action,args})=>window.agent.act({steps:[{ref:'Workflow',action,args}]}),{action,args});
try {
await scenario('Closed section appears in agent snapshot and its named input remains reachable',async()=>{
 await page.goto('http://127.0.0.1:5188');
 await expect(page.getByRole('button',{name:'Project details',exact:true})).toHaveAttribute('aria-expanded','false');
 const before=await snapshot();
 expect(before.find(e=>e.component==='closed')?.closed).toBeTruthy();
 expect(before.filter(e=>!e.offPage&&!['closed','more'].includes(e.component)).every(e=>typeof e.label==='string'&&e.label.trim().length>0)).toBe(true);
 const outcome=await page.evaluate(()=>window.agent.act({steps:[{ref:'Project name',action:'setValue',args:['Atlas']}]}));
 expect(outcome.ok).toBe(true);
 await expect(page.getByRole('textbox',{name:'Project name'})).toHaveValue('Atlas');
 await page.screenshot({path:`${evidence}/agent-closed-section.png`});
 return {before,outcome,after:await snapshot()};
});
await scenario('Canvas agent accepts valid edits and rejects invalid, cancelled, or callback-free no-op actions',async()=>{
 const cases=[];
 const initial=(await snapshot()).find(e=>e.component==='workflow-canvas');
 for(const [action,args] of [['move',['missing',1,1]],['connect',['start','end']],['connect',['end','branch']],['connect',['branch','end']],['connect',['branch','end',2]],['connect',['branch','end',0.5]],['connect',['start','branch',0]]]){
 const outcome=await act(action,args);expect(outcome.ok).toBe(false);expect(outcome.error.message).toContain('changed nothing');cases.push({action,args,outcome});
 }
 const nan=await page.evaluate(()=>window.agent.act({steps:[{ref:'Workflow',action:'move',args:['start',NaN,1]}]}));
 expect(nan.ok).toBe(false);expect(nan.error.message).toContain('changed nothing');cases.push({action:'move NaN',outcome:nan});
 expect(await page.evaluate(()=>window.events)).toEqual([]);
 expect((await snapshot()).find(e=>e.component==='workflow-canvas').positions).toEqual(initial.positions);
 const idempotent=await act('select',['start']);expect(idempotent.ok).toBe(true);expect(idempotent.steps[0].result).toBe(false);
 await page.getByRole('combobox',{name:'Host policy'}).selectOption('cancel');
 for(const [action,args] of [['move',['start',1.7,2.2]],['connect',['branch','end',1]]]){const outcome=await act(action,args);expect(outcome.ok).toBe(false);expect(outcome.error.message).toContain('changed nothing');cases.push({policy:'cancel',action,args,outcome});}
 const cancelledEvents=await page.evaluate(()=>window.events);expect(cancelledEvents).toHaveLength(2);expect(cancelledEvents.every(e=>e.source==='agent')).toBe(true);
 expect((await snapshot()).find(e=>e.component==='workflow-canvas').positions).toEqual(initial.positions);
 await page.getByRole('combobox',{name:'Host policy'}).selectOption('absent');
 for(const [action,args] of [['move',['start',5,5]],['connect',['branch','end',1]]]){const outcome=await act(action,args);expect(outcome.ok).toBe(false);expect(outcome.error.message).toContain('changed nothing');cases.push({policy:'absent',action,args,outcome});}
 expect(await page.evaluate(()=>window.events)).toEqual(cancelledEvents);
 await page.getByRole('combobox',{name:'Host policy'}).selectOption('accept');
 const moved=await act('move',['start',-0.2,40.6]);expect(moved.ok).toBe(true);
 await expect.poll(async()=>(await snapshot()).find(e=>e.component==='workflow-canvas').positions.start).toEqual({x:0,y:41});
 const connected=await act('connect',['branch','end',1]);expect(connected.ok).toBe(true);
 expect((await snapshot()).find(e=>e.component==='workflow-canvas').connections).toEqual(expect.arrayContaining([expect.objectContaining({from:'Branch',to:'End',fromPort:1})]));
 await page.screenshot({path:`${evidence}/canvas-agent-edits.png`});
 return {cases,idempotent,cancelledEvents,moved,connected,after:await snapshot()};
});
await scenario('Streamed Combobox announces localized empty status and recovers to selectable results in English and Arabic',async()=>{
 const outcomes=[];
 for(const locale of ['en','ar']){
 await open(`/components/Combobox?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=light`);
 const fixture=page.getByRole('region',{name:locale==='ar'?'عينة OpenUI':'OpenUI fixture'});
 const input=fixture.getByRole('combobox');
 await input.fill('zzzz');
 const empty=fixture.locator('[data-slot="combobox-empty"]');
 await expect(empty).toBeVisible();await expect(empty).toHaveAttribute('role','status');await expect(empty).toHaveAttribute('aria-live','polite');
 await expect(empty).toHaveText(locale==='ar'?'لا توجد مدن مطابقة.':'No cities match.');
 await expect(fixture.getByRole('option')).toHaveCount(0);
 await input.scrollIntoViewIfNeeded();await page.screenshot({path:`${evidence}/combobox-empty-${locale}.png`});
 const status=await empty.evaluate(e=>({text:e.textContent,role:e.getAttribute('role'),live:e.getAttribute('aria-live')}));
 await input.fill(locale==='ar'?'جدة':'Jed');await expect(fixture.getByRole('option')).toHaveCount(1);
 await input.press('ArrowDown');await input.press('Enter');await expect(input).toHaveValue(locale==='ar'?'جدة':'Jeddah');
 outcomes.push({locale,status,selected:await input.inputValue()});
 }
 return outcomes;
});
await scenario('Team board mention menu uses its explicit accessible name and inserts the selected member',async()=>{
 await open('/templates/team-board?locale=en&theme=light&frame=true');
 const composer=page.getByRole('textbox',{name:'Message the team or @mention a squadmate'});
 await composer.fill('Check cutoff with @Pi');const menu=page.getByRole('menu',{name:'Mention',exact:true});await expect(menu).toBeVisible();
 await page.screenshot({path:`${evidence}/mention-menu.png`});
 await page.keyboard.press('Escape');await expect(menu).toHaveCount(0);
 await page.getByRole('button',{name:'Mention a member'}).click();await expect(menu).toBeVisible();
 await menu.getByRole('menuitem',{name:'Pisa',exact:true}).press('Enter');await expect(menu).toHaveCount(0);await expect(composer).toHaveValue('Check cutoff with @Pisa ');await expect(composer).toBeFocused();
 return {menuAccessibleName:'Mention',triggerAccessibleName:'Mention a member',composer:await composer.inputValue(),focusReturned:true};
});
await scenario('Virtualized 1000-row table keeps arrow-key focus across rendered windows and clamps at both ends',async()=>{
 await open('/components/RecordTable?locale=en&dir=ltr&theme=light');
 const grid=page.getByRole('grid',{name:'Full catalog',exact:true});await grid.scrollIntoViewIfNeeded();
 const scroll=grid.locator('..');const initial=await scroll.evaluate(e=>({scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollTop:e.scrollTop}));
 const first=grid.locator('[data-cell="0:0"]');await first.focus();await first.press('ArrowUp');await expect(first).toBeFocused();
 for(let i=1;i<=40;i++){await page.keyboard.press('ArrowDown');await expect(grid.locator(`[data-cell="${i}:0"]`)).toBeFocused();}
 const crossed=await scroll.evaluate(e=>e.scrollTop);expect(crossed).toBeGreaterThan(0);expect(await grid.locator('tbody tr[data-row-id]').count()).toBeLessThan(60);
 await scroll.evaluate(e=>{e.scrollTop=e.scrollHeight;});const last=grid.locator('[data-cell="999:0"]');await expect(last).toBeVisible();await last.focus();await last.press('ArrowDown');await expect(last).toBeFocused();
 const bottom=await scroll.evaluate(e=>({scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollTop:e.scrollTop}));expect(bottom.scrollTop).toBeLessThanOrEqual(bottom.scrollHeight-bottom.clientHeight);
 await page.screenshot({path:`${evidence}/virtual-table-bottom.png`});
 for(let i=998;i>=960;i--){await page.keyboard.press('ArrowUp');await expect(grid.locator(`[data-cell="${i}:0"]`)).toBeFocused();}
 const back=await scroll.evaluate(e=>e.scrollTop);expect(back).toBeLessThan(bottom.scrollTop);await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
 return {initial,crossed,bottom,back,lastFocusedCell:'960:0',renderedRows:await grid.locator('tbody tr[data-row-id]').count()};
});
} finally {await browser.close();}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
