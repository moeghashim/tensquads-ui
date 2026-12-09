# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: onboarding-local-validation.spec.ts >> unsupported concept falls back to Cafe and default matcha charges SAR 25 in preview kiosk and receipt
- Location: e2e/onboarding-local-validation.spec.ts:44:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('button', { name: 'Gallery Walk · quiet study bar', exact: true })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('button', { name: 'Gallery Walk · quiet study bar', exact: true }) with timeout 5000ms
  - waiting for getByRole('button', { name: 'Gallery Walk · quiet study bar', exact: true })
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - generic [ref=f2e3]:
    - generic [ref=f2e4]: tensquads
    - button "Petra, Open squad panel" [ref=f2e13] [cursor=pointer]:
      - img "Petra, Running skill" [ref=f2e14]
      - generic [ref=f2e15]: Petra
    - generic [ref=f2e19]: Demo data
  - main "Getting to know your idea" [ref=f2e21]:
    - region "Getting to know your idea" [ref=f2e22]:
      - generic [ref=f2e23]:
        - heading "Getting to know your idea" [level=2] [ref=f2e24]
        - generic [ref=f2e25]: Petra · Lead
      - list [ref=f2e26]:
        - listitem "Idea, current" [ref=f2e27]:
          - img "Petra, Planning" [ref=f2e29]
          - generic [aria-hidden] [ref=f2e149]: Idea
        - listitem "Market, upcoming" [ref=f2e150]:
          - img "Machu, Idle" [ref=f2e152]
          - generic [aria-hidden] [ref=f2e154]: Market
        - listitem "Website, upcoming" [ref=f2e155]:
          - img "Angkor, Idle" [ref=f2e157]
          - generic [aria-hidden] [ref=f2e159]: Website
        - listitem "Menu, upcoming" [ref=f2e160]:
          - img "Alexandria, Idle" [ref=f2e162]
          - generic [aria-hidden] [ref=f2e164]: Menu
        - listitem "Launch, upcoming" [ref=f2e165]:
          - img "Rio, Idle" [ref=f2e167]
          - generic [aria-hidden] [ref=f2e169]: Launch
    - generic [ref=f2e170]:
      - heading "Getting to know your idea" [level=1] [ref=f2e171]
      - generic [ref=f2e172]:
        - log "Message Petra" [ref=f2e173]:
          - generic [ref=f2e174]:
            - img "Petra, Idle" [ref=f2e175]
            - generic [ref=f2e176]:
              - paragraph [ref=f2e177]: I'm Petra. Tell me what you want to open and I'll coordinate the squad to research your district, build your site, and set up your menu.
              - paragraph [ref=f2e178]: What kind of place are you opening?
              - generic [ref=f2e179]:
                - button "Late-night smash burgers" [ref=f2e180] [cursor=pointer]
                - button "Specialty coffee & matcha café" [active] [pressed] [ref=f2e183] [cursor=pointer]
                - button "Modern Mexican cantina" [ref=f2e186] [cursor=pointer]
          - generic [ref=f2e189]: Specialty coffee & matcha café
          - generic [ref=f2e191]:
            - img "Petra, Idle" [ref=f2e192]
            - generic [ref=f2e193]:
              - paragraph [ref=f2e194]: Great choice. Where will your café sit, and what is its daily rhythm?
              - generic [ref=f2e195]:
                - button "Cedar Quarter · open from 6 am" [ref=f2e196] [cursor=pointer]
                - button "Gallery Walk · quiet study bar" [ref=f2e199] [cursor=pointer]
                - button "Station Plaza · quick commuter counter" [ref=f2e202] [cursor=pointer]
        - generic [ref=f2e205]:
          - textbox "Message Petra" [ref=f2e206]:
            - /placeholder: Describe your idea in a sentence
          - button "Send" [ref=f2e207] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | import { writeFile } from 'node:fs/promises';
  3   | const evidence = '~/.no-mistakes/evidence/01M9D0X7H6KF2HM7AG9RM1JAVA';
  4   | async function shot(page: Page, name: string) { await page.screenshot({path: `${evidence}/${name}.png`, fullPage: true}); }
  5   | async function open(page: Page, locale = 'en', motion: 'reduce' | 'no-preference' = 'reduce') {
  6   |  await page.emulateMedia({reducedMotion: motion});
  7   |  await page.setViewportSize({width:1440,height:1000});
  8   |  await page.goto(`/templates/onboarding?locale=${locale}&theme=${locale === 'ar' ? 'dark':'light'}&frame=true`);
  9   |  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  10  | }
  11  | async function burger(page: Page) {
  12  |  await page.getByRole('button',{name:'Late-night smash burgers',exact:true}).click();
  13  |  await page.getByRole('button',{name:'Olaya District · open till 3 am',exact:true}).click();
  14  |  await page.getByRole('button',{name:'Mid-range (SAR 32–36)',exact:true}).click();
  15  |  await page.getByRole('button',{name:'Start market research',exact:true}).click();
  16  |  await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
  17  | }
  18  | test('research filters remove unavailable pins and sync map table scatter and prices', async ({page})=>{
  19  |  await open(page); await burger(page);
  20  |  const map=page.locator('[data-slot="competitor-map"]');
  21  |  const table=page.getByRole('table',{name:'District burger competitors'});
  22  |  const scatter=page.getByRole('region',{name:'Price vs rating',exact:true});
  23  |  await expect(scatter).toHaveAccessibleDescription('Your plan: SAR 34 at a 4.65 rating');
  24  |  await expect(scatter.getByRole('button',{name:/Griddle & Co., SAR 41, rating/})).toBeVisible();
  25  |  await page.getByRole('radio',{name:'Budget',exact:true}).click();
  26  |  await expect(map.getByRole('button')).toHaveCount(2);
  27  |  await expect(map.getByRole('button',{name:'3, Stack & Bun',exact:true})).toHaveAttribute('aria-pressed','true');
  28  |  await expect(table.getByRole('row',{name:/Stack & Bun/})).toHaveAttribute('aria-selected','true');
  29  |  await expect(scatter.getByRole('button')).toHaveCount(2);
  30  |  await expect(page.getByRole('list',{name:'Comparable classic burger price'}).getByRole('listitem')).toHaveCount(3);
  31  |  await expect(page.locator('.ob-price-legend')).toContainText('Competitors');
  32  |  await shot(page,'burgers-budget-filter');
  33  |  await page.getByRole('switch',{name:'Open now',exact:true}).click();
  34  |  await expect(map.getByRole('button')).toHaveCount(1);
  35  |  await expect(map.getByRole('button',{name:'3, Stack & Bun',exact:true})).toBeVisible();
  36  |  await page.getByRole('radio',{name:'Premium',exact:true}).click();
  37  |  await expect(map.getByRole('button')).toHaveCount(0);
  38  |  await expect(page.getByText('No competitors match the current filters.',{exact:true})).toBeVisible();
  39  |  await page.getByRole('button',{name:'Clear filters',exact:true}).click();
  40  |  await expect(map.getByRole('button')).toHaveCount(6);
  41  |  await expect(table.getByRole('row')).toHaveCount(7);
  42  |  await shot(page,'burgers-market-restored');
  43  | });
  44  | test('unsupported concept falls back to Cafe and default matcha charges SAR 25 in preview kiosk and receipt', async ({page})=>{
  45  |  await open(page);
  46  |  await page.getByRole('textbox',{name:'Message Petra'}).fill('Syrian restaurant');
  47  |  await page.getByRole('button',{name:'Send',exact:true}).click();
  48  |  await expect(page.getByText(/three complete sample menus/)).toBeVisible();
  49  |  await page.getByRole('button',{name:/^Café/}).click();
  50  |  await page.getByRole('button',{name:'Cedar Quarter · open from 6 am'}).click();
  51  |  await page.getByRole('button',{name:'Mid-range (SAR 20–24)'}).click();
  52  |  await shot(page,'cafe-interview');
  53  |  await page.getByRole('button',{name:'Start market research'}).click();
  54  |  await expect(page.getByRole('heading',{name:'Cedar Quarter café market research'})).toBeVisible();
  55  |  await page.getByRole('button',{name:'Build website with these insights'}).click();
  56  |  const matcha=page.locator('.ob-mini-dish').filter({hasText:'Ceremonial Matcha'});
  57  |  await expect(matcha).toContainText('SAR 25');
  58  |  await matcha.scrollIntoViewIfNeeded();
  59  |  await shot(page,'cafe-website-default-price');
  60  |  await page.getByRole('button',{name:'Try interactive menu',exact:true}).click();
  61  |  const card=page.locator('[data-item-id="matcha"]');
  62  |  await expect(card).toContainText('SAR 25');
  63  |  await card.scrollIntoViewIfNeeded();
  64  |  await shot(page,'cafe-kiosk-default-price');
  65  |  await page.getByRole('button',{name:'Customise Ceremonial Matcha',exact:true}).click();
  66  |  await expect(page.getByRole('dialog')).toBeVisible();
  67  |  await page.getByRole('button',{name:'Add to order · SAR 25',exact:true}).click();
  68  |  await page.getByRole('button',{name:'Place order',exact:true}).click();
  69  |  await expect(page.getByText('Order confirmed',{exact:true})).toBeVisible();
  70  |  await expect(page.locator('.ob-kiosk__order-row').filter({hasText:'Ceremonial Matcha'})).toContainText('SAR 50');
  71  |  await expect(page.locator('.ob-kiosk__receipt-card')).toContainText('SAR 75.90');
  72  |  await shot(page,'cafe-receipt');
  73  |  await page.getByRole('button',{name:'Start new order'}).click();
  74  |  await expect(page.getByRole('listitem',{name:'Menu, current'})).toHaveAttribute('aria-current','step');
  75  |  // The approved R7 boundary removes district and price options outside the fixed sample.
  76  |  await open(page);
  77  |  await page.getByRole('button',{name:'Specialty coffee & matcha café',exact:true}).click();
  78  |  const alternative=page.getByRole('button',{name:'Gallery Walk · quiet study bar',exact:true});
  79  |  await alternative.click();
  80  |  await page.getByRole('button',{name:'Reserve (SAR 28+)',exact:true}).click();
  81  |  await shot(page,'cafe-unsupported-options-selected');
  82  |  await page.getByRole('button',{name:'Start market research',exact:true}).click();
  83  |  await expect(page.getByRole('heading',{name:/Cedar Quarter café market research/})).toBeVisible();
  84  |  await shot(page,'cafe-unsupported-options-ignored');
  85  |  await writeFile(`${evidence}/fixed-sample-boundary.txt`, 'Live UI accepted Gallery Walk and Reserve (SAR 28+), then opened Cedar Quarter market research at Mid-range. The approved R7 decision requires unsupported district and pricing alternatives to be removed.');
  86  |  // Reopen to assert the approved contract after retaining evidence of the accepted choices.
  87  |  await open(page);
  88  |  await page.getByRole('button',{name:'Specialty coffee & matcha café',exact:true}).click();
> 89  |  await expect(page.getByRole('button',{name:'Gallery Walk · quiet study bar',exact:true})).toHaveCount(0);
      |                                                                                            ^ Error: expect(locator).toHaveCount(expected) failed
  90  | });
  91  | test('Arabic Cantina keeps RTL track visible and midnight hours open then checks out and resets',async({page})=>{
  92  |  await open(page,'ar');
  93  |  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  94  |  await page.getByRole('button',{name:'مطعم مكسيكي حديث',exact:true}).click();
  95  |  await page.getByRole('button',{name:'ممشى النخيل · بطاقات حلال ومسببات حساسية واضحة',exact:true}).click();
  96  |  await page.getByRole('button',{name:'متوسط (٤٤–٥٠ ر.س)',exact:true}).click();
  97  |  await page.getByRole('button',{name:'ابدأ دراسة السوق',exact:true}).click();
  98  |  await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
  99  |  const grid=page.locator('[data-slot="hours-grid"]');
  100 |  const owner=grid.locator('[data-highlighted="true"]');
  101 |  await expect(owner.locator('td[data-hour="23"]')).toHaveAttribute('data-state','highlighted');
  102 |  await expect(grid.getByRole('row').filter({hasText:'ميسا فيردي غريل'}).locator('td[data-hour="23"]')).toHaveAttribute('data-state','open');
  103 |  await shot(page,'cantina-ar-market');
  104 |  await page.getByRole('button',{name:'ابنِ الموقع بهذه النتائج',exact:true}).click();
  105 |  await expect(page.locator('[data-website-status="ready"]')).toBeVisible();
  106 |  await expect(page.locator('.ob-mini-dish').filter({hasText:'بيريا'})).toContainText('٤٦');
  107 |  await shot(page,'cantina-ar-website');
  108 |  await page.getByRole('button',{name:'جرّب القائمة التفاعلية',exact:true}).click();
  109 |  await expect(page.getByRole('button',{name:'حلال',exact:true})).toHaveAttribute('aria-pressed','true');
  110 |  await expect(page.locator('[data-item-id="birria_tacos"]')).toHaveAttribute('data-excluded','true');
  111 |  await expect(page.locator('[data-item-id="birria_tacos"]')).toContainText('٤٦');
  112 |  await page.setViewportSize({width:390,height:844});
  113 |  await page.getByRole('button',{name:'تأكيد الطلب',exact:true}).scrollIntoViewIfNeeded();
  114 |  await expect(page.locator('[data-slot="stage-track"]')).toBeInViewport({ratio:1});
  115 |  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  116 |  await shot(page,'cantina-ar-mobile-menu');
  117 |  await page.getByRole('button',{name:'تأكيد الطلب',exact:true}).click();
  118 |  await expect(page.getByText('تم تأكيد الطلب',{exact:true})).toBeVisible();
  119 |  await shot(page,'cantina-ar-receipt');
  120 |  await page.getByRole('button',{name:'طلب جديد',exact:true}).click();
  121 |  await expect(page.locator('.ob-shell')).toHaveAttribute('data-onboarding-stage','menu');
  122 | });
  123 | test('normal motion streams research and website locally without remote calls',async({page})=>{
  124 |  const external:string[]=[]; const errors:string[]=[];
  125 |  page.on('request',r=>{if(!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/)) external.push(r.url());});
  126 |  page.on('pageerror',e=>errors.push(e.message));
  127 |  await open(page,'en','no-preference');
  128 |  await page.getByRole('textbox',{name:'Message Petra'}).fill('tacos');
  129 |  await page.getByRole('button',{name:'Send',exact:true}).click();
  130 |  await page.getByRole('button',{name:'Palm Promenade · clear Halal & allergen labels',exact:true}).click();
  131 |  await page.getByRole('button',{name:'Mid-range (SAR 44–50)',exact:true}).click();
  132 |  await page.getByRole('button',{name:'Start market research'}).click();
  133 |  await expect(page.locator('[data-research-phase="live"]')).toBeVisible();
  134 |  await shot(page,'cantina-live-research');
  135 |  await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
  136 |  await page.getByRole('button',{name:'Build website with these insights'}).click();
  137 |  await expect(page.locator('[data-website-status="building"]')).toBeVisible();
  138 |  await expect(page.locator('[data-website-status="ready"]')).toBeVisible();
  139 |  await shot(page,'cantina-en-website');
  140 |  expect(external).toEqual([]); expect(errors).toEqual([]);
  141 |  await writeFile(`${evidence}/local-network.json`,JSON.stringify({externalRequests:external,browserErrors:errors,finalStage:await page.locator('.ob-shell').getAttribute('data-onboarding-stage')},null,2));
  142 | });
  143 | 
```