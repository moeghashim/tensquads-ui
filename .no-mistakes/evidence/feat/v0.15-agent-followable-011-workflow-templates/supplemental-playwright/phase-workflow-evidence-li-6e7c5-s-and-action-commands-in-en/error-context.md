# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-workflow-evidence.spec.ts >> live edited control names and action commands in en
- Location: e2e/phase-workflow-evidence.spec.ts:6:2

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.builder-phone-flow [data-node-id="start"]')
    - locator resolved to <button type="button" data-state="done" aria-label="Start" data-slot="button" data-node-id="start" aria-pressed="false" class="ts-button ts-motion-press ts-button--ghost ts-button--md builder-phone-step">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <header class="ts-inspector__head">…</header> from <div id="builder-inspector" data-sheet-open="true" class="builder-inspector">…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <header class="ts-inspector__head">…</header> from <div id="builder-inspector" data-sheet-open="true" class="builder-inspector">…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    46 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <header class="ts-inspector__head">…</header> from <div id="builder-inspector" data-sheet-open="true" class="builder-inspector">…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - button "Menu" [ref=e7] [cursor=pointer]
        - link "Design system" [ref=e12] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light
      - generic [ref=e14]:
        - button "Search ⌘K" [ref=e15] [cursor=pointer]:
          - generic [ref=e17]:
            - generic [ref=e21]: Search
            - generic [ref=e22]: ⌘K
        - button "العربية" [ref=e23] [cursor=pointer]
        - radiogroup "Theme" [ref=e26]:
          - radio "Light" [checked] [ref=e27] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=e30] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=e33] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=e36]:
    - region "Support triage" [ref=e37]:
      - generic [ref=e38]:
        - navigation "Breadcrumb" [ref=e39]:
          - link "Nodes" [ref=e40] [cursor=pointer]:
            - /url: /workflows?locale=en&dir=ltr&theme=light
          - generic [aria-hidden] [ref=e41]: /
          - heading "Support triage" [level=1] [ref=e42]
        - generic [ref=e43]: Running
      - button "Workflow actions" [ref=e46]
    - generic [ref=e51]:
      - region "Workflow steps" [ref=e52]:
        - button "Start" [ref=e54] [cursor=pointer]:
          - strong [ref=e62]: Start
        - button "Classify request Logic · classify" [ref=e65] [cursor=pointer]:
          - generic [ref=e72]:
            - strong [ref=e73]: Classify request
            - generic [aria-hidden] [ref=e74]: Logic · classify
        - button "Refund agent Agent · Pisa" [ref=e77] [cursor=pointer]:
          - generic [ref=e80]:
            - generic [ref=e83]:
              - img "Pisa, Running skill"
            - generic [ref=e84]:
              - strong [ref=e85]: Refund agent
              - generic [aria-hidden] [ref=e86]: Agent · Pisa
        - button "Answer from FAQ Agent · Delphi" [ref=e89] [cursor=pointer]:
          - generic [ref=e92]:
            - generic [ref=e95]:
              - img "Delphi, Running skill"
            - generic [ref=e96]:
              - strong [ref=e97]: Answer from FAQ
              - generic [aria-hidden] [ref=e98]: Agent · Delphi
        - button "Ask a person Logic · user approval Needs you" [ref=e101] [cursor=pointer]:
          - generic [ref=e103]:
            - generic [ref=e108]:
              - strong [ref=e109]: Ask a person
              - generic [aria-hidden] [ref=e110]: Logic · user approval
            - generic [aria-hidden] [ref=e111]: Needs you
        - button "End (2)" [ref=e114] [cursor=pointer]:
          - strong [ref=e122]: End
        - button "End (3)" [ref=e125] [cursor=pointer]:
          - strong [ref=e133]: End
        - button "End (1)" [pressed] [ref=e136] [cursor=pointer]:
          - strong [ref=e144]: End (1)
      - generic [ref=e145]:
        - button "Add a step" [ref=e146] [cursor=pointer]
        - button "Inspector" [expanded] [ref=e149] [cursor=pointer]
      - complementary [ref=e153]:
        - generic [ref=e154]:
          - heading "How to build a workflow" [level=2] [ref=e155]
          - button "Hide guide" [ref=e156] [cursor=pointer]
        - list [ref=e161]:
          - listitem [ref=e162]:
            - generic [ref=e163]:
              - strong [ref=e164]: Select
              - generic [ref=e165]: Tap
            - paragraph [ref=e166]: Tap a step in the list to select it
          - listitem [ref=e167]:
            - generic [ref=e168]:
              - strong [ref=e169]: Open
              - generic [ref=e170]: Inspector
            - paragraph [ref=e171]: Open Inspector to edit settings, connections, or delete
          - listitem [ref=e172]:
            - generic [ref=e173]:
              - strong [ref=e174]: Jump
              - generic [ref=e175]: Search
            - paragraph [ref=e176]: Use Search to jump to any step in the workflow
          - listitem [ref=e177]:
            - generic [ref=e178]:
              - strong [ref=e179]: Add
              - generic [ref=e180]: A
            - paragraph [ref=e181]: Use Add a step or Search commands to add a step
      - region [ref=e182]:
        - generic [ref=e184]:
          - heading "End (1)" [level=2] [ref=e185]
          - paragraph [ref=e186]: End · selected
        - generic [ref=e187]:
          - generic [ref=e188]:
            - generic [ref=e189]: Title
            - textbox "Title" [active] [ref=e190]: End (1)
          - generic [ref=e191]:
            - generic [ref=e192]: Instructions
            - textbox "Instructions" [ref=e194]
        - generic [ref=e195]:
          - region "Connections" [ref=e196]:
            - heading "Connections" [level=3] [ref=e197]
          - generic [ref=e198]:
            - button "Duplicate step ⌘D" [ref=e199] [cursor=pointer]:
              - generic [ref=e201]:
                - text: Duplicate step
                - generic [ref=e202]: ⌘D
            - button "Delete step ⌫" [ref=e203] [cursor=pointer]:
              - generic [ref=e205]:
                - text: Delete step
                - generic [ref=e206]: ⌫
