# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: .local-components.spec.ts >> index evidence responsive accessibility ar light
- Location: e2e/.local-components.spec.ts:7:2

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "لا توجد مكونات تطابق بحثك."
Received: "لا توجد مكوّنات تطابق البحث."
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    14 × locator resolved to <p role="status" class="idx-empty">لا توجد مكوّنات تطابق البحث.</p>
       - unexpected value "لا توجد مكوّنات تطابق البحث."

```

```yaml
- status: لا توجد مكوّنات تطابق البحث.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import AxeBuilder from '@axe-core/playwright';
  3  | import { openPreview } from './helpers/preview';
  4  | const evidence='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9';
  5  | // Oracles: task 004 responsive/a11y requirements and the published README catalog.
  6  | for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
  7  |  test(`index evidence responsive accessibility ${locale} ${theme}`,async({page})=>{
  8  |   const errors:string[]=[]; page.on('pageerror',e=>errors.push(e.message));
  9  |   for (const width of [1440,390]) {
  10 |    await page.setViewportSize({width,height:900});
  11 |    await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/components');
  12 |    await expect(page.locator('.component-card')).toHaveCount(36);
  13 |    await expect(page.locator('.component-card__stage[inert][aria-hidden="true"]')).toHaveCount(36);
  14 |    await expect(page.getByRole('tab')).toHaveCount(8);
  15 |    await expect(page.locator('main aside')).toHaveCount(0);
  16 |    await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(es=>es.every(e=>getComputedStyle(e).getPropertyValue('--specimen-scale').trim()))).toBe(true);
  17 |    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  18 |    const axe=await new AxeBuilder({page}).analyze();
  19 |    expect(axe.violations).toEqual([]);
  20 |    await page.screenshot({path:`${evidence}/components-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
  21 |    const tabs=page.getByRole('tab');
  22 |    await tabs.last().click(); await expect(page.locator('.component-card')).toHaveCount(6);
  23 |    await page.getByRole('searchbox').fill('zz-no-component-004');
> 24 |    await expect(page.getByRole('status')).toHaveText(locale==='ar'?/[\u0600-\u06ff]/:'No components match your search.');
     |                                           ^ Error: expect(locator).toHaveText(expected) failed
  25 |    await expect(page.locator('.component-card')).toHaveCount(0);
  26 |    await page.getByRole('searchbox').clear(); await expect(page.locator('.component-card')).toHaveCount(6);
  27 |    await tabs.first().click(); await expect(page.locator('.component-card')).toHaveCount(36);
  28 |   }
  29 |   expect(errors).toEqual([]);
  30 |  });
  31 | }
  32 | test('index evidence inventory links navigate to real docs',async({page})=>{
  33 |  await openPreview(page,{locale:'en',direction:'ltr',theme:'dark'},'/components');
  34 |  const links=await page.locator('.component-card').evaluateAll(es=>es.map(e=>({name:e.querySelector('strong')!.textContent!,href:(e as HTMLAnchorElement).href})));
  35 |  expect(new Set(links.map(x=>x.name)).size).toBe(36);
  36 |  for (const link of links){
  37 |   await page.goto(link.href);
  38 |   await expect(page.getByRole('heading',{level:1,name:link.name,exact:true})).toBeVisible();
  39 |   await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  40 |  }
  41 | });
  42 | 
```