import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
const evidence='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1200,height:800}});
const results=[];
const capture=async name=>page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});
try {
 await page.goto('http://127.0.0.1:5191');
 const grid=page.getByRole('grid',{name:'Contract records'});
 await expect(grid).toBeVisible();
 const headers=()=>grid.locator('thead th[data-th]').evaluateAll(els=>els.map(e=>e.getAttribute('data-th')));
 const ids=()=>grid.locator('tbody tr[data-row-id]').evaluateAll(els=>els.map(e=>e.getAttribute('data-row-id')));
 const filter=async(column,operator,value)=>{
  await grid.getByRole('button',{name:column,exact:true}).click();
  await page.getByRole('menuitem',{name:'Filter',exact:true}).click();
  if(operator){await page.getByRole('combobox',{name:`Operator for ${column}`}).click();await page.getByRole('option',{name:operator,exact:true}).click();}
  if(value){await page.getByRole('combobox',{name:`Value for ${column}`}).click();await page.getByRole('option',{name:value,exact:true}).click();}
  await page.getByRole('button',{name:'Apply filter',exact:true}).click();
 };
 const clear=()=>page.getByRole('button',{name:'Clear',exact:true}).click();
 for(const column of ['Person','Tag']){
  for(const [op,label,expected] of [['is','Alice',['a']],['is not','Alice',['b','c','d','e']],['is','Spaced Alice',['c']],['is not','Spaced Alice',['a','b','d','e']]]){
   await filter(column,op,label); await expect.poll(ids).toEqual(expected);
   results.push({scenario:'exact option identity',column,op,label,visibleRows:await ids()});
   if(op==='is'&&label==='Spaced Alice')await capture(`exact-${column.toLowerCase()}-whitespace`);
   await clear();
  }
 }
 await filter('Flag','is false'); await expect.poll(ids).toEqual(['b']);
 results.push({scenario:'false excludes empty',visibleRows:await ids()}); await capture('boolean-false-excludes-empty');await clear();
 // Controlled panel rejects both order and visibility updates.
 await page.getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns'});
 await expect(panel.getByRole('switch',{name:'Name',exact:true})).toBeDisabled();
 await expect(panel.getByRole('button',{name:'Reorder column Name'})).toHaveCount(0);
 await panel.getByRole('button',{name:'Reorder column Person'}).press('Alt+ArrowDown');
 await expect.poll(headers).toEqual(['name','person','tag','flag']);
 await expect(panel.getByRole('button',{name:/Reorder column/})).toHaveText(['','','']);
 await expect.poll(()=>panel.getByRole('button',{name:/Reorder column/}).evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')))).toEqual(['Reorder column Person','Reorder column Tag','Reorder column Flag']);
 await panel.getByRole('switch',{name:'Person',exact:true}).click();
 await expect(panel.getByRole('switch',{name:'Person',exact:true})).toHaveAttribute('aria-checked','true');
 await expect(grid.getByRole('columnheader',{name:'Person',exact:true})).toBeVisible();
 await capture('controlled-panel-rejects-changes');await page.keyboard.press('Escape');
 const source=await grid.getByRole('button',{name:'Person',exact:true}).boundingBox();
 const target=await grid.locator('th[data-th="flag"]').boundingBox();
 await page.mouse.move(source.x+source.width/2,source.y+source.height/2);await page.mouse.down();await page.mouse.move(target.x+target.width*.8,source.y+source.height/2,{steps:16});await page.mouse.up();
 await expect.poll(headers).toEqual(['name','person','tag','flag']);
 const requests=JSON.parse(await page.getByRole('status').count()? '[]':'[]');
 const events=JSON.parse(await page.locator('output').textContent());
 expect(events.filter(e=>e.kind==='order').length).toBeGreaterThanOrEqual(2);
 results.push({scenario:'controlled rejection',headers:await headers(),hostRequests:events});await capture('controlled-header-rejects-drag');
 fs.writeFileSync(`${evidence}/contract-results.json`,JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await browser.close();}
