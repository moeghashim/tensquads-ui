import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9CR6HTA260NSBXPDDJ4Q2VF';
test('Calm live visual states, boolean toggles, search recovery, and default totals', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/components/RecordTable?locale=en&dir=ltr&theme=light');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
  const card = page.getByTestId('record-table-products-card');
  const grid = card.getByRole('grid');
  await expect(grid.locator('[data-active]')).toHaveCount(0);
  await expect(card.locator('search')).toHaveCount(1);
  await expect(grid.locator('[data-col="status"] [data-slot="badge"]').first()).toBeVisible();
  await expect(grid.locator('[data-col="category"] [data-slot="badge"]')).toHaveCount(0);
  await expect(grid.locator('[data-row-id="p-01"] [data-slot="record-table-thumbnail"]')).toHaveText('R');
  await expect(grid.locator('[data-row-id="p-01"] [data-col="price"]')).toHaveText('890.00');
  await expect(page.getByTestId('record-table-selection-card').locator('tfoot')).toHaveCount(0);
  await card.screenshot({ path: `${evidence}/comfortable.png`, animations: 'disabled' });
  const observations: any = {};
  async function record(name: string) {
    observations[name] = await grid.evaluate(el => ({
      density: el.getAttribute('data-density'),
      rowHeight: el.querySelector('tbody tr[data-row-id]')?.getBoundingClientRect().height,
      thumbnailWidth: el.querySelector('[data-slot="record-table-thumbnail"]')?.getBoundingClientRect().width,
      semiboldText: [...el.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) && getComputedStyle(e).fontWeight === '600').map(e => ({tag: e.tagName, className: e.className, text: e.textContent})),
      textWeights: [...new Set([...el.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())).map(e => getComputedStyle(e).fontWeight))],
    }));
  }
  await record('comfortable');
  await card.getByRole('button', { name: 'Columns', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Columns' });
  await panel.getByRole('button', { name: 'Compact', exact: true }).click();
  await expect(grid).toHaveAttribute('data-density', 'compact');
  await page.keyboard.press('Escape');
  await record('compact');
  await card.screenshot({ path: `${evidence}/compact.png`, animations: 'disabled' });
  const cell = grid.locator('[data-row-id="p-04"] [data-col="featured"]');
  await expect(cell.getByRole('checkbox')).toHaveAttribute('aria-checked','false');
  await cell.click();
  await expect(cell.getByRole('checkbox')).toHaveAttribute('aria-checked','true');
  await cell.focus();
  await page.keyboard.press('Enter');
  await expect(cell.getByRole('checkbox')).toHaveAttribute('aria-checked','false');
  await cell.screenshot({ path: `${evidence}/boolean-active.png`, animations: 'disabled' });
  const search = card.getByRole('searchbox', { name: 'Search products' });
  await search.fill('no-such-product-calm');
  await expect(card.getByText('No products match these filters')).toBeVisible();
  await expect(grid.getByRole('columnheader', { name: 'Product', exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(grid.locator('tbody tr[data-row-id]')).toHaveCount(10);
  await writeFile(`${evidence}/visual-observations.json`, JSON.stringify(observations, null, 2));
});
test('Products template Columns density controls the real grid and preserves editing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/templates/products?locale=en&theme=light&frame=true');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const grid = page.getByRole('grid', { name: 'Products', exact: true });
  await expect(grid).toHaveAttribute('data-density','comfortable');
  await expect(grid.locator('[data-active]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Columns' });
  await panel.getByRole('button', { name: 'Compact', exact: true }).click();
  await expect(grid).toHaveAttribute('data-density','compact');
  await expect(panel.getByRole('button', { name: 'Compact', exact: true })).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Escape');
  await page.screenshot({ path: `${evidence}/products-compact.png`, animations: 'disabled', fullPage: true });
  const price = grid.locator('[data-row-id="p-01"] [data-col="price"]');
  await price.click();
  await price.getByRole('textbox').fill('951');
  await price.getByRole('textbox').press('Enter');
  await expect(price).toContainText('951.00');
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await panel.getByRole('button', { name: 'Comfortable', exact: true }).click();
  await expect(grid).toHaveAttribute('data-density','comfortable');
});