```

# Test source

```ts
  1  | import { readFile, writeFile } from 'node:fs/promises';
  2  | import { expect, test } from '@playwright/test';
  3  | import { openPreview, expectAccessible } from './helpers/preview';
  4  | const evidence = '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB';
  5  | for (const locale of ['en', 'ar'] as const) {
  6  |  test(`live edited control names and action commands in ${locale}`, async ({page}) => {
  7  |   const ar = locale === 'ar';
  8  |   await page.setViewportSize({width:390,height:844});
  9  |   await openPreview(page, {locale,direction: ar?'rtl':'ltr',theme:'light'}, '/nodes/support');
  10 |   const add = page.getByRole('button',{name:ar?'إضافة خطوة':'Add a step',exact:true});
  11 |   for(let i=0;i<2;i++) {
  12 |    await add.click();
  13 |    await page.locator('#builder-palette').getByRole('button',{name:ar?'خطوة النهاية':'End step',exact:true}).click();
  14 |   }
  15 |   await page.getByRole('button',{name:ar?'لوحة الخصائص':'Inspector',exact:true}).click();
  16 |   const reserved = ar?'النهاية (١)':'End (1)';
  17 |   await page.getByRole('textbox',{name:ar?'العنوان':'Title',exact:true}).fill(reserved);
  18 |   const names = ar?['النهاية (٢)','النهاية (٣)',reserved]:['End (2)','End (3)',reserved];
  19 |   for(const name of names) await expect(page.locator('.builder-phone-flow').getByRole('button',{name,exact:true})).toHaveCount(1);
  20 |   await expectAccessible(page);
  21 |   await page.screenshot({path:`${evidence}/collision-phone-${locale}.png`,fullPage:true,animations:'disabled'});
> 22 |   await page.locator('.builder-phone-flow [data-node-id="start"]').click();
     |                                                                    ^ Error: locator.click: Test timeout of 30000ms exceeded.
  23 |   await page.getByRole('combobox',{name:ar?'+ ربط بخطوة':'+ Connect to a step',exact:true}).click();
  24 |   for(const name of names) await expect(page.getByRole('option',{name,exact:true})).toHaveCount(1);
  25 |   await writeFile(`${evidence}/connection-targets-${locale}.txt`,await page.getByRole('listbox').ariaSnapshot());
  26 |   await page.keyboard.press('Escape');
  27 |   await add.click();
  28 |   await page.locator('#builder-palette').getByRole('button',{name:ar?'تحويل':'Transform',exact:true}).click();
  29 |   await page.locator('.builder-phone-flow [data-node-id="start"]').focus();
  30 |   await page.keyboard.press('Control+k');
  31 |   const dialog = page.getByRole('dialog',{name:ar?'البحث في مسار العمل':'Search workflow'});
  32 |   await expect(dialog).toBeVisible();
  33 |   for(const name of names) await expect(dialog.getByRole('option',{name:ar?`انتقل إلى ${name}`:`Go to ${name}`,exact:true})).toHaveCount(1);
  34 |   await expect(dialog.getByRole('option',{name:ar?'أضف تحويل':'Add Transform',exact:true})).toHaveCount(1);
  35 |   await expect(dialog.getByRole('option',{name:ar?'انتقل إلى تحويل':'Go to Transform',exact:true})).toHaveCount(1);
  36 |   await writeFile(`${evidence}/commands-${locale}.txt`,await dialog.ariaSnapshot());
  37 |   await page.screenshot({path:`${evidence}/commands-${locale}.png`,fullPage:true,animations:'disabled'});
  38 |   await page.keyboard.press('Escape');
  39 |   await page.setViewportSize({width:1440,height:900});
  40 |   const world=page.locator('[data-slot="workflow-canvas-world"]');
  41 |   for(const name of names.slice(0,2)) await expect(world.getByRole('option',{name,exact:true})).toHaveCount(1);
  42 |   await expect(world.locator('[data-node-id="step-2"]')).toHaveAccessibleName(new RegExp(reserved.replace(/[()]/g,'\\$&')));
  43 |   await expect(world.locator('[data-node-id="end"] .ts-node__title')).toHaveText(ar?'النهاية':'End');
  44 |   await writeFile(`${evidence}/desktop-names-${locale}.txt`,await world.ariaSnapshot());
  45 |   await expectAccessible(page);
  46 |   await page.screenshot({path:`${evidence}/collision-desktop-${locale}.png`,fullPage:true,animations:'disabled'});
  47 |  });
  48 | }
  49 | 
  50 | test('live agent index exposes complete template README contracts for every builder and locale',async({request})=>{
  51 |  const index=await request.get('/llms.txt');
  52 |  expect(index.ok()).toBe(true);
  53 |  const text=await index.text();
  54 |  const builderReadme=(await readFile('templates/workflow-builder/README.md','utf8')).trim();
  55 |  const workflowsReadme=(await readFile('templates/workflows/README.md','utf8')).trim();
  56 |  for(const locale of ['en','ar']) for(const route of ['/nodes','/nodes/support','/nodes/orders','/nodes/onboarding','/workflows']) {
  57 |   expect(text).toContain(`${route}.md`);
  58 |   const response=await request.get(`${route}.md?locale=${locale}`);
  59 |   expect(response.ok()).toBe(true);
  60 |   expect(response.headers()['content-type']).toContain('text/markdown');
  61 |   const body=await response.text();
  62 |   const readme=route==='/workflows'?workflowsReadme:builderReadme;
  63 |   for(const section of ['Copy it','Layout','Motion and reduced motion','Right to left','Accessibility']) {
  64 |    const content=readme.split(`## ${section}\n`)[1]?.split('\n## ')[0].trim();
  65 |    expect(content).toBeTruthy();
  66 |    expect(body).toContain(content);
  67 |   }
  68 |   for(const [,file] of readme.matchAll(/^- `([^`]+)` —/gm)) expect(body).toContain(`### ${file}`);
  69 |   await writeFile(`${evidence}/${route.slice(1).replaceAll('/','-')}.${locale}.md`,body);
  70 |  }
  71 | });
  72 | 
```