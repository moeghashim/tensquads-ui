import {chromium,expect} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M98801DJXVHNGMQHQ8MQ481P';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1200,height:1000}});
page.setDefaultTimeout(8000);
const results=[];
page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
const grid=page.getByRole('grid',{name:'Option identity',exact:true});
const ids=()=>grid.locator('tbody tr[data-row-id]').evaluateAll(es=>es.map(e=>e.dataset.rowId));
async function record(name,expected){
 await expect.poll(ids).toEqual(expected);
 results.push({name,visibleRowIds:await ids(),expected});
}
async function filter(col,op,value){
 await grid.getByRole('columnheader',{name:col,exact:true}).getByRole('button',{name:col,exact:true}).click();
 await page.getByRole('menuitem',{name:'Filter',exact:true}).click();
 if(op){await page.getByRole('combobox',{name:'Operator for '+col,exact:true}).click();await page.getByRole('option',{name:op,exact:true}).click();}
 if(value){await page.getByRole('combobox',{name:'Value for '+col,exact:true}).click();await page.getByRole('option',{name:value,exact:true}).click();}
 await page.getByRole('button',{name:'Apply filter',exact:true}).click();
}
async function clear(){await page.locator('#filter').getByRole('button',{name:'Clear',exact:true}).click();}
async function headers(g){return g.locator('thead th[data-th]').evaluateAll(es=>es.map(e=>e.dataset.th));}
async function drag(from,to,vertical=false){
 await from.scrollIntoViewIfNeeded();
 const a=await from.boundingBox(),b=await to.boundingBox();
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
 await page.mouse.move(vertical?a.x+a.width/2:b.x+b.width*.8,vertical?b.y+b.height*.8:a.y+a.height/2,{steps:15});
 await page.mouse.up();
}
try{
 await page.goto('http://127.0.0.1:5198/.local-validation/');
 await expect(grid).toBeVisible();
 await filter('Person',null,'Alice');
 await record('Person is Alice matches AbC only',['a']);
 await page.screenshot({path:evidence+'/round4-exact-person.png',fullPage:true,animations:"disabled"});
 // Edit the chip instead of replacing it.
 await page.locator('#filter [data-slot="record-table-filter-chip"]').getByRole('button').first().click();
 await page.getByRole('combobox',{name:'Operator for Person'}).click();await page.getByRole('option',{name:'is not',exact:true}).click();
 await page.getByRole('button',{name:'Apply filter',exact:true}).click();
 await record('Edit chip to Person is not Alice retains abc',['b','c','d','e']);
 await page.locator('#filter [data-slot="record-table-filter-chip"]').getByRole('button').last().click();
 await record('Remove chip restores all rows',['a','b','c','d','e']);
 await filter('Tag',null,'Padded live');
 await record('Tag is padded value preserves surrounding whitespace',['a']);
 await clear();
 await filter('Tag','is not','Padded live');
 await record('Tag is not padded value retains distinct case variants',['b','c','d','e']);
 await clear();
 await filter('Flag','is false');
 await record('Is false includes only false; excludes null undefined empty string',['b']);
 await page.screenshot({path:evidence+'/round4-false-excludes-blanks.png',fullPage:true,animations:"disabled"});
 await clear();
 await page.getByRole('button',{name:'Server filtering: false'}).click();
 await filter('Person',null,'Alice');
 await record('Host-managed filtering keeps all rows and the active chip',['a','b','c','d','e']);
 await expect(page.locator('#filter [data-slot="record-table-filter-chip"]')).toContainText('Alice');
 await clear();
 const controlled=page.getByRole('grid',{name:'Rejected reorder',exact:true});
 await page.locator('#controlled').getByRole('button',{name:'Columns',exact:true}).click();
 const panel=page.getByRole('dialog',{name:'Columns',exact:true});
 await expect(panel.getByRole('switch',{name:'Name',exact:true})).toBeDisabled();
 await panel.getByRole('switch',{name:'Tag',exact:true}).press('Space');
 await expect(panel.getByRole('switch',{name:'Tag',exact:true})).toHaveAttribute('aria-checked','true');
 await panel.getByRole('button',{name:'Reorder column Person',exact:true}).press('Alt+ArrowDown');
 await expect.poll(()=>panel.locator('[data-column-row]').evaluateAll(es=>es.map(e=>e.dataset.columnRow))).toEqual(['person','tag','flag']);
 await expect.poll(()=>headers(controlled)).toEqual(['name','person','tag','flag']);
 await expect(page.getByRole('status',{name:'Reorder requests'})).toContainText('tag');
 results.push({name:'Controlled panel rejects keyboard reorder and hide',headers:await headers(controlled)});
 await page.screenshot({path:evidence+'/round4-controlled-panel.png',fullPage:true,animations:"disabled"});
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 await expect(panel).toBeHidden();
 await drag(controlled.locator('th[data-th="person"] button'),controlled.locator('th[data-th="tag"]'));
 await expect.poll(()=>headers(controlled)).toEqual(['name','person','tag','flag']);
 results.push({name:'Controlled header rejects pointer reorder',headers:await headers(controlled),requests:await page.getByRole('status',{name:'Reorder requests'}).textContent()});
 const uncontrolled=page.getByRole('grid',{name:'Uncontrolled reorder',exact:true});
 await page.reload();
 await expect(grid).toBeVisible();
 await page.locator('#uncontrolled').getByRole('button',{name:'Columns',exact:true}).click();
 await page.screenshot({path:evidence+'/round4-panel-debug.png',fullPage:true,animations:"disabled"});
 console.log('PANELS', await page.getByRole('dialog').allTextContents());
 await panel.getByRole('button',{name:'Reorder column Person',exact:true}).press('Alt+ArrowUp');
 await expect.poll(()=>headers(uncontrolled)).toEqual(['name','person','tag','flag']);
 await drag(panel.getByRole('button',{name:'Reorder column Person',exact:true}),panel.locator('[data-column-row="flag"]'),true);
 await expect.poll(()=>headers(uncontrolled)).toEqual(['name','tag','flag','person']);
 results.push({name:'Pinned boundary resists Alt+Up; panel pointer reorder succeeds',headers:await headers(uncontrolled)});
 await page.screenshot({path:evidence+'/round4-panel-pointer-reorder.png',fullPage:true,animations:"disabled"});
 await page.keyboard.press('Escape');
 const header=uncontrolled.getByRole('columnheader',{name:'Name',exact:true});
 await header.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('menuitem',{name:'Hide column',exact:true})).toHaveAttribute('aria-disabled','true');
 results.push({name:'Keyboard Enter on pinned header opens guarded column menu'});
 await page.screenshot({path:evidence+'/round4-keyboard-column-menu.png',fullPage:true,animations:"disabled"});
 console.log(JSON.stringify(results,null,2));
} finally {
 await writeFile(evidence+'/round4-contract-results.json',JSON.stringify(results,null,2));
 await browser.close();
}
