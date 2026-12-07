import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile,copyFile,readdir} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1250,height:900}});
page.setDefaultTimeout(7000);
const log=[];
const grid=page.getByRole('grid',{name:'Synthetic records'});
const headers=()=>grid.locator('thead th[data-th]').evaluateAll(es=>es.map(e=>e.dataset.th));
const ids=()=>grid.locator('tbody tr[data-row-id]').evaluateAll(es=>es.map(e=>e.dataset.rowId));
async function shot(name){await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});}
async function check(name,fn){try{await fn();log.push({name,result:'pass'});console.log('PASS '+name);}catch(e){log.push({name,result:'fail',error:String(e)});console.log('FAIL '+name+' '+String(e));await shot('failure-'+log.length);}}
async function openFilter(col,op,value,option=false){
 await grid.getByRole('columnheader',{name:col,exact:true}).getByRole('button',{name:col,exact:true}).click();
 await page.getByRole('menuitem',{name:'Filter',exact:true}).click();
 if(op){await page.getByRole('combobox',{name:`Operator for ${col}`,exact:true}).click();await page.getByRole('option',{name:op,exact:true}).click();}
 if(value!==undefined){if(option){await page.getByRole('combobox',{name:`Value for ${col}`,exact:true}).click();await page.getByRole('option',{name:value,exact:true}).click();}else await page.getByLabel(`Value for ${col}`,{exact:true}).fill(value);}
 await page.getByRole('button',{name:'Apply filter',exact:true}).click();
 await expect(page.getByRole('button',{name:'Apply filter',exact:true})).toBeHidden();
}
async function clear(){await page.getByRole('button',{name:'Clear',exact:true}).click();await expect.poll(ids).toEqual(['a','b','c','d','e']);}
try {
await page.goto('http://127.0.0.1:5195/local-record-table.html');await expect(grid).toBeVisible();
await check('controlled host rejection: panel keyboard proposal does not persist in panel or headers',async()=>{
 await page.getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns',exact:true});
 await expect(panel.getByRole('switch',{name:'Name',exact:true})).toBeDisabled();
 await expect(panel.getByRole('button',{name:'Reorder column Name',exact:true})).toHaveCount(0);
 await panel.getByRole('button',{name:'Reorder column Tag',exact:true}).press('Alt+ArrowDown');
 await expect(page.getByTestId('proposals')).toHaveText('name,person,tag,boolean,url');
 await expect.poll(headers).toEqual(['name','tag','person','boolean','url']);
 await expect.poll(()=>panel.locator('[data-column-row]').evaluateAll(es=>es.map(e=>e.dataset.columnRow))).toEqual(['tag','person','boolean','url']);
 await shot('controlled-rejected-panel');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
});
await check('controlled host rejection: header pointer proposal restores authoritative order',async()=>{
 const start=await grid.locator('th[data-th="tag"] button').boundingBox();const end=await grid.locator('th[data-th="person"]').boundingBox();
 await page.mouse.move(start.x+start.width/2,start.y+start.height/2);await page.mouse.down();await page.mouse.move(end.x+end.width*.8,start.y+start.height/2,{steps:12});await page.mouse.up();
 await expect(page.getByTestId('proposals')).toContainText(';name,person,tag,boolean,url');
 await expect.poll(headers).toEqual(['name','tag','person','boolean','url']);await shot('controlled-rejected-header');
});
await check('accepted LTR header and panel pointer reorder preserve pinned first column',async()=>{
 await page.reload();await expect(grid).toBeVisible();await page.getByLabel('Reject order changes').uncheck();
 const start=await grid.locator('th[data-th="tag"] button').boundingBox();const end=await grid.locator('th[data-th="person"]').boundingBox();
 await page.mouse.move(start.x+start.width/2,start.y+start.height/2);await page.mouse.down();await page.mouse.move(end.x+end.width*.8,start.y+start.height/2,{steps:12});await page.mouse.up();
 await expect.poll(headers).toEqual(['name','person','tag','boolean','url']);
 await shot('accepted-ltr-header');await page.reload();await expect(grid).toBeVisible();await page.getByLabel('Reject order changes').uncheck();await page.getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns',exact:true});await expect(panel).toBeVisible();
 const s=await panel.getByRole('button',{name:'Reorder column Tag',exact:true}).boundingBox();const t=await panel.locator('[data-column-row="boolean"]').boundingBox();
 await page.mouse.move(s.x+s.width/2,s.y+s.height/2);await page.mouse.down();await page.mouse.move(s.x+s.width/2,t.y+t.height*.85,{steps:12});await page.mouse.up();
 await expect.poll(headers).toEqual(['name','person','boolean','tag','url']);
 await panel.getByRole('button',{name:'Reorder column Person',exact:true}).press('Alt+ArrowUp');
 await expect.poll(headers).toEqual(['name','person','boolean','tag','url']);
 await shot('accepted-pointer-reorder');await page.keyboard.press('Escape');
});
await check('tag/person filter identity retains case and surrounding whitespace for is and is not',async()=>{
 await page.reload();await expect(grid).toBeVisible();
 for(const [col,value,expected] of [['Tag','Upper option',['a']],['Tag','Padded option',['c']],['Person','Alice',['a']],['Person','Carol',['c']]]){
  await openFilter(col,'is',value,true);await expect.poll(ids).toEqual(expected);await shot(`exact-${col}-${expected[0]}`);await clear();
  await openFilter(col,'is not',value,true);await expect.poll(ids).toEqual(['a','b','c','d','e'].filter(id=>!expected.includes(id)));await clear();
 }
});
await check('false boolean filter excludes null undefined and empty string cells',async()=>{
 await page.reload();await expect(grid).toBeVisible();
 await openFilter('Enabled','is false');await expect.poll(ids).toEqual(['b']);await shot('boolean-false-excludes-blanks');await clear();
 await openFilter('Enabled','is true');await expect.poll(ids).toEqual(['a']);await clear();
});
await check('filter chips edit remove and empty-state recovery; URL filters and keyboard column menu',async()=>{
 await page.reload();await expect(grid).toBeVisible();
 const nameHeader=grid.getByRole('columnheader',{name:'Name',exact:true}).getByRole('button',{name:'Name',exact:true});
 await nameHeader.focus();await nameHeader.press('Enter');await expect(page.getByRole('menuitem',{name:'Filter',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 await openFilter('Name','contains','alpha');await expect.poll(ids).toEqual(['a']);
 const chip=page.locator('[data-slot="record-table-filter-chip"]');await chip.getByRole('button').first().click();
 await expect(page.getByLabel('Value for Name',{exact:true})).toHaveValue('alpha');await page.getByLabel('Value for Name',{exact:true}).fill('missing');await expect(page.getByLabel('Value for Name',{exact:true})).toHaveValue('missing');await page.getByRole('button',{name:'Apply filter',exact:true}).click();await expect(page.getByRole('button',{name:'Apply filter',exact:true})).toBeHidden();
 await expect(page.getByText('No matching synthetic records',{exact:true})).toBeVisible();await expect(grid.getByRole('columnheader',{name:'Name',exact:true})).toBeVisible();await shot('edited-filter-empty');
 await chip.getByRole('button').last().click();await expect.poll(ids).toEqual(['a','b','c','d','e']);await expect(chip).toHaveCount(0);
 await openFilter('URL','is empty');await expect.poll(ids).toEqual(['c']);await clear();
 await openFilter('URL','does not contain','example');await expect.poll(ids).toEqual(['c']);await clear();
});
await shot('synthetic-final');
} finally {await writeFile(`${evidence}/local-contract-results.json`,JSON.stringify(log,null,2));await browser.close();}
console.log(JSON.stringify(log,null,2));if(log.some(x=>x.result==='fail'))process.exitCode=1;
