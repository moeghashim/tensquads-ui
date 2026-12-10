# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gate-live-extra.spec.ts >> ApprovalCard platform section and Inspector README fallback preserve actual documentation destinations
- Location: e2e/gate-live-extra.spec.ts:37:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.markdown-document a[href*="OwnerMessageView"]').first()
Expected: "/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark#platform-contract"
Received: "/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" locator('.markdown-document a[href*="OwnerMessageView"]').first() with timeout 5000ms
  - waiting for locator('.markdown-document a[href*="OwnerMessageView"]').first()
    14 × locator resolved to <a href="/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark">OwnerMessageView mapping rules</a>
       - unexpected value "/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark"

```

```yaml
- link "OwnerMessageView mapping rules":
  - /url: /components/OwnerMessageView?locale=ar&dir=rtl&theme=dark
```

# Test source

```ts
  1  | import { writeFile } from 'node:fs/promises';
  2  | import { expect, test } from '@playwright/test';
  3  | import { openPreview, expectNoHorizontalScroll } from './helpers/preview';
  4  | const evidence = '~/.no-mistakes/evidence/01M9FNEXFMXS2D6QXNGVG9D2JP';
  5  | const sections = ['What it shows', 'Files', 'Copy it', 'Data', 'Components used', 'Layout', 'Motion and reduced motion', 'Right to left', 'Accessibility'];
  6  | test('Arabic template instructions remain English LTR, complete and unique on mobile', async ({ page, request }) => {
  7  |   for (const name of ['app-shell', 'dashboard', 'list', 'list-detail', 'products', 'settings', 'chat', 'team-board', 'onboarding']) {
  8  |     await openPreview(page, { locale: 'ar', direction: 'rtl', theme: 'dark' }, `/templates/${name}`);
  9  |     const readme = page.locator('.template-readme');
  10 |     await expect(readme).toHaveAttribute('lang', 'en');
  11 |     await expect(readme).toHaveAttribute('dir', 'ltr');
  12 |     await expect(page.getByText('يتوفر دليل هذا القالب باللغة الإنجليزية.', { exact: true })).toBeVisible();
  13 |     for (const section of sections) await expect(readme.getByRole('heading', { level: 2, name: section, exact: true })).toHaveCount(1);
  14 |     const response = await request.get(`/templates/${name}.md?locale=ar`);
  15 |     expect(response.status()).toBe(200);
  16 |     const body = await response.text();
  17 |     for (const section of sections) expect(body.split(`\n## ${section}\n`)).toHaveLength(2);
  18 |     await expectNoHorizontalScroll(page);
  19 |     if (name === 'dashboard') {
  20 |       await page.locator('#copy-it').scrollIntoViewIfNeeded();
  21 |       await page.screenshot({ path: `${evidence}/arabic-dashboard-instructions-mobile.png` });
  22 |       await writeFile(`${evidence}/dashboard-ar.md`, body);
  23 |     }
  24 |   }
  25 | });
  26 | test('workflow and builder Markdown twins publish each README section once in both locales', async ({ request }) => {
  27 |   for (const route of ['/workflows', '/nodes']) for (const locale of ['en', 'ar']) {
  28 |     const response = await request.get(`${route}.md?locale=${locale}`);
  29 |     expect(response.status()).toBe(200);
  30 |     expect(response.headers()['content-type']).toContain('text/markdown');
  31 |     const body = await response.text();
  32 |     for (const section of sections) expect(body.split(`\n## ${section}\n`)).toHaveLength(2);
  33 |     expect(body).toContain(`/foundations/guide.md${locale === 'ar' ? '?locale=ar' : ''}#48-gallery-site-shell`);
  34 |     await writeFile(`${evidence}/${route.slice(1)}-${locale}.md`, body);
  35 |   }
  36 | });
  37 | test('ApprovalCard platform section and Inspector README fallback preserve actual documentation destinations', async ({ page }) => {
  38 |   await openPreview(page, { locale: 'ar', direction: 'rtl', theme: 'dark' }, '/components/ApprovalCard');
  39 |   const link = page.locator('.markdown-document a[href*="OwnerMessageView"]').first();
> 40 |   await expect(link).toHaveAttribute('href', '/components/OwnerMessageView?locale=ar&dir=rtl&theme=dark#platform-contract');
     |                      ^ Error: expect(locator).toHaveAttribute(expected) failed
  41 |   await link.click();
  42 |   await expect(page).toHaveURL(/OwnerMessageView.*#platform-contract$/);
  43 |   await expect(page.locator('#platform-contract')).toBeVisible();
  44 |   await page.screenshot({ path: `${evidence}/platform-contract-anchor-ar.png` });
  45 |   await openPreview(page, { locale: 'en', direction: 'ltr', theme: 'light' }, '/components/Inspector');
  46 |   await expect(page.locator('.markdown-document a[href*="workflow-builder/README.md#accessibility"]')).toHaveAttribute('href', 'https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/README.md#accessibility');
  47 | });
  48 | 
```