import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const dir='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1200,height:850}});
const logs=[];
const record=(s)=>{logs.push(s);console.log(s)};
const rows=()=>page.getByRole('grid').locator('tbody tr[data-row-id]');
const ids=()=>rows().evaluateAll(els=>els.map(e=>e.dataset.rowId));
async function filter(col,op,value){
 await page.getByRole('columnheader',{name:col,exact:true}).getByRole('button',{name:col,exact:true}).click();
 await page.getByRole('menuitem',{name:'Filter',exact:true}).click();
 if(op){await page.getByRole('combobox',{name:`Operator for ${col}`}).click();await page.getByRole('option',{name:op,exact:true}).click();}
 if(value){await page.getByRole('combobox',{name:`Value for ${col}`}).click();await page.getByRole('option',{name:value,exact:true}).click();}
 await page.getByRole('button',{name:'Apply filter',exact:true}).click();
}
try{
 await page.goto('http://127.0.0.1:5195');
 await expect(rows()).toHaveCount(5);
 for(const col of ['Person','Tag']){
  await filter(col,'is','Alice'); await expect.poll(ids).toEqual(['alice']); record(`${col} is Alice (AbC): only alice; abc and whitespace IDs excluded`);
  await page.locator('[data-slot="record-table-filter-chip"] button').first().click();
  await page.getByRole('combobox',{name:`Operator for ${col}`}).click();await page.getByRole('option',{name:'is not',exact:true}).click();
  await page.getByRole('button',{name:'Apply filter',exact:true}).click();
  await expect.poll(ids).toEqual(['bob','space','unset','empty']);record(`${col} is not Alice: bob, space, unset, empty`);
  await page.getByRole('button',{name:`Remove filter ${col}`,exact:true}).click();await expect(rows()).toHaveCount(5);
  await filter(col,'is','Spaced');await expect.poll(ids).toEqual(['space']);record(`${col} is Spaced (" abc "): only space`);
  await page.screenshot({path:`${dir}/${col.toLowerCase()}-exact-option.png`,fullPage:true});
  await page.getByRole('button',{name:'Clear',exact:true}).click();
 }
 await filter('Flag','is false');await expect.poll(ids).toEqual(['bob']);record('Flag is false: only bob; null, undefined and empty string excluded');
 await page.screenshot({path:`${dir}/boolean-false-excludes-empty.png`,fullPage:true});
 await page.getByRole('button',{name:'Clear',exact:true}).click();
 await filter('Flag','is true');await expect.poll(ids).toEqual(['alice']);record('Flag is true: only alice');
 await page.goto('http://127.0.0.1:5195/?reject');
 const headers=()=>page.getByRole('grid').locator('thead th[data-th]').evaluateAll(es=>es.map(e=>e.dataset.th));
 const original=['name','person','tag','flag'];
 await expect.poll(headers).toEqual(original);
 await page.getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns',exact:true});
 await panel.getByRole('button',{name:'Reorder column Person',exact:true}).press('Alt+ArrowDown');
 await expect(page.getByLabel('Order requests')).toContainText('["name","tag","person","flag"]');
 await expect.poll(()=>panel.locator('[data-column-row]').evaluateAll(es=>es.map(e=>e.dataset.columnRow))).toEqual(['person','tag','flag']);
 await expect.poll(headers).toEqual(original);
 record('Controlled Columns panel emits requested reorder but retains host order when rejected');
 await page.screenshot({path:`${dir}/controlled-rejected-panel.png`,fullPage:true});
 await page.keyboard.press('Escape');
 const source=await page.getByRole('columnheader',{name:'Person',exact:true}).getByRole('button',{name:'Person',exact:true}).boundingBox();
 const target=await page.getByRole('columnheader',{name:'Tag',exact:true}).boundingBox();
 await page.mouse.move(source.x+source.width/2,source.y+source.height/2);await page.mouse.down();await page.mouse.move(target.x+target.width*.8,source.y+source.height/2,{steps:12});await page.mouse.up();
 await expect.poll(headers).toEqual(original);
 await expect.poll(async()=>JSON.parse(await page.getByLabel('Order requests').textContent()).length).toBe(2);
 record('Controlled header drag emits requested reorder but restores host header order when rejected');
 await page.screenshot({path:`${dir}/controlled-rejected-header.png`,fullPage:true});
}finally{
 await writeFile(`${dir}/synthetic-contract-transcript.txt`,logs.join('\n')+'\n');
 await browser.close();
}
