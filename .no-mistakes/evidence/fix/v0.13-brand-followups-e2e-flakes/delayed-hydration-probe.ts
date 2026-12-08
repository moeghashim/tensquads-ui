import { expect, test } from '@playwright/test';

// Disposable evidence probe: the SSR surface must not be mistaken for an interactive grid.
test('delayed JavaScript hydration preserves the first RecordTable edit', async ({ page }, testInfo) => {
  let release!: () => void;
  const scriptsReady = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') await scriptsReady;
    await route.continue();
  });
  try {
    await page.goto('/components/RecordTable?locale=en&dir=ltr&theme=light', { waitUntil: 'commit' });
    const grid = page.getByTestId('record-table-products-card').getByRole('grid', { name: 'Products', exact: true });
    await expect(grid).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-hydrated', 'true');
    release();
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
    const cell = grid.locator('[data-row-id="p-01"] [data-col="price"]');
    await cell.click();
    const editor = grid.getByRole('textbox', { name: /Price for Royal Cambodian Oud/ });
    await expect(editor).toHaveValue('890');
    await editor.fill('915');
    await editor.press('Enter');
    await expect(cell).toContainText('SAR 915.00');
    await expect(grid.locator('[data-row-id="p-02"] [data-col="price"]')).toBeFocused();
    await page.getByTestId('record-table-products-card').screenshot({ path: '~/.no-mistakes/evidence/01M9B0FGZH7YW2HWFZX3B49WW2/first-edit-after-delayed-hydration.png' });
    await testInfo.attach('observable-outcome', { body: 'SSR grid was visible with hydration absent while JavaScript requests were held. After release and hydration, the first price edit committed 890 → 915 and focus advanced to the next row.', contentType: 'text/plain' });
  } finally { release(); }
});
