# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: local-full-width.spec.ts >> D50 live responsive and locale-theme evidence /dashboards/home
- Location: e2e/local-full-width.spec.ts:8:2

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.dashboard-window [data-slot="sidebar"]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.dashboard-window [data-slot="sidebar"]') with timeout 5000ms
  - waiting for locator('.dashboard-window [data-slot="sidebar"]')

```

```yaml
- link "Skip to content":
  - /url: "#main"
- banner:
  - link "Design system":
    - /url: /?locale=en&dir=ltr&theme=light
  - navigation "Primary navigation":
    - link "Foundations":
      - /url: /foundations?locale=en&dir=ltr&theme=light
    - link "Components":
      - /url: /components?locale=en&dir=ltr&theme=light
    - link "Templates":
      - /url: /templates?locale=en&dir=ltr&theme=light
    - link "Nodes":
      - /url: /nodes?locale=en&dir=ltr&theme=light
    - link "Chat":
      - /url: /chat?locale=en&dir=ltr&theme=light
    - link "Get started":
      - /url: /get-started?locale=en&dir=ltr&theme=light
  - button "Search ⌘K"
  - button "العربية"
  - radiogroup "Theme":
    - radio "Light" [checked]
    - radio "Dark"
    - radio "System"
- main:
  - heading "Store owner dashboard" [level=1]
  - paragraph: Full-width demo of the tensquads AppShell, StatTile grid, 14-day revenue BarChart and ApprovalCard queue.
  - link "Admin dashboard":
    - /url: /dashboards/admin?locale=en&dir=ltr&theme=light
  - link "Dashboard template":
    - /url: /templates/dashboard?locale=en&dir=ltr&theme=light
  - link "Open Chat":
    - /url: /chat?locale=en&dir=ltr&theme=light
  - navigation "Store navigation":
    - strong: Moe's store
    - text: Workspace
    - heading "Squad" [level=2]
    - img "Petra, Running skill"
    - strong: Petra
    - text: Runs 5 squads · Demo store
    - img "Pisa, Running skill"
    - strong: Pisa
    - text: Orders Online
    - img "Kyoto, Idle"
    - strong: Kyoto
    - text: Marketing Online
    - img "Rio, Running skill"
    - strong: Rio
    - text: Inventory Online
    - img "Zurich, Idle"
    - strong: Zurich
    - text: Support Idle
    - img "Giza, Running skill"
    - strong: Giza
    - text: Analytics Online
    - strong: Moe Ghashim
    - text: Store owner
  - heading "Good morning, Moe" [level=2]
  - paragraph: Here is your store overview for today
  - text: Mission Make skincare feel simple Demo data 4 of 5 squads online
  - article:
    - text: Revenue $24,680
    - img "Revenue"
    - text: +12% vs last week
  - article:
    - text: Orders 1,284
    - img "Orders"
    - text: +8% vs last week
  - article:
    - text: Average order $19.22
    - img "Average order"
    - text: +4% vs last week
  - article:
    - text: Profit margin 32.8%
    - img "Profit margin"
    - text: "-1 pt vs last week"
  - article:
    - text: Tasks done by squads 186
    - img "Tasks done by squads"
    - text: Across your squads
  - article:
    - text: Hours saved 42.5 h
    - img "Hours saved"
    - text: Estimated this week
  - heading "Revenue, last 14 days" [level=2]
  - paragraph: Daily revenue
  - paragraph: "Revenue, last 14 days: 1: $700, 2: $738, 3: $776, 4: $814, 5: $852, 6: $890, 7: $928, 8: $850, 9: $884, 10: $918, 11: $952, 12: $986, 13: $1,020, 14: $1,054"
  - region "Revenue, last 14 days":
    - 'button "1: $700"'
    - 'button "2: $738"'
    - 'button "3: $776"'
    - 'button "4: $814"'
    - 'button "5: $852"'
    - 'button "6: $890"'
    - 'button "7: $928"'
    - 'button "8: $850"'
    - 'button "9: $884"'
    - 'button "10: $918"'
    - 'button "11: $952"'
    - 'button "12: $986"'
    - 'button "13: $1,020"'
    - 'button "14: $1,054"'
  - list:
    - listitem: Previous week
    - listitem: This week
  - heading "Needs your approval" [level=2]
  - text: "4"
  - heading "Refund" [level=2]
  - img "Petra, Waiting"
  - text: "Petra Task: task-1042"
  - paragraph: Refund order 1042 for a damaged item
  - paragraph:
    - text: Amount
    - strong: $12.50
    - text: Refund limit $42.00
  - button "Approve"
  - button "Decline"
  - heading "Send a reply" [level=2]
  - img "Rio, Waiting"
  - text: "Rio Task: task-1043"
  - paragraph: Send the customer a replacement update
  - button "Approve"
  - button "Decline"
  - heading "Discount" [level=2]
  - img "Kyoto, Waiting"
  - text: "Kyoto Task: task-1044"
  - paragraph: Offer a 15% discount on the next order
  - paragraph:
    - text: Amount
    - strong: $15.00
    - text: Discount limit $20.00
  - button "Approve"
  - button "Decline"
  - heading "Refund" [level=2]
  - text: "Task: task-1088"
  - paragraph: Refund order 1088 after duplicate payment
  - paragraph:
    - text: Amount
    - strong: $42.00
    - text: Refund limit $55.00
  - button "Approve"
  - button "Decline"
  - button "Ask Petra , 4 waiting"
