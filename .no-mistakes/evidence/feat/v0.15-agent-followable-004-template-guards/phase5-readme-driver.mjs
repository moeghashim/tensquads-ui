import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, writeFile } from 'node:fs/promises';

const evidence = '~/.no-mistakes/evidence/01M9EJZN86ZZ8DBJ7875DTDBMQ';
const names = ['team-board', 'onboarding'];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const transcript = (await readFile(`${evidence}/phase5-readme-browser-transcript.txt`, 'utf8')).trim().split('\n');
const section = (text, name) => text.split(`## ${name}\n`)[1]?.split('\n## ')[0].trim();
const visibleText = text => text.replace(/^```[^\n]*\n|^```$/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('`', '').replace(/\s+/g, ' ').trim();
try {
  for (const name of names) {
    const readme = await readFile(`templates/${name}/README.md`, 'utf8');
    for (const locale of ['en', 'ar']) {
      const response = await page.request.get(`http://127.0.0.1:5196/templates/${name}.md${locale === 'ar' ? '?locale=ar' : ''}`);
      expect(response.ok()).toBe(true);
      const markdown = await response.text();
      await writeFile(`${evidence}/phase5-${name}-${locale}.md`, markdown);
      for (const heading of ['What it shows', 'Files', 'Copy it', 'Data', 'Components used', 'Layout', 'Motion and reduced motion', 'Right to left', 'Accessibility']) {
        const expected = section(readme, heading).replace(/\]\((?!https?:|#)([^)]+)\)/g, (_, target) => `](${new URL(target, `https://github.com/moeghashim/tensquads-ui/blob/main/templates/${name}/`).href})`);
        expect(markdown).toContain(expected);
      }
      transcript.push(`${name} ${locale}: served Markdown retains all nine README section bodies`);
      for (const theme of ['light', 'dark']) {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(`http://127.0.0.1:5196/templates/${name}?locale=${locale}&dir=${locale === 'ar' ? 'rtl' : 'ltr'}&theme=${theme}`);
        await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
        await expect(page.frameLocator('.stage-frame').locator('html')).toHaveAttribute('data-hydrated', 'true');
        await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        for (const [heading, id] of [['Copy it', 'code'], ['Layout', 'layout'], ['Motion and reduced motion', 'motion']]) {
          expect(visibleText(await page.locator(`#${id} .sl-prose .doc-sec__lead`).innerText())).toBe(visibleText(section(readme, heading)));
        }
        for (const frame of page.frames()) {
          await expect(frame.locator('[data-starting-style], [data-ending-style]')).toHaveCount(0);
          await frame.evaluate(async () => {
            const finite = document.getAnimations().filter(animation => animation.playState === 'running' && animation.playbackRate !== 0 && Number.isFinite(animation.effect?.getTiming().iterations));
            await Promise.allSettled(finite.map(animation => animation.finished));
          });
        }
        const axe = await new AxeBuilder({ page }).analyze();
        expect(axe.violations).toEqual([]);
        if (['dashboard', 'onboarding', 'products'].includes(name) && ((locale === 'en' && theme === 'light') || (locale === 'ar' && theme === 'dark'))) {
          await page.screenshot({ path: `${evidence}/phase5-${name}-${locale}-${theme}-1440.png`, fullPage: true, animations: 'disabled' });
          if (name === 'onboarding' && locale === 'en') {
            await page.locator('.stage-bar').getByRole('radio', { name: 'Code', exact: true }).click();
            const asset = page.locator('.stage-box .code-file').filter({ hasText: '.webp' }).first();
            await asset.click();
            await page.screenshot({ path: `${evidence}/phase5-onboarding-asset-inventory.png`, fullPage: true, animations: 'disabled' });
          }
        }
        await page.setViewportSize({ width: 390, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
        if (['dashboard', 'onboarding'].includes(name) && locale === 'ar' && theme === 'dark') {
          await page.screenshot({ path: `${evidence}/phase5-${name}-ar-dark-390.png`, fullPage: true, animations: 'disabled' });
        }
        transcript.push(`${name} ${locale} ${theme}: README copy/layout/motion match; axe clean; 390px document fits`);
        await writeFile(`${evidence}/phase5-readme-browser-transcript.txt`, transcript.join('\n') + '\n');
      }
    }
  }
} finally {
  await browser.close();
}
console.log(transcript.join('\n'));
