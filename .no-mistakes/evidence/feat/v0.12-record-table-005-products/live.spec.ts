import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const evidence='~/.no-mistakes/evidence/01M98EZDVHH1X1Q1RN2P3KSVA6';
async function ready(page){await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);}
test('agent component exposes all states and delegates Run Pause and keyboard Retry to the host',async({page})=>{
 await page.goto('/components/RecordTable?locale=en&theme=light');await ready(page);
 const card=page.getByTestId('record-table-agent-card'); const grid=card.getByRole('grid');
 for(const state of ['done','running','queued','failed'])await expect(grid.locator(`[data-agent-state="${state}"]`)).toHaveCount(1);
 const done=grid.locator('[data-agent-state="done"] span');expect(await done.getAttribute('title')).toBe(await done.textContent());
 await expect(grid.locator('[data-slot="record-table-agent-coverage"]')).toHaveText('1 of 4');
 await card.scrollIntoViewIfNeeded();await page.screenshot({path:evidence+'/agent-column-states.png'});
 await grid.getByRole('button',{name:'Run Arabic description'}).click();await expect(page.getByTestId('record-table-last-event')).toHaveText('agent-run');
 await grid.getByRole('button',{name:'Pause Arabic description'}).click();await expect(page.getByTestId('record-table-last-event')).toHaveText('agent-pause');
 const failed=grid.locator('td:has([data-agent-state="failed"])');const failedId=await failed.evaluate(cell=>cell.closest('tr').getAttribute('data-row-id'));await failed.focus();await failed.press('Enter');
 await expect(page.getByTestId('record-table-last-event')).toHaveText(`retry:${failedId}`);await expect(grid.locator('[data-agent-state="failed"]')).toHaveCount(0);
});
test('Products completes a full scripted fill and Retry, and supports column visibility, add and empty search',async({page})=>{
 await page.goto('/templates/products?locale=en&theme=light&frame=true');await ready(page);
 const grid=page.getByRole('grid',{name:'Products'}); const coverage=grid.locator('[data-slot="record-table-agent-coverage"]');
 await expect(coverage).toHaveText('28 of 40');await expect(grid.locator('[data-agent-state="running"]')).toHaveCount(0);
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1000));
 await grid.getByRole('button',{name:'Run Arabic description'}).click();await page.clock.runFor(5100);
 await expect(grid.getByRole('button',{name:'Run Arabic description'})).toBeVisible();await expect(coverage).toHaveText('39 of 40');
 await page.getByRole('searchbox',{name:'Search products'}).fill('COF-0402');const failed=grid.locator('[data-row-id="p-07"]');await failed.getByRole('button',{name:/Retry/}).click();await page.clock.runFor(350);
 await expect(failed.locator('[data-agent-state="done"]')).toBeAttached();await page.getByRole('searchbox',{name:'Search products'}).fill('');await expect(coverage).toHaveText('40 of 40');
 await page.screenshot({path:evidence+'/products-fill-complete.png'});
 await page.getByRole('button',{name:'Columns',exact:true}).click();
 const stock=page.getByRole('switch',{name:'Stock',exact:true});await stock.click();await page.keyboard.press('Escape');await expect(grid.locator('th[data-th="stock"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Add product',exact:true}).click();
 const search=page.getByRole('searchbox',{name:/Search products/});await search.fill('NEW-0041');await expect(grid.locator('[data-row-id="p-41"]')).toHaveCount(1);
 await search.fill('nonexistent-catalog-record');await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(0);await page.getByRole('button',{name:'Clear filters',exact:true}).click();await expect(search).toHaveValue('');
});
test('Products and RecordTable render English Arabic light dark desktop phone with accessible layouts',async({page})=>{
 test.setTimeout(90000);
 for(const locale of ['en','ar'])for(const theme of ['light','dark'])for(const route of ['products','RecordTable']){
  const path=route==='products'?'/templates/products':'/components/RecordTable';
  await page.setViewportSize({width:1440,height:900});await page.goto(`${path}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}${route==='products'?'&frame=true':''}`);await ready(page);
  await expect(page.locator('html')).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');
  if(route==='products'){
   await expect(page.getByRole('heading',{level:1})).toHaveText(locale==='ar'?'المنتجات':'Products');
   await expect(page.locator('[data-slot="record-table-agent-coverage"]')).toHaveText(locale==='ar'?'٢٨ من ٤٠':'28 of 40');
   if(locale==='ar')await expect(page.locator('[data-row-id="p-01"] td[data-col="price"]')).toContainText('٨٩٠');
  }
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  for(const width of [1440,390]){await page.setViewportSize({width,height:900});await page.screenshot({path:`${evidence}/${route}-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}
 }
});
test('Products is discoverable in Data templates and publishes its preview and Markdown twin',async({page,request})=>{
 await page.goto('/templates?locale=en&theme=light&group=data');await ready(page);
 const link=page.locator('.tpl-card[href^="/templates/products"]');await expect(link).toBeVisible();await link.click();await ready(page);
 await expect(page.locator('.doc-head h1')).toHaveText('Products');await expect(page.frameLocator('.stage-frame').getByRole('heading',{level:1,name:'Products',exact:true})).toBeVisible();
 const response=await request.get('/templates/products.md');expect(response.ok()).toBe(true);expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');expect(await response.text()).toContain('# Products');
 await page.screenshot({path:evidence+'/products-template-page.png',fullPage:true});
});