- contentinfo:
  - text: tensquads · Design system
  - navigation "Project resources":
    - link "GitHub":
      - /url: https://github.com/moeghashim/tensquads-ui
    - link "Get started":
      - /url: /get-started?locale=en&dir=ltr&theme=light
    - link "llms.txt":
      - /url: /llms.txt
    - link "Credits":
      - /url: /?locale=en&dir=ltr&theme=light#credits
    - link "View as Markdown":
      - /url: /dashboards/home.md
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { writeFile } from 'node:fs/promises';
  3  | import { openPreview, expectAccessible, waitForAnimationsToSettle } from './helpers/preview';
  4  | const evidence = '~/.no-mistakes/evidence/01M92ZGJVCSTM3NZ62HRKGM93M';
  5  | // Oracle: PLAN.md D50 and task 005 specify viewport width, 24/16px gutters,
  6  | // readable 760px prose, no site sidebar, and a retained dashboard sidebar.
  7  | for (const route of ['/', '/dashboards/home', '/dashboards/admin', '/chat']) {
  8  |  test(`D50 live responsive and locale-theme evidence ${route}`, async ({page}) => {
  9  |   test.setTimeout(120000);
  10 |   const measurements = [];
  11 |   for (const locale of ['en', 'ar'] as const) for (const theme of ['light','dark'] as const) {
  12 |    await page.emulateMedia({reducedMotion:'reduce'});
  13 |    await openPreview(page, {locale, direction:locale==='ar'?'rtl':'ltr',theme}, route);
  14 |    await expect(page.locator('.sl-sidebar')).toHaveCount(0);
  15 |    await expect(page.getByRole('heading',{level:1})).toBeVisible();
  16 |    for (const width of [1440,1024,1023,390]) {
  17 |     await page.setViewportSize({width,height:900});
  18 |     await waitForAnimationsToSettle(page);
  19 |     const gutter = width>=1024?24:16;
  20 |     const main = await page.getByRole('main').boundingBox();
  21 |     expect(main?.x).toBe(0); expect(main?.width).toBe(width);
  22 |     const section = page.locator(route==='/'?'.wall-wrap':route==='/chat'?'.chat-hero':'.dashboard-window');
  23 |     const box = (await section.boundingBox())!;
  24 |     expect(Math.round(box.x)).toBe(gutter); expect(Math.round(box.width)).toBe(width-2*gutter);
  25 |     expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  26 |     if (route==='/') {
  27 |      expect((await page.locator('.home-hero__lead').boundingBox())!.width).toBeLessThanOrEqual(760);
  28 |      for (const selector of ['.home-browse','.stream-demo']) {
  29 |       const bounds=(await page.locator(selector).boundingBox())!;
  30 |       expect(Math.round(bounds.width)).toBe(width-2*gutter);
  31 |      }
  32 |     }
  33 |     if (route.startsWith('/dashboards')) {
  34 |      await expect(page.locator('.sl-demo-intro__actions a')).toHaveCount(3);
> 35 |      if (width===1440) await expect(page.locator('.dashboard-window nav.ts-sidebar')).toBeVisible();
     |                                                                                              ^ Error: expect(locator).toBeVisible() failed
  36 |     }
  37 |     measurements.push({route,locale,theme,width,gutter,section:{x:box.x,width:box.width}});
  38 |     if (width===1440 || width===390) {
  39 |      await expectAccessible(page);
  40 |      await page.evaluate(()=>window.scrollTo(0,0));
  41 |      await page.screenshot({path:`${evidence}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
  42 |     }
  43 |    }
  44 |   }
  45 |   await writeFile(`${evidence}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-measurements.json`,JSON.stringify(measurements,null,2));
  46 |  });
  47 | }
  48 | test('dashboard intro links work by keyboard and retain Arabic dark URL state',async({page})=>{
  49 |  const state={locale:'ar',direction:'rtl',theme:'dark'} as const;
  50 |  for(const route of ['/dashboards/home','/dashboards/admin']){
  51 |   for(const index of [0,1,2]){
  52 |    await openPreview(page,state,route);
  53 |    const link=page.locator('.sl-demo-intro__actions a').nth(index);
  54 |    const target=new URL((await link.getAttribute('href'))!,'http://localhost');
  55 |    await link.focus(); await page.keyboard.press('Enter');
  56 |    await expect(page).toHaveURL(url=>url.pathname===target.pathname && url.searchParams.get('locale')==='ar' && url.searchParams.get('dir')==='rtl' && url.searchParams.get('theme')==='dark');
  57 |    await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();
  58 |   }
  59 |  }
  60 | });
  61 | 
```