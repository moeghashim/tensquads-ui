# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-components.spec.ts >> phase every catalog card navigates to its documented component
- Location: e2e/phase-components.spec.ts:33:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('heading', { level: 1 })
Expected: "ChatReply"
Error: strict mode violation: getByRole('heading', { level: 1 }) resolved to 2 elements:
    1) <h1>ChatReply</h1> aka getByRole('heading', { name: 'ChatReply' })
    2) <h1>Deployment status</h1> aka getByRole('heading', { name: 'Deployment status' })

Call log:
  - Expect "toHaveText" getByRole('heading', { level: 1 }) with timeout 5000ms
  - waiting for getByRole('heading', { level: 1 })
    3 × locator resolved to <h1>Components</h1>
      - unexpected value "Components"

```

# Page snapshot

```yaml
- generic [ref=f20e2]:
  - link "Skip to content" [ref=f20e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=f20e4]:
    - generic [ref=f20e5]:
      - link "Design system" [ref=f20e6] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=f20e7]:
        - link "Foundations" [ref=f20e8] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=f20e9] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=f20e10] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=f20e11] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=f20e12] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=f20e13] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
      - generic [ref=f20e14]:
        - button "Search ⌘K" [ref=f20e15] [cursor=pointer]:
          - generic [ref=f20e19]: Search
          - generic [ref=f20e20]: ⌘K
        - button "العربية" [ref=f20e21] [cursor=pointer]
        - radiogroup "Theme" [ref=f20e22]:
          - radio "Light" [checked] [ref=f20e23] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=f20e26] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=f20e29] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=f20e32]:
    - generic [ref=f20e33]:
      - link "All components" [ref=f20e34] [cursor=pointer]:
        - /url: /components?locale=en&dir=ltr&theme=light
      - paragraph [ref=f20e35]: Components
      - heading "ChatReply" [level=1] [ref=f20e36]
    - region "API reference" [ref=f20e37]:
      - generic [ref=f20e38]:
        - region "Description" [ref=f20e39]:
          - heading "Description" [level=2] [ref=f20e40]
          - paragraph [ref=f20e41]:
            - text: Import
            - code [ref=f20e42]: ChatReply
            - text: and
            - code [ref=f20e43]: ChatReplyProps
            - text: from
            - code [ref=f20e44]: "@tensquads/ui/react"
            - text: . Pass a streaming reply string and its active locale. ChatReply renders Markdown text and fenced
            - code [ref=f20e45]: openui
            - text: blocks in reading order. Each OpenUI block uses
            - code [ref=f20e46]: TensquadsRenderer
            - text: ; renderer props pass through except for the action and locking adaptations described below.
        - region "Props" [ref=f20e47]:
          - heading "Props" [level=2] [ref=f20e48]
          - generic [ref=f20e49]:
            - paragraph [ref=f20e50]:
              - text: Text supports paragraphs, headings, ordered and unordered lists, inline code, fenced code, strong text, and safe
              - code [ref=f20e51]: http
              - text: ","
              - code [ref=f20e52]: https
              - text: ", and"
              - code [ref=f20e53]: mailto
              - text: links. Raw HTML is rendered as text. Code blocks always use left-to-right direction. An unfinished OpenUI fence is sent to the renderer as a live stream and its fence markers stay hidden.
            - paragraph [ref=f20e54]:
              - text: Backslash escapes render punctuation as literal text in plain inline text and inside strong text. For example,
              - code [ref=f20e55]: A \*\*B\*\*
              - text: displays as
              - code [ref=f20e56]: A **B**
              - text: without making B bold. Escape Markdown punctuation when inserting user values into reply text.
            - paragraph [ref=f20e57]: ChatReply has no OpenUI definition because it renders the mixed Markdown and OpenUI reply protocol itself. It uses Agent-UI typography, spacing, color, and radius tokens and supports automatic text direction.
            - paragraph [ref=f20e58]:
              - code [ref=f20e59]: reply
              - text: is required. Update it with the full accumulated string as tokens arrive.
              - code [ref=f20e60]: locale
              - text: defaults to
              - code [ref=f20e61]: "\"en\""
              - text: ; use
              - code [ref=f20e62]: "\"ar\""
              - text: for Arabic. The locale selects the OpenUI library and does not translate reply text. For server prompt setup, see
              - link "OpenUI server" [ref=f20e63] [cursor=pointer]:
                - /url: ../../../../../README.md#openui-server
              - text: .
            - paragraph [ref=f20e64]:
              - text: Set
              - code [ref=f20e65]: plainText
              - text: to preserve whitespace and render Markdown, HTML, and OpenUI fences as literal text. This mode links HTTP and HTTPS URLs, preserves balanced parentheses in their paths, and leaves trailing sentence punctuation outside the link. It does not create OpenUI blocks or dispatch actions. The default is
              - code [ref=f20e66]: "false"
              - text: .
            - paragraph [ref=f20e67]:
              - code [ref=f20e68]: onAction(event, blockId)
              - text: returns the host acceptance result (
              - code [ref=f20e69]: "false"
              - text: vetoes; promises are supported). Return
              - code [ref=f20e70]: chat.act(event, blockId)
              - text: when using
              - code [ref=f20e71]: useChat
              - text: . It receives the upstream
              - code [ref=f20e72]: ActionEvent
              - text: and the stable block ID within this reply, including nested list blocks. Pass
              - code [ref=f20e73]: "locked={(blockId) => consumed.has(blockId)}"
              - text: after accepting an action to keep its form state visible while disabling that block. A boolean locks all blocks. A locked block shows a Sent note (Arabic أُرسلت) below its content, keeps its values in normal text, and uses the default cursor so it reads as a record rather than a broken field. See
              - link "Chat" [ref=f20e74] [cursor=pointer]:
                - /url: ../Chat/Chat.md
              - text: for wiring these callbacks to
              - code [ref=f20e75]: useChat
              - text: ", rendering action turns, transport, and retry usage."
            - paragraph [ref=f20e76]:
              - text: Use
              - link "Form" [ref=f20e77] [cursor=pointer]:
                - /url: ../Form/Form.md
              - text: inside an OpenUI block to submit its supported controls as the next action turn. Its contract lists the supported controls and submitted value types.
        - region "Usage" [ref=f20e78]:
          - heading "Usage" [level=2] [ref=f20e79]
          - generic [ref=f20e80]:
            - generic [ref=f20e81]:
              - generic [ref=f20e82]: tsx
              - generic [ref=f20e83]:
                - button "Copy" [ref=f20e84] [cursor=pointer]
                - status
            - code [ref=f20e86]: "import { ChatReply } from \"@tensquads/ui/react\"; <ChatReply reply={reply} locale=\"en\" onError={(errors) => console.error(errors)} />;"
    - region [ref=f20e87]:
      - heading "Live examples" [level=2] [ref=f20e88]
      - generic [ref=f20e89]:
        - region "Chat reply preview" [ref=f20e90]:
          - generic [ref=f20e91]:
            - generic [ref=f20e92]:
              - heading "Deployment status" [level=1] [ref=f20e93]
              - paragraph [ref=f20e94]:
                - text: The deployment is
                - strong [ref=f20e95]: ready
                - text: . See the
                - link "runbook" [ref=f20e96] [cursor=pointer]:
                  - /url: https://example.com/runbook
                - text: .
            - generic [ref=f20e97]: Ready
            - paragraph [ref=f20e102]: "The checks passed:"
            - button "Continue" [ref=f20e106] [cursor=pointer]
            - paragraph [ref=f20e108]:
              - text: Use
              - code [ref=f20e109]: npm run deploy
              - text: to continue.
        - generic [ref=f20e110]:
          - generic [ref=f20e111]:
            - generic [ref=f20e112]: Code
            - generic [ref=f20e113]:
              - button "Copy" [ref=f20e114] [cursor=pointer]
              - status
          - code [ref=f20e116]: "# Deployment status The deployment is **ready**. See the [runbook](https://example.com/runbook). ```openui root = Badge(\"Ready\", \"success\") ``` The checks passed: ```openui root = Button(\"Continue\", \"solid\", \"md\", false, false) ``` Use `npm run deploy` to continue."
    - region [ref=f20e117]:
      - heading "Action turn example" [level=2] [ref=f20e118]
      - generic [ref=f20e119]:
        - paragraph [ref=f20e120]: Local mock; no network request is sent.
        - paragraph [ref=f20e123]: The plan is ready for review.
        - button "Approve plan" [ref=f20e125] [cursor=pointer]
    - generic [ref=f20e126]:
      - heading "OpenUI fixture" [level=2] [ref=f20e127]
      - group [ref=f20e128]:
        - generic "Show fixture source" [ref=f20e129] [cursor=pointer]
    - navigation "Component pages" [ref=f20e130]:
      - 'link "Previous: Chat" [ref=f20e131] [cursor=pointer]':
        - /url: /components/Chat?locale=en&dir=ltr&theme=light
        - text: "← Previous: Chat"
      - 'link "Next: Sidebar" [ref=f20e132] [cursor=pointer]':
        - /url: /components/Sidebar?locale=en&dir=ltr&theme=light
        - text: "Next: Sidebar →"
  - contentinfo [ref=f20e133]:
    - generic [ref=f20e134]:
      - generic [ref=f20e135]: tensquads · Design system
      - navigation "Project resources" [ref=f20e136]:
        - link "GitHub" [ref=f20e137] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=f20e138] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=f20e139] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=f20e140] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=f20e141] [cursor=pointer]:
          - /url: /components/ChatReply.md
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { writeFile } from 'node:fs/promises';
  3  | import { openPreview, expectAccessible, expectNoHorizontalScroll } from './helpers/preview';
  4  | const evidence='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/current-validation';
  5  | // Existing published component inventory, independently fixed for task 004.
  6  | const names='Button Menu Tooltip Chip SegmentedControl Input Field DateRangePicker Switch Form Badge Dialog EmptyState StatTile BarChart Bars Distribution DataTable Card Chat ChatReply ChatLauncher ApprovalCard OwnerMessageView Squadmate PageHeader Sidebar ThemeToggle Toolbar CommandPalette Node Canvas Palette Inspector MiniMap WorkflowCard'.split(' ');
  7  | for(const locale of ['en','ar'] as const) for(const theme of ['light','dark'] as const) {
  8  |  test(`phase layout accessibility and specimen containment ${locale} ${theme}`,async({page})=>{
  9  |   const errors:string[]=[];page.on('pageerror', e=>errors.push(e.message));
  10 |   await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/components');
  11 |   await expect(page.locator('.component-card')).toHaveCount(36);
  12 |   for(const width of [1440,390]) {
  13 |    await page.setViewportSize({width,height:900});
  14 |    await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(els=>els.every(e=>Number.parseFloat(getComputedStyle(e).getPropertyValue('--specimen-scale'))>0))).toBe(true);
  15 |    const clipped=await page.locator('.component-card__specimen').evaluateAll(els=>els.flatMap(e=>{const r=e.getBoundingClientRect(),s=e.parentElement!.getBoundingClientRect();return r.left<s.left-1||r.right>s.right+1||r.top<s.top-1||r.bottom>s.bottom+1?[e.parentElement!.dataset.component]:[]}));
  16 |    expect(clipped).toEqual([]);
  17 |    await expect(page.locator('.idx-grid').first()).toBeVisible();
  18 |    expect(await page.locator('.idx-grid').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(width===390?1:3);
  19 |    await expectAccessible(page);
  20 |    await page.screenshot({path:`${evidence}/components-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
  21 |   }
  22 |   await expectNoHorizontalScroll(page);
  23 |   // Every wrapped mobile tab remains reachable and updates the panel.
  24 |   const tabs=page.getByRole('tablist').getByRole('tab');
  25 |   for(let i=1;i<8;i++) {await tabs.nth(i).click();await expect(tabs.nth(i)).toHaveAttribute('aria-selected','true');await expect(page.locator('.component-card')).toHaveCount([36,5,5,3,6,6,5,6][i]!);}
  26 |   await tabs.first().click();
  27 |   const card=page.locator('.component-card').filter({has:page.locator('strong',{hasText:/^Chip$/})});
  28 |   await card.click(); await expect(page).toHaveURL(new RegExp(`/components/Chip\\?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}$`));
  29 |   await expect(page.getByRole('heading',{level:1})).toHaveText('Chip');
  30 |   expect(errors).toEqual([]);
  31 |  });
  32 | }
  33 | test('phase every catalog card navigates to its documented component',async({page})=>{
  34 |  const transcript=[];
  35 |  for(const name of names){
  36 |   await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components');
  37 |   const cards=page.locator('.component-card');
  38 |   expect(await cards.locator('.idx-card__title-row strong').allTextContents()).toEqual(names);
  39 |   const card=cards.filter({has:page.locator('.idx-card__title-row strong',{hasText:new RegExp(`^${name}$`)})});
  40 |   await expect(card.locator('.component-card__specimen').locator(':scope > *').first()).toBeAttached();
  41 |   await card.click();await expect(page).toHaveURL(new RegExp(`/components/${name}\\?locale=en&dir=ltr&theme=light$`));
> 42 |   await expect(page.getByRole('heading',{level:1})).toHaveText(name);
     |                                                     ^ Error: expect(locator).toHaveText(expected) failed
  43 |   transcript.push({component:name,url:page.url(),heading:await page.getByRole('heading',{level:1}).innerText()});
  44 |  }
  45 |  await writeFile(`${evidence}/navigation.json`,JSON.stringify(transcript,null,2));
  46 | });
  47 | test('phase localized Markdown index retains group counts and component links',async({request})=>{
  48 |  for(const locale of ['en','ar']){
  49 |   const r=await request.get(`/components.md?locale=${locale}`);expect(r.ok()).toBe(true);expect(r.headers()['content-type']).toContain('text/markdown');
  50 |   const body=await r.text();await writeFile(`${evidence}/components-${locale}.md`,body);
  51 |   const headings=body.split('\n').filter(l=>l.startsWith('## '));expect(headings).toHaveLength(7);
  52 |   expect(headings[0]).toBe(locale==='en'?'## Actions (5)':'## الإجراءات (٥)');
  53 |   for(const name of names)expect(body).toContain(`/components/${name}.md`);
  54 |  }
  55 | });
  56 | 
```