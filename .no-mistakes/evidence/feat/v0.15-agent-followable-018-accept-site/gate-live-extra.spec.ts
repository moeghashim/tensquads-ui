import { writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview, expectNoHorizontalScroll } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9FNEXFMXS2D6QXNGVG9D2JP';
const sections = ['What it shows', 'Files', 'Copy it', 'Data', 'Components used', 'Layout', 'Motion and reduced motion', 'Right to left', 'Accessibility'];
test('Arabic template instructions remain English LTR, complete and unique on mobile', async ({ page, request }) => {
  for (const name of ['app-shell', 'dashboard', 'list', 'list-detail', 'products', 'settings', 'chat', 'team-board', 'onboarding']) {
    await openPreview(page, { locale: 'ar', direction: 'rtl', theme: 'dark' }, `/templates/${name}`);
    const readme = page.locator('.template-readme');
    await expect(readme).toHaveAttribute('lang', 'en');
    await expect(readme).toHaveAttribute('dir', 'ltr');
    await expect(page.getByText('يتوفر دليل هذا القالب باللغة الإنجليزية.', { exact: true })).toBeVisible();
    for (const section of sections) await expect(readme.getByRole('heading', { level: 2, name: section, exact: true })).toHaveCount(1);
    const response = await request.get(`/templates/${name}.md?locale=ar`);
    expect(response.status()).toBe(200);
    const body = await response.text();
    for (const section of sections) expect(body.split(`\n## ${section}\n`)).toHaveLength(2);
    await expectNoHorizontalScroll(page);
    if (name === 'dashboard') {
      await page.locator('#copy-it').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${evidence}/arabic-dashboard-instructions-mobile.png` });
      await writeFile(`${evidence}/dashboard-ar.md`, body);
    }
  }
});
test('workflow and builder Markdown twins publish each README section once in both locales', async ({ request }) => {
  for (const route of ['/workflows', '/nodes']) for (const locale of ['en', 'ar']) {
    const response = await request.get(`${route}.md?locale=${locale}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/markdown');
    const body = await response.text();
    for (const section of sections) expect(body.split(`\n## ${section}\n`)).toHaveLength(2);
    if (route === '/workflows') expect(body).toContain(`/foundations/guide.md${locale === 'ar' ? '?locale=ar' : ''}#48-gallery-site-shell`);
    await writeFile(`${evidence}/${route.slice(1)}-${locale}.md`, body);
  }
});
test('ApprovalCard platform section and Inspector README fallback preserve actual documentation destinations', async ({ page }) => {
  await openPreview(page, { locale: 'ar', direction: 'rtl', theme: 'dark' }, '/components/ApprovalCard');
  const link = page.locator('.markdown-document').getByRole('link', { name: 'OwnerMessageView platform contract', exact: true });
  await expect(link).toHaveAttribute('href', '/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark#platform-contract');
  await link.click();
  await expect(page).toHaveURL(/OwnerMessageView.*#platform-contract$/);
  await expect(page.locator('#platform-contract')).toBeVisible();
  await page.screenshot({ path: `${evidence}/platform-contract-anchor-ar.png` });
  await openPreview(page, { locale: 'en', direction: 'ltr', theme: 'light' }, '/components/Inspector');
  await expect(page.locator('.markdown-document a[href*="workflow-builder/README.md#accessibility"]')).toHaveAttribute('href', 'https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/README.md#accessibility');
});
