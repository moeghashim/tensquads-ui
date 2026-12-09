import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9CZFMGM7396ATWDJ19EAMCA';
// Independent oracles: task 010 and D54 specify equal card insets, thumbnail
// fallback, quiet defaults, editable cell states, and combined filtering.
test('1440px Products and RecordTable cards keep equal insets in both directions', async ({page}) => {
  const measurements = [];
  for (const locale of ['en','ar']) {
    for (const route of ['products','record-table']) {
      await page.setViewportSize({width:1440,height:900});
      await page.goto(route === 'products' ? `/templates/products?locale=${locale}&theme=light&frame=true` : `/components/RecordTable?locale=${locale}&theme=light`);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
      await page.evaluate(() => document.fonts.ready);
      const card = route === 'products' ? page.locator('.template-products__card') : page.getByTestId('record-table-products-card');
      const scroll = card.locator('.ts-rt-scroll').first();
      const c = await card.boundingBox(); const s = await scroll.boundingBox();
      expect(c).not.toBeNull(); expect(s).not.toBeNull();
      const start = s!.x-c!.x, end=c!.x+c!.width-s!.x-s!.width;
      expect(start).toBeGreaterThan(0); expect(Math.abs(start-end)).toBeLessThanOrEqual(1);
      const fit = await scroll.evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth}));
      if(route==='products') expect(fit.scroll).toBeLessThanOrEqual(fit.client+1);
      const firstThumb=card.locator('[data-slot="record-table-thumbnail"]').first();
      await expect(firstThumb).toBeVisible();
      expect(Array.from((await firstThumb.textContent())!.trim())).toHaveLength(1);
      measurements.push({route,locale,start,end,...fit});
      await page.screenshot({path:`${evidence}/${route}-${locale}-1440-live.png`,fullPage:true,animations:'disabled'});
    }
  }
  await writeFile(`${evidence}/card-insets.json`,JSON.stringify(measurements,null,2));
});
test('new cell-state example rejects invalid price, cancels, saves, changes status and retries agent', async({page})=>{
  await page.goto('/components/RecordTable?locale=en&theme=light');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const card=page.getByTestId('record-table-states-card');
  const grid=card.getByRole('grid',{name:'Cell states',exact:true});
  await expect(grid).toHaveAttribute('data-density','comfortable');
  await expect(grid.locator('tfoot')).toHaveCount(0);
  await expect(grid.locator('[data-active]')).toHaveCount(0);
  const price=grid.locator('[data-row-id="p-01"] [data-col="price"]');
  await price.hover();
  await card.screenshot({path:`${evidence}/cell-states-hover.png`,animations:'disabled'});
  await price.click();
  const input=price.getByRole('textbox');
  await input.fill('invalid-price'); await input.press('Enter');
  await expect(input).toHaveAttribute('aria-invalid','true');
  await card.screenshot({path:`${evidence}/cell-states-invalid-price.png`,animations:'disabled'});
  await input.press('Escape'); await expect(price).toContainText('890.00');
  await price.click(); await price.getByRole('textbox').fill('975');
  await price.getByRole('textbox').press('Enter');
  await expect(price).toContainText('975.00');
  await expect(price.locator('[data-save-status="saved"]')).toBeAttached();
  const status=grid.locator('[data-row-id="p-01"] [data-col="status"]');
  await status.click(); await page.getByRole('option',{name:'Draft',exact:true}).click();
  await expect(status).toContainText('Draft');
  await card.screenshot({path:`${evidence}/cell-states-saved.png`,animations:'disabled'});
  const agents=page.getByTestId('record-table-agent-card');
  const failed=agents.locator('[data-row-id="p-03"]');
  await expect(failed.locator('[data-agent-state="failed"]')).toBeAttached();
  await agents.screenshot({path:`${evidence}/agent-failed-retry.png`,animations:'disabled'});
  await failed.getByRole('button',{name:/Retry/}).click();
  await expect(failed.locator('[data-agent-state="running"]')).toBeAttached();
  await agents.screenshot({path:`${evidence}/agent-retried.png`,animations:'disabled'});
});
test('view and search intersect, empty result clears, and a new product uses fallback thumbnail',async({page})=>{
  await page.goto('/templates/products?locale=en&theme=light&frame=true');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const view=page.locator('button[data-view]'); const search=page.getByRole('searchbox',{name:'Search products'});
  await view.click(); await page.getByRole('menuitemradio',{name:/^Draft/}).click();
  await search.fill('OUD-0101');
  const grid=page.getByRole('grid',{name:'Products',exact:true});
  await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(0);
  await page.getByRole('button',{name:'Clear filters',exact:true}).click();
  await expect(view).toHaveAttribute('data-view','all'); await expect(search).toHaveValue('');
  await expect(grid.locator('[data-row-id="p-01"]')).toHaveCount(1);
  await page.locator('[data-slot="page-header-actions"]').getByRole('button',{name:'Add product'}).click();
  await search.fill('NEW-0041');
  const row=grid.locator('[data-row-id="p-41"]'); await expect(row).toBeVisible();
  await expect(row.locator('[data-slot="record-table-thumbnail"]')).toHaveText('N');
  await page.screenshot({path:`${evidence}/products-added-fallback.png`,fullPage:true,animations:'disabled'});
});
