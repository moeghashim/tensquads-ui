import { writeFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { openPreview, waitForAnimationsToSettle } from './helpers/preview';
import './preview.spec';

const evidence = '~/.no-mistakes/evidence/01M8Y9MARBCKWB4JJ5C0MR0JG6';
const originalAnalyze = AxeBuilder.prototype.analyze;
const calls: unknown[] = [];
AxeBuilder.prototype.analyze = async function () {
  const page = (this as unknown as { page: import('@playwright/test').Page }).page;
  const state = await page.locator('html').evaluate(e => ({locale:e.lang, direction:e.dir, theme:e.getAttribute('data-theme')}));
  const lines = await page.locator('.stream-code__line').evaluateAll(es => es.map(e => ({current:e.getAttribute('data-current'), shown:e.getAttribute('data-shown'), hidden:e.getAttribute('aria-hidden'), text:e.textContent})));
  expect(lines).toHaveLength(7);
  expect(lines.every(e => e.current === 'true' && e.shown === 'true' && e.hidden === 'false')).toBe(true);
  const started = Date.now();
  const results = await originalAnalyze.call(this);
  const checked = results.passes.find(r => r.id === 'color-contrast');
  calls.push({state, lines, durationMs:Date.now()-started, violations:results.violations, incomplete:results.incomplete, checkedNodes:checked?.nodes});
  await page.locator('.stream-demo').screenshot({path:`${evidence}/${state.locale}-${state.theme}.png`, animations:'disabled'});
  await writeFile(`${evidence}/axe-live-results.json`, JSON.stringify(calls,null,2));
  return results;
};

test.afterEach(async ({}, info) => {
  if (info.title.startsWith('stream code syntax')) {
    expect(calls).toHaveLength(4);
    expect(calls.map((c:any)=>`${c.state.locale}/${c.state.theme}`)).toEqual(['en/light','en/dark','ar/light','ar/dark']);
  }
});

test('contrast batching detects low-contrast text on seventh Arabic dark line', async ({page}) => {
  await openPreview(page, {locale:'ar',direction:'rtl',theme:'dark'});
  await waitForAnimationsToSettle(page);
  const lines = page.locator('.stream-code__line');
  await lines.evaluateAll(es => es.forEach(e => e.setAttribute('data-current','true')));
  const target = lines.nth(6).locator('.stream-code__string').first();
  await target.evaluate(e => {
    const background = '#202020';
    (e as HTMLElement).style.color = '#303030';
    (e as HTMLElement).style.backgroundColor = background;
    e.setAttribute('data-contrast-probe','seventh-line');
  });
  const result = await originalAnalyze.call(new AxeBuilder({page}).include('.stream-code').withRules(['color-contrast']));
  const violation = result.violations.find(r => r.id === 'color-contrast');
  expect(violation?.nodes.some(n => n.html.includes('data-contrast-probe'))).toBe(true);
  await page.locator('.stream-demo').screenshot({path:`${evidence}/adversarial-ar-dark.png`,animations:'disabled'});
  await writeFile(`${evidence}/adversarial-axe.json`, JSON.stringify({oracle:'WCAG AA normal text needs 4.5:1; #303030 on #202020 is below 1.3:1',violations:result.violations},null,2));
});
