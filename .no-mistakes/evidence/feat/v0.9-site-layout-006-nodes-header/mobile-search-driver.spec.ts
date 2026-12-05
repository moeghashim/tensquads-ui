import { expect, test } from '@playwright/test';
import { openPreview, waitForAnimationsToSettle } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M93AH8AE2HWR6FY7TGNYWGKE';
test('mobile Search opens the correct palette, restores focus, and navigates from the builder', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/nodes/support']) {
    await openPreview(page, { locale: 'en', direction: 'ltr', theme: 'light' }, route);
    const search = page.locator('.site-header .site-search-button');
    await search.click();
    const dialog = page.getByRole('dialog', { name: route === '/' ? 'Search' : 'Search workflow', exact: true });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await waitForAnimationsToSettle(page);
    await waitForAnimationsToSettle(page);
  await page.screenshot({ path: `${evidence}/mobile-${route === '/' ? 'site' : 'builder'}-search.png`, fullPage: true });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(search).toBeFocused();
  }
  const overflow = page.getByRole('button', { name: 'Workflow actions', exact: true });
  await overflow.click();
  await waitForAnimationsToSettle(page);
  await page.screenshot({ path: `${evidence}/mobile-workflow-actions.png`, fullPage: true });
  await page.getByRole('menuitemcheckbox', { name: 'Guide', exact: true }).click();
  await expect(page.locator('.builder-guide')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(overflow).toBeFocused();
  await overflow.click();
  await page.getByRole('menuitem', { name: /Tidy layout/ }).click();
  await expect(overflow).toBeFocused();
  await page.locator('.site-header .site-search-button').click();
  await page.getByRole('option', { name: 'Components', exact: true }).click();
  await expect(page).toHaveURL(/\/components\?/);
  await page.locator('.site-header .site-search-button').click();
  await expect(page.getByRole('dialog', { name: 'Search', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Search workflow', exact: true })).toHaveCount(0);
});
