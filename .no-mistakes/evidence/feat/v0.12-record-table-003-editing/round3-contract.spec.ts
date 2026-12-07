import {test,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const evidence='~/.no-mistakes/evidence/01M97YTCZG1WE050QA02WEY6E5';
const preview='/components/RecordTable?locale=en&dir=ltr&theme=light';
const host='http://127.0.0.1:5191/';
const cell=(grid,id,col)=>grid.locator(`[data-row-id="${id}"] [data-col="${col}"]`);
const check=(grid,id)=>grid.locator(`[data-row-id="${id}"] [role="checkbox"]`).first();
const selected=grid=>grid.locator('tbody tr[aria-selected="true"]');
async function frames(page,n=3){await page.evaluate(async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame)},n)}
test.afterEach(async({page},info)=>{
 const slug=info.title.replace(/[^a-z0-9]+/gi,'-').toLowerCase();
 await page.screenshot({path:`${evidence}/${slug}.png`,fullPage:true});
 writeFileSync(`${evidence}/${slug}.txt`,JSON.stringify({title:info.title,status:info.status,url:page.url(),events:await page.locator('#events').allTextContents(),rows:await page.locator('#rows').allTextContents(),selected:await page.locator('tr[aria-selected="true"]').evaluateAll(els=>els.map(el=>el.getAttribute('data-row-id')))},null,2));
});
test('text keys pointer focus and editable first-column Enter',async({page})=>{
 await page.goto(host);const grid=page.getByRole('grid',{name:'Contract catalog'}); const a=cell(grid,'a','name');
 await a.focus();await page.keyboard.press('Enter');let input=a.getByRole('textbox');await expect(input).toBeFocused();
 await input.fill('Royal Edited');await input.click();await expect(input).toBeFocused();await expect(page.locator('#events')).toHaveText('[]');
 await input.press('Enter');await expect(a).toContainText('Royal Edited');await expect(cell(grid,'b','name')).toBeFocused();
 await a.focus();await page.keyboard.press('F2');await a.getByRole('textbox').fill('Cancelled');await page.keyboard.press('Escape');await expect(a).toContainText('Royal Edited');await expect(a).toBeFocused();
 await page.keyboard.press('Z');await expect(a.getByRole('textbox')).toHaveValue('Z');await page.keyboard.press('Tab');await expect(cell(grid,'a','price')).toBeFocused();await expect(a).toContainText('Z');
 await page.keyboard.press('F2');await cell(grid,'a','price').getByRole('textbox').fill('900');await page.keyboard.press('Shift+Tab');await expect(a).toBeFocused();
 await page.keyboard.press('F2');await a.getByRole('textbox').fill('Outside commit');await page.getByRole('button',{name:'Outside',exact:true}).click();await expect(a).toContainText('Outside commit');await expect(page.locator('#events')).not.toContainText('"open"');
});
test('URL native date normalization and boolean commits',async({page})=>{
 await page.goto(host);const g=page.getByRole('grid',{name:'Contract catalog'});
 const url=cell(g,'a','url');await url.click();await expect(url.locator('input')).toHaveAttribute('type','url');await expect(url.locator('input')).toHaveAttribute('inputmode','url');await url.locator('input').fill('https://example.test/changed');await url.locator('input').click();await expect(url.locator('input')).toBeFocused();await page.keyboard.press('Enter');await expect(url).toContainText('example.test/changed');
 for(const id of ['a','b']){const d=cell(g,id,'date');await d.click();await expect(d.locator('input')).toHaveValue('2026-12-04');await d.locator('input').fill('2026-12-08');await d.locator('input').click();await expect(d.locator('input')).toBeFocused();await page.keyboard.press('Enter');await expect(d).toContainText('Dec 8, 2026');}
 const flag=cell(g,'a','flag');await flag.click();await expect(flag.getByRole('checkbox')).toHaveAttribute('aria-checked','false');await flag.focus();await page.keyboard.press('Space');await expect(flag.getByRole('checkbox')).toHaveAttribute('aria-checked','true');await expect(page.locator('#events')).toContainText('"value":false');await expect(page.locator('#events')).toContainText('"value":true');
});
test('tag and person searchable pickers retain pointer focus and Enter moves down',async({page})=>{
 await page.goto(host);const g=page.getByRole('grid',{name:'Contract catalog'});
 for(const [col,key,value,old] of [['tag','D','Draft','Live'],['person','K','Khalid Ali','Noura Ali']]){
 const a=cell(g,'a',col);await a.click();let combo=a.getByRole('combobox');await expect(page.getByRole('option',{name:old,exact:true})).toHaveAttribute('aria-selected','true');await combo.click();await expect(combo).toBeFocused();await page.keyboard.press('Escape');await expect(a).toContainText(old);
 await a.focus();await page.keyboard.press(key);combo=a.getByRole('combobox');await expect(combo).toHaveValue(key);await combo.fill(value);await expect(page.getByRole('option',{name:value,exact:true})).toBeVisible();await page.keyboard.press('Enter');await expect(a).toContainText(value);await expect(cell(g,'b',col)).toBeFocused();
 }
 await cell(g,'a','tag').click();await page.getByRole('option',{name:'Live',exact:true}).click();await expect(cell(g,'a','tag')).toContainText('Live');
});
test('saving delay saved mark and reduced-motion rendering',async({page})=>{
 await page.goto(host);const g=page.getByRole('grid',{name:'Contract catalog'});const p=cell(g,'a','price');
 await page.evaluate(()=>{const btn=Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Saving');btn.addEventListener('click',()=>{const start=performance.now();const observer=new MutationObserver(()=>{if(document.querySelector('[data-save-status="saving"]')){window.__savingDelay=performance.now()-start;observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});},{once:true});});
 await page.getByRole('button',{name:'Saving',exact:true}).click();await expect(p.getByRole('status',{name:'Saving',exact:true})).toBeVisible();expect(await page.evaluate(()=>window.__savingDelay)).toBeGreaterThanOrEqual(140);
 await page.screenshot({path:`${evidence}/saving-dot.png`,fullPage:true});
 await page.getByRole('button',{name:'Saved',exact:true}).click();await expect(p.getByRole('status',{name:'Saved',exact:true})).toBeVisible();await expect(p.locator('[data-save-status="saved"]')).toHaveAttribute('data-ts-play','');await expect(p.locator('svg path')).toBeVisible();
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Reset marks'}).click();await page.getByRole('button',{name:'Saved',exact:true}).click();await expect(p.getByRole('status',{name:'Saved',exact:true})).toBeVisible();
});
test('leading symbols and numeric prefixes yield letter initials in both table surfaces',async({page})=>{
 await page.goto(host);const g=page.getByRole('grid',{name:'Contract catalog'});
 await expect(cell(g,'a','name').locator('.ts-rt-tile')).toHaveText('RO');await expect(cell(g,'b','name').locator('.ts-rt-tile')).toHaveText('نا');await expect(cell(g,'c','name').locator('.ts-rt-tile')).toHaveText('RA');
 await expect(page.locator('.ts-data-table__tile')).toHaveText(['RO','نا','RA']);
});
test('drag selects deselects and ignores another table',async({page})=>{
 await page.setViewportSize({width:1600,height:1600});await page.goto(preview);const g=page.getByTestId('record-table-products-card').getByRole('grid');
 async function drag(from,to,steps=8){const a=await from.boundingBox(),b=await to.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps});await frames(page);const end=await to.boundingBox();await page.mouse.move(end.x+end.width/2,end.y+end.height/2);await frames(page);await page.mouse.up();}
 await drag(check(g,'p-01'),check(g,'p-04'));await expect(selected(g)).toHaveCount(4);
 await drag(check(g,'p-01'),check(g,'p-04'));await expect(selected(g)).toHaveCount(0);
 const other=page.getByRole('grid',{name:'Selected products',exact:true});
 await drag(check(g,'p-01'),check(other,'p-05'),1);await expect(selected(g)).toHaveCount(0);
});
test('held Shift click and sorted identity anchor select exact ranges',async({page})=>{
 await page.goto(preview);const g=page.getByTestId('record-table-products-card').getByRole('grid');
 await check(g,'p-01').click();await check(g,'p-03').click({modifiers:['Shift'],delay:200});await expect(selected(g)).toHaveCount(3);await expect(check(g,'p-03')).toHaveAttribute('aria-checked','true');
 await page.getByTestId('record-table-products-card').getByRole('button',{name:'Clear',exact:true}).click();
 await check(g,'p-03').click();await g.getByRole('button',{name:'Price',exact:true}).click();await g.getByRole('button',{name:'Price',exact:true}).click();
 await check(g,'p-01').click({modifiers:['Shift'],delay:200});await expect(selected(g)).toHaveCount(3);
 expect(await selected(g).evaluateAll(els=>els.map(el=>el.getAttribute('data-row-id')).sort())).toEqual(['p-01','p-02','p-03']);
});
test('Shift arrows reveal and focus virtualized rows downward and upward',async({page})=>{
 await page.goto(preview);const g=page.getByRole('grid',{name:'Full catalog',exact:true});
 await g.locator('[data-row-id="row-1"] td[data-grid-col="0"]').focus();
 for(let i=2;i<=45;i++){await page.keyboard.press('Shift+ArrowDown');await expect(g.locator(`[data-row-id="row-${i}"] td[data-grid-col="0"]`)).toBeFocused();}
 await expect(g.locator('[data-row-id="row-45"]')).toBeVisible();await expect(g.locator('[data-row-id="row-45"]')).toHaveAttribute('aria-selected','true');
 for(let i=44;i>=1;i--){await page.keyboard.press('Shift+ArrowUp');await expect(g.locator(`[data-row-id="row-${i}"] td[data-grid-col="0"]`)).toBeFocused();}
 await expect(g.locator('[data-row-id="row-1"]')).toBeVisible();expect(await g.locator('..').evaluate(el=>el.scrollTop)).toBeLessThan(80);
});
test('selection bar deletes only selected records and selection-only preview is read-only',async({page})=>{
 await page.goto(host);const g=page.getByRole('grid',{name:'Contract catalog'});await check(g,'a').click();await check(g,'b').click();const bar=page.locator('[data-slot="record-table-selection-bar"]');await expect(bar).toContainText('2 selected');await expect(bar.getByRole('button',{name:'Delete',exact:true})).toHaveAttribute('data-agent-confirm','Delete 2 records');await bar.getByRole('button',{name:'Delete',exact:true}).click();await expect(g.locator('tbody tr[data-row-id]')).toHaveCount(1);await expect(cell(g,'c','name')).toContainText('100ml Rose Attar');
 await page.goto(preview);const s=page.getByRole('grid',{name:'Selected products',exact:true});for(const col of ['price','stock','status','category']){const c=cell(s,'p-01',col);await c.click();await c.focus();await page.keyboard.press('F2');await expect(c.locator('input')).toHaveCount(0);}await page.getByTestId('record-table-selection-card').screenshot({path:`${evidence}/selection-bar.png`});
});
