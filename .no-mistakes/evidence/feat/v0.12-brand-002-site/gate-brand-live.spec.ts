import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openPreview, waitForAnimationsToSettle, expectNoHorizontalScroll } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M986H2Z8AZD0EN3Y7W7NVSC5';
for (const route of ['/', '/foundations/logo', '/foundations/mascots', '/foundations/mascots/motion', '/reference/mascot-states']) {
  test(`brand live visual matrix ${route}`, async ({ page }, testInfo) => {
    test.setTimeout(90000);
    const records = [];
    for (const locale of ['en', 'ar'] as const) for (const theme of ['light', 'dark'] as const) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openPreview(page, { locale, direction: locale === 'ar' ? 'rtl' : 'ltr', theme }, route);
      await expect(page.locator('h1').first()).toBeVisible();
      if (locale === 'ar') await expect(page.locator('h1').first()).toContainText(/[\u0600-\u06FF]{2,}/);
      const brand = page.locator('.site-brand');
      await expect(brand).toHaveAccessibleName(locale === 'en' ? 'Design system' : 'نظام التصميم');
      const logo = brand.locator(theme === 'light' ? 'img:first-child' : 'img.theme-mark-dark');
      await expect(logo).toBeVisible();
      await expect(brand.locator(theme === 'light' ? 'img.theme-mark-dark' : 'img:first-child')).toBeHidden();
      await expect.poll(() => logo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
      if (route === '/foundations/mascots') {
        for (const image of await page.locator('.foundation-mascot > img').all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
        }
        await expect(page.locator('.foundation-mascot h2')).toHaveCount(13);
      }
      await waitForAnimationsToSettle(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      const slug = (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')) + '-' + locale + '-' + theme;
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => window.scrollTo(0, 0));
        if (width === 390) await expectNoHorizontalScroll(page);
        const header = await page.locator('.site-header').boundingBox();
        expect(header?.height).toBe(64);
        const brandBox = await brand.boundingBox();
        expect(brandBox!.x).toBeGreaterThanOrEqual(0);
        expect(brandBox!.x + brandBox!.width).toBeLessThanOrEqual(width);
        await page.screenshot({ path: `${evidence}/${slug}-${width}.png`, fullPage: true, animations: 'disabled' });
      }
      records.push({ route, locale, theme, header: await logo.getAttribute('src'), mascots: route === '/foundations/mascots' ? await page.locator('.foundation-mascot h2').allTextContents() : undefined });
    }
    await testInfo.attach('rendered-matrix', { body: JSON.stringify(records, null, 2), contentType: 'application/json' });
  });
}
