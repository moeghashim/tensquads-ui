# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test-phase-live.spec.ts >> keyboard stage controls copy actions and mobile docs drawer
- Location: e2e/test-phase-live.spec.ts:24:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.doc-actions').getByRole('button', { name: 'Copy prompt', exact: true })
Expected: ""
Received: serializes to the same string
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" locator('.doc-actions').getByRole('button', { name: 'Copy prompt', exact: true }) with timeout 5000ms
  - waiting for locator('.doc-actions').getByRole('button', { name: 'Copy prompt', exact: true })
    10 × locator resolved to <button type="button" data-slot="button" data-copy-button="" class="ts-button ts-motion-press ts-button--solid ts-button--sm ts-button--pill ts-copy-btn ts-motion-press">…</button>
       - unexpected value "null"

```

```yaml
- button "Copy prompt"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import AxeBuilder from '@axe-core/playwright';
  3  | import { openPreview, waitForAnimationsToSettle, expectSharedInlineEdges } from './helpers/preview';
  4  | const evidence = '~/.no-mistakes/evidence/01M93004S2CBPPXS0C4Q3M3QY2';
  5  | for (const route of ['/components', '/components/Timeline']) {
  6  |  test(`visual accessibility and responsive docs ${route}`, async ({page}) => {
  7  |   test.setTimeout(120000);
  8  |   for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
  9  |    const direction = locale === 'ar' ? 'rtl' : 'ltr';
  10 |    await page.setViewportSize({width:1440,height:900});
  11 |    await openPreview(page,{locale,direction,theme},route);
  12 |    await waitForAnimationsToSettle(page);
  13 |    await expectSharedInlineEdges(page,route,1440,direction,{start:0,end:1440});
  14 |    expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  15 |    await page.screenshot({path:`${evidence}/${route.split('/').filter(Boolean).join('-')}-${locale}-${theme}-1440.png`,animations:'disabled'});
  16 |    await page.setViewportSize({width:390,height:844});
  17 |    await expectSharedInlineEdges(page,route,390,direction,{start:0,end:390});
  18 |    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  19 |    await page.screenshot({path:`${evidence}/${route.split('/').filter(Boolean).join('-')}-${locale}-${theme}-390.png`,animations:'disabled'});
  20 |    expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  21 |   }
  22 |  });
  23 | }
  24 | test('keyboard stage controls copy actions and mobile docs drawer', async ({page,context})=>{
  25 |  await context.grantPermissions(['clipboard-read','clipboard-write']);
  26 |  await page.emulateMedia({reducedMotion:'reduce'});
  27 |  await page.setViewportSize({width:1440,height:900});
  28 |  await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/Checkbox');
  29 |  const actions = page.locator('.doc-actions');
  30 |  for (const label of ['Copy prompt','Copy code','Copy page']) {
  31 |   const button=actions.getByRole('button',{name:label,exact:true});
  32 |   await button.focus(); await button.press('Enter');
> 33 |   await expect(button).toHaveAttribute('data-copied','');
     |                        ^ Error: expect(locator).toHaveAttribute(expected) failed
  34 |   const text=await page.evaluate(()=>navigator.clipboard.readText());
  35 |   expect(text).toContain('Checkbox');
  36 |   if(label==='Copy page') expect(text).toContain('#');
  37 |  }
  38 |  const stage=page.locator('.stage-box');
  39 |  for(const [label,attribute,value] of [['العربية','dir','rtl'],['Dark','data-theme','dark'],['390px','data-stage-width','phone']] as const){
  40 |   const radio=stage.getByRole('radio',{name:label,exact:true});
  41 |   await radio.focus(); await radio.press('Space');
  42 |   await expect(radio).toBeChecked();
  43 |   await expect(stage.locator('.stage-canvas--component')).toHaveAttribute(attribute,value);
  44 |  }
  45 |  await stage.getByRole('radio',{name:'Code',exact:true}).focus();
  46 |  await page.keyboard.press('Space'); await expect(stage.locator('.code-card')).toBeVisible();
  47 |  await stage.getByRole('radio',{name:'OpenUI',exact:true}).focus();
  48 |  await page.keyboard.press('Space'); await expect(stage.locator('.code-card')).toBeVisible();
  49 |  await stage.getByRole('radio',{name:'Preview',exact:true}).focus();
  50 |  await page.keyboard.press('Space'); await expect(stage.locator('iframe')).toBeVisible();
  51 |  await page.setViewportSize({width:390,height:844});
  52 |  const menu=page.locator('.site-header').getByRole('button',{name:'Menu',exact:true});
  53 |  await menu.focus(); await menu.press('Enter');
  54 |  const dialog=page.getByRole('dialog'); await expect(dialog).toBeVisible();
  55 |  const filter=dialog.getByRole('searchbox',{name:'Filter components'}); await filter.fill('Timeline');
  56 |  await dialog.getByRole('link',{name:'Timeline',exact:true}).click();
  57 |  await expect(page.locator('main h1')).toHaveText('Timeline'); await expect(dialog).toHaveCount(0);
  58 |  await page.screenshot({path:`${evidence}/mobile-drawer-navigation-reduced-motion.png`,animations:'disabled'});
  59 | });
  60 | test('phone Palette drag portal and RunWaterfall detail focus remain in frame',async({page})=>{
  61 |  await page.setViewportSize({width:1440,height:900});
  62 |  for(const name of ['Palette','RunWaterfall']){
  63 |   await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},`/components/${name}`);
  64 |   const stage=page.locator('.stage-box'); await stage.getByRole('radio',{name:'390px'}).click();
  65 |   for(const expanded of [false,true]){
  66 |    if(expanded) await stage.getByRole('button',{name:'Expand'}).click();
  67 |    const frame=page.frameLocator('iframe.comp-stage-phone');
  68 |    await expect(frame.locator('html')).toHaveAttribute('data-hydrated','true');
  69 |    if(name==='Palette'){
  70 |     const item=frame.locator('.ts-palette__item').first(); await item.scrollIntoViewIfNeeded();
  71 |     const box=await item.boundingBox(); expect(box).not.toBeNull();
  72 |     await page.mouse.move(box!.x+20,box!.y+15); await page.mouse.down(); await page.mouse.move(box!.x+55,box!.y+40,{steps:8});
  73 |     await expect(frame.locator('.ts-palette__ghost')).toBeVisible();
  74 |     await expect(page.locator('.ts-palette__ghost')).toHaveCount(0);
  75 |     await page.screenshot({path:`${evidence}/palette-phone-${expanded?'expanded':'inline'}-drag.png`,animations:'disabled'});
  76 |     await page.mouse.up(); await expect(frame.locator('.ts-palette__ghost')).toHaveCount(0);
  77 |     await expect(frame.locator('.palette-preview')).toHaveAttribute('data-last-source','mouse');
  78 |    }else{
  79 |     const row=frame.getByRole('row').filter({hasText:'Plan research scope'}).first();
  80 |     await row.click();
  81 |     const detail=frame.locator('.ts-wf-detail-wrap, [data-slot="dialog-content"]').filter({hasText:'Plan research scope'}).first();
  82 |     await expect(detail).toBeVisible();
  83 |     const close=detail.getByRole('button',{name:/Close/}).first(); await close.focus(); await close.press('Escape');
  84 |     await expect(detail).toHaveCount(0); await expect(row).toBeFocused();
  85 |    }
  86 |    if(expanded) await page.getByRole('dialog',{name,exact:true}).getByRole('button',{name:'Close',exact:true}).click();
  87 |   }
  88 |  }
  89 | });
  90 | 
```