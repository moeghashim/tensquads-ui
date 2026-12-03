import { expect, test } from '@playwright/test';
import { openPreview } from './helpers/preview';

test('preview serves a hydrated interactive Switch page', async ({ page }) => {
  await openPreview(page, { locale: 'en', direction: 'ltr', theme: 'light' }, '/components/Switch');
  const switches = page.getByRole('region', { name: 'Switch states' }).getByRole('switch');
  await expect(switches).toHaveCount(3);
  await expect(switches.nth(1)).toHaveAttribute('aria-checked', 'false');
  await switches.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(switches.nth(1)).toHaveAttribute('aria-checked', 'true');
  await page.screenshot({ path: `~/.no-mistakes/evidence/01M8XCJDJ99WFN4R6JGF6YN59K/${process.env.GATE_SCENARIO}.png`, fullPage: true });
});
