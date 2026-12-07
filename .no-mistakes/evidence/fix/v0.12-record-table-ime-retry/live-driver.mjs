import {chromium, expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M98M1Q2Z5486WW0KJH3GC3J3';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1100,height:760}});
const results=[]; const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const cell=(row,col)=>page.locator(`[data-row-id="${row}"] [data-col="${col}"]`);
const events=async()=>JSON.parse(await page.locator('#events').innerText());
async function reset(q=''){await page.goto('http://127.0.0.1:5197/'+q); await expect(page.getByRole('grid')).toBeVisible();}
async function keys(target,keys){for(const marker of [{isComposing:true},{keyCode:229}]) for(const key of keys){await target.dispatchEvent('keydown',{key,...marker,bubbles:true,cancelable:true}); await expect(target).toBeVisible(); expect(await events()).toEqual([]);}}
async function scenario(name,fn){try{await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:e.stack});await page.screenshot({path:evidence+`/failure-${results.length}.png`,fullPage:true});}}
try{
 await scenario('Text editor preserves IME input and normal Enter, Tab, Shift+Tab, Escape shortcuts',async()=>{
  await reset(); await cell('r1','name').click(); let input=page.getByRole('textbox',{name:'Product for Oud Reserve'});
  await input.fill('日本語'); await keys(input,['Enter','Escape','Tab']); await expect(input).toHaveValue('日本語');
  await page.screenshot({path:evidence+'/ime-text-in-progress.png',fullPage:true});
  await input.press('Enter'); expect(await events()).toEqual([['commit','r1','name','日本語']]); await expect(cell('r2','name')).toBeFocused();
  for(const [key,destination] of [['Tab','status'],['Escape','name']]){
   await reset(); await cell('r1','name').click(); input=page.getByRole('textbox',{name:'Product for Oud Reserve'}); await input.fill('Confirmed'); await input.press(key);
   expect(await events()).toEqual(key==='Escape'?[]:[['commit','r1','name','Confirmed']]); await expect(cell('r1',destination)).toBeFocused();
   if(key==='Escape')await expect(cell('r1','name')).toContainText('Oud Reserve');
  }
  await reset();await cell('r1','name').click();input=page.getByRole('textbox',{name:'Product for Oud Reserve'}); await input.fill('日本語');
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.imeSetComposition',{text:'日本語',selectionStart:3,selectionEnd:3,replacementStart:0,replacementEnd:3});
  await page.evaluate(()=>{window.nativeKeys=[];document.addEventListener('keydown',e=>window.nativeKeys.push({key:e.key,isComposing:e.isComposing,keyCode:e.keyCode}),true);});
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await expect(input).toBeVisible(); expect(await events()).toEqual([]);
  const nativeKeys=await page.evaluate(()=>window.nativeKeys); expect(nativeKeys.some(e=>e.isComposing)).toBe(true);
  await writeFile(evidence+'/chromium-ime-events.json',JSON.stringify(nativeKeys,null,2));
  await cdp.send('Input.insertText',{text:'日本語'}); await input.press('Enter'); expect(await events()).toEqual([['commit','r1','name','日本語']]);
  await page.screenshot({path:evidence+'/ime-text-committed.png',fullPage:true}); await cdp.detach();
  await reset();await cell('r1','owner').focus();await page.keyboard.press('ArrowLeft');await expect(cell('r1','status')).toBeFocused();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');input=page.getByRole('textbox',{name:'Product for Oud Reserve'});await input.fill('Shift commit');await input.press('Tab');await expect(cell('r1','status')).toBeFocused();await cell('r1','status').click();await page.getByRole('combobox',{name:'Status',exact:true}).press('Shift+Tab');await expect(cell('r1','name')).toBeFocused();
 });
 await scenario('Grid composing keys do not start editing; tag and person pickers stay open until composition ends',async()=>{
  await reset();const name=cell('r1','name');await name.focus();
  for(const marker of [{isComposing:true},{keyCode:229}])for(const key of ['Enter','F2','a']){await name.dispatchEvent('keydown',{key,...marker,bubbles:true,cancelable:true});await expect(page.locator('[data-slot="record-table-editor"]')).toHaveCount(0);expect(await events()).toEqual([]);}
  await name.press('F2');await expect(page.getByRole('textbox',{name:'Product for Oud Reserve'})).toBeVisible();await page.keyboard.press('Escape');
  for(const [col,label,option] of [['status','Status','Draft'],['owner','Owner','Sara']]){
   await reset();await cell('r1',col).click();let input=page.getByRole('combobox',{name:label,exact:true});
   await keys(input,['Enter','Escape','Tab']);await expect(input).toBeFocused();
   await page.screenshot({path:evidence+`/ime-${col}-picker.png`,fullPage:true});
   await input.press('Escape'); await expect(input).toHaveCount(0);expect(await events()).toEqual([]);
   await cell('r1',col).click();input=page.getByRole('combobox',{name:label,exact:true});await input.fill(option);await input.press('Enter');expect(await events()).toEqual([['commit','r1',col,option]]);await expect(cell('r2',col)).toBeFocused();
  }
 });
 await scenario('First-column failed-agent Retry calls the correct host once and does not open the row',async()=>{
  for(const q of ['?agent','?agent&rowOpen','?agent&column&rowOpen']){
   await reset(q);const retry=cell('r1','description').getByRole('button',{name:'Retry Arabic description',exact:true});await expect(retry).toBeVisible();expect(await retry.evaluate(e=>!!e.parentElement.closest('button'))).toBe(false);
   await retry.click();expect(await events()).toEqual([[q.includes('column')?'column-retry':'table-retry','r1','description']]);
   await page.screenshot({path:evidence+`/retry-${q.includes('column')?'column':q.includes('rowOpen')?'table-with-row-open':'table'}.png`,fullPage:true});
   await cell('r2','description').focus();await page.keyboard.press('Enter');expect(await events()).toEqual([[q.includes('column')?'column-retry':'table-retry','r1','description'],[q.includes('column')?'column-retry':'table-retry','r2','description']]);
  }
 });
}finally{await writeFile(evidence+'/live-results.json',JSON.stringify({surface:'Real RecordTable React component in disposable Vite host; synthetic local records and composing browser keyboard inputs; Chromium native IME protocol also exercised',oracle:'Author intent and PLAN D54 / task 003: composing shortcut keys must not finish edits; after composition normal shortcuts work. Retry uses column override or table callback with row and column, without row-open.',results,pageErrors:errors},null,2));await browser.close();}
console.log(JSON.stringify({results,pageErrors:errors},null,2));if(results.some(r=>r.result!=='pass')||errors.length)process.exitCode=1;
