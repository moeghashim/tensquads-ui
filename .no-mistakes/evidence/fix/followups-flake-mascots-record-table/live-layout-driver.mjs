import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const evidence = '~/.no-mistakes/evidence/01M9JMDZRWNY09EBTBDNC9AJ9H';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const results = [];
const widths = [320, 383, 390, 480, 639, 640, 641, 768, 920, 1023, 1024, 1200, 1280, 1440, 1600];
async function open(route, locale, theme) {
  await page.goto(`http://127.0.0.1:5191${route}?locale=${locale}&dir=${locale === 'ar' ? 'rtl' : 'ltr'}&theme=${theme}${route.includes('/templates/') ? '&frame=true' : ''}`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
  await page.evaluate(() => document.fonts.ready);
}
async function capture(name, locator) {
  await locator.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${evidence}/${name}.png`, animations: 'disabled' });
}
try {
  for (const [route, selector, name] of [
    ['/reference/mascot-states', '.squadmate-state-grid', 'reference'],
    ['/foundations/mascots', '.squadmate-state-grid', 'disclosure'],
    ['/foundations/mascots/motion', '.mascot-motion__states', 'motion'],
  ]) {
    for (const [locale, theme] of [['en', 'light'], ['ar', 'dark']]) {
      await open(route, locale, theme);
      if (name === 'disclosure') {
        for (const summary of await page.locator('.foundation-mascot summary').all()) await summary.click();
      }
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const rows = await page.locator(selector).evaluateAll(grids => grids.map(grid => {
          const counts = new Map();
          for (const child of grid.children) {
            const top = Math.round(child.getBoundingClientRect().top);
            counts.set(top, (counts.get(top) ?? 0) + 1);
          }
          return [...counts.values()];
        }));
        expect(rows.length).toBe(name === 'motion' ? 1 : 13);
        for (const counts of rows) {
          expect(counts.reduce((a,b) => a+b, 0)).toBe(10);
          expect(counts.every(count => count > 1), `${name} ${locale} ${width}: ${counts}`).toBe(true);
        }
        results.push({ surface: name, locale, theme, width, rows });
        if ([390, 1024, 1440].includes(width)) await page.locator(selector).first().screenshot({ path: `${evidence}/${name}-${locale}-${width}.png`, animations: 'disabled' });
      }
    }
  }
  for (const [locale, theme] of [['en', 'light'], ['ar', 'dark']]) {
    for (const route of ['/components/RecordTable', '/templates/products']) {
      await open(route, locale, theme);
      const grid = route.includes('components')
        ? page.getByTestId('record-table-products-card').getByRole('grid')
        : page.getByRole('grid', { name: locale === 'ar' ? 'المنتجات' : 'Products', exact: true });
      for (const width of [1440, 641, 640, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const first = grid.locator('th.ts-rt-pin-first');
        const check = grid.locator('th.ts-rt-pin-check');
        const firstWidth = (await first.boundingBox()).width;
        const checkWidth = (await check.boundingBox()).width;
        expect(Math.round(checkWidth)).toBe(40);
        if (width <= 640) expect(firstWidth).toBeLessThanOrEqual(184.5);
        else expect(Math.round(firstWidth)).toBe(route.includes('components') ? 244 : 180);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
        results.push({ surface: route, locale, theme, width, firstWidth, checkWidth });
        if (width === 390) {
          const initial = await first.boundingBox();
          const scroller = grid.locator('..');
          await scroller.evaluate((el, rtl) => el.scrollLeft = rtl ? -300 : 300, locale === 'ar');
          await expect(grid).toHaveAttribute('data-scrolled-inline', '');
          const moved = await first.boundingBox();
          expect(Math.abs(initial.x - moved.x)).toBeLessThan(1);
          const name = grid.locator('tbody tr[data-row-id]').first().locator('[data-col="product"] .ts-rt-trunc');
          await expect(name).toHaveAttribute('title', await name.textContent());
          const firstCell = grid.locator('tbody tr[data-row-id]').first().locator('[data-col="product"]');
          await firstCell.focus();
          await firstCell.press(locale === 'ar' ? 'ArrowLeft' : 'ArrowRight');
          const active = grid.locator('tbody [data-active]');
          await expect(active).toBeFocused();
          expect(await active.getAttribute('data-col')).not.toBe('product');
          await capture(`table-${route.includes('components') ? 'component' : 'template'}-${locale}-390`, grid);
          results.push({ surface: route, locale, width, action: 'scroll 300px, sticky first column, long-name title, keyboard move into next column', pinnedX: [initial.x, moved.x], activeColumn: await active.getAttribute('data-col') });
        }
      }
      if (route.includes('components')) {
        await page.setViewportSize({ width: 390, height: 900 });
        const noSelect = page.getByTestId('record-table-agent-card').getByRole('grid');
        const width = (await noSelect.locator('th.ts-rt-pin-first').boundingBox()).width;
        expect(width).toBeLessThanOrEqual(184.5);
        await expect(noSelect.locator('th.ts-rt-pin-check')).toHaveCount(0);
        results.push({ surface: 'Agent descriptions without selection', locale, viewport: 390, firstWidth: width });
      }
    }
  }
} finally {
  await writeFile(`${evidence}/live-layout-results.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ completed: true, observations: results.length, evidence }));
