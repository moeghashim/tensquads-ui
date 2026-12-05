# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: local-full-width.spec.ts >> D50 live responsive and locale-theme evidence /dashboards/admin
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
  - heading "Platform admin dashboard" [level=1]
  - paragraph: Full-width demo of the platform admin workspace with company filters, BarChart trends, Bars and Squad images.
  - link "Store owner dashboard":
    - /url: /dashboards/home?locale=en&dir=ltr&theme=light
  - link "Dashboard template":
    - /url: /templates/dashboard?locale=en&dir=ltr&theme=light
  - link "Open Chat":
    - /url: /chat?locale=en&dir=ltr&theme=light
  - navigation "Platform admin":
    - strong: Platform admin
    - text: Workspace
    - heading "Workspace" [level=2]
    - button "Companies"
    - button "Squad images 2"
    - heading "Coming next" [level=2]
    - text: Usage and billing Platform health Admin users
    - strong: Moe Ghashim
    - text: Super admin
  - heading "Companies" [level=2]
  - paragraph: A view of companies, squads, and platform activity
  - text: Demo data 53 squads online now
  - article: Companies 9 +1 in the last 2 weeks
  - article: Active companies 6 2 on trial · 1 paused
  - article: Squads 66 53 online right now
  - article: Tasks done 7d 4,765 +9% vs last week
  - article: Monthly recurring $1,294 6 paying companies
  - article: All-time value $14,568 Avg $2,081 per paying company
  - heading "Companies created, last 8 weeks" [level=2]
  - paragraph: New company accounts
  - paragraph: "Companies created, last 8 weeks: W1: 4, W2: 5, W3: 4, W4: 7, W5: 6, W6: 8, W7: 9, W8: 11"
  - region "Companies created, last 8 weeks":
    - 'button "W1: 4"'
    - 'button "W2: 5"'
    - 'button "W3: 4"'
    - 'button "W4: 7"'
    - 'button "W5: 6"'
    - 'button "W6: 8"'
    - 'button "W7: 9"'
    - 'button "W8: 11"'
  - list:
    - listitem: Prior weeks
    - listitem: This week
  - heading "Companies by plan" [level=2]
  - paragraph: Current plan mix
  - list:
    - listitem:
      - text: Growth 4 companies · 27 squads
      - 'button "Growth: 4 companies · 27 squads"'
    - listitem:
      - text: Starter 3 companies · 17 squads
      - 'button "Starter: 3 companies · 17 squads"'
    - listitem:
      - text: Scale 2 companies · 22 squads
      - 'button "Scale: 2 companies · 22 squads"'
  - paragraph: Average of 7.3 squads per company
  - heading "All companies" [level=2]
  - paragraph: Company accounts across the platform
  - textbox "Search companies":
    - /placeholder: Search
  - button "All"
  - button "Active"
  - button "Trial"
  - button "Paused"
  - table "All companies":
    - caption: All companies
    - rowgroup:
      - row "Company and mission Owner Plan Subscription Started All-time value Squads Online":
        - columnheader "Company and mission"
        - columnheader "Owner"
        - columnheader "Plan"
        - columnheader "Subscription"
        - columnheader "Started"
        - columnheader "All-time value"
        - columnheader "Squads"
        - columnheader "Online"
    - rowgroup:
      - row "Northstar Goods Everyday outdoor essentials Amira Haddad amira@example.com Growth Active Oct 18, 2025 $3,420 8 7 / 8":
        - cell "Northstar Goods Everyday outdoor essentials":
          - strong: Northstar Goods
          - text: Everyday outdoor essentials
        - cell "Amira Haddad amira@example.com":
          - strong: Amira Haddad
          - text: amira@example.com
        - cell "Growth"
        - cell "Active"
        - cell "Oct 18, 2025"
        - cell "$3,420"
        - cell "8"
        - cell "7 / 8"
      - row "Cedar & Stone Thoughtful home objects Lina Rahman lina@example.com Starter Trial Nov 02, 2025 $1,860 7 6 / 7":
        - cell "Cedar & Stone Thoughtful home objects":
          - strong: Cedar & Stone
          - text: Thoughtful home objects
        - cell "Lina Rahman lina@example.com":
          - strong: Lina Rahman
          - text: lina@example.com
        - cell "Starter"
        - cell "Trial"
        - cell "Nov 02, 2025"
        - cell "$1,860"
        - cell "7"
        - cell "6 / 7"
      - row "Golden Hour Small batch skincare Nadia Saleh nadia@example.com Scale Active Aug 11, 2025 $4,105 12 11 / 12":
        - cell "Golden Hour Small batch skincare":
          - strong: Golden Hour
          - text: Small batch skincare
        - cell "Nadia Saleh nadia@example.com":
          - strong: Nadia Saleh
          - text: nadia@example.com
        - cell "Scale"
        - cell "Active"
        - cell "Aug 11, 2025"
        - cell "$4,105"
        - cell "12"
        - cell "11 / 12"
      - row "Field Notes Co. Paper goods for curious minds Sami Nasser sami@example.com Growth Paused Jun 21, 2025 $2,018 9 2 / 9":
        - cell "Field Notes Co. Paper goods for curious minds":
          - strong: Field Notes Co.
          - text: Paper goods for curious minds
        - cell "Sami Nasser sami@example.com":
          - strong: Sami Nasser
          - text: sami@example.com
        - cell "Growth"
        - cell "Paused"
        - cell "Jun 21, 2025"
        - cell "$2,018"
        - cell "9"
        - cell "2 / 9"
      - row "Morrow Supply Low waste kitchen tools Dalia Faris dalia@example.com Growth Active Oct 03, 2025 $1,208 7 6 / 7":
        - cell "Morrow Supply Low waste kitchen tools":
          - strong: Morrow Supply
          - text: Low waste kitchen tools
        - cell "Dalia Faris dalia@example.com":
          - strong: Dalia Faris
          - text: dalia@example.com
        - cell "Growth"
        - cell "Active"
        - cell "Oct 03, 2025"
        - cell "$1,208"
        - cell "7"
        - cell "6 / 7"
      - row "Bluebird Press Independent books and journals Rami Khalil rami@example.com Starter Active Sep 16, 2025 $964 4 4 / 4":
        - cell "Bluebird Press Independent books and journals":
          - strong: Bluebird Press
          - text: Independent books and journals
        - cell "Rami Khalil rami@example.com":
          - strong: Rami Khalil
          - text: rami@example.com
        - cell "Starter"
        - cell "Active"
        - cell "Sep 16, 2025"
        - cell "$964"
        - cell "4"
        - cell "4 / 4"
      - row "Good Form Studio Daily movement essentials Hana Nabil hana@example.com Scale Trial Nov 05, 2025 $612 10 9 / 10":
        - cell "Good Form Studio Daily movement essentials":
          - strong: Good Form Studio
          - text: Daily movement essentials
        - cell "Hana Nabil hana@example.com":
          - strong: Hana Nabil
          - text: hana@example.com
        - cell "Scale"
        - cell "Trial"
        - cell "Nov 05, 2025"
        - cell "$612"
        - cell "10"
        - cell "9 / 10"
      - row "Wildfern Pantry Seasonal pantry staples Yara Mansour yara@example.com Starter Active Jul 08, 2025 $271 6 5 / 6":
        - cell "Wildfern Pantry Seasonal pantry staples":
          - strong: Wildfern Pantry
          - text: Seasonal pantry staples
        - cell "Yara Mansour yara@example.com":
          - strong: Yara Mansour
          - text: yara@example.com
        - cell "Starter"
        - cell "Active"
        - cell "Jul 08, 2025"
        - cell "$271"
        - cell "6"
        - cell "5 / 6"
      - row "Orbit Cycle Repairable city bicycles Karim Odeh karim@example.com Growth Active May 12, 2025 $110 3 3 / 3":
        - cell "Orbit Cycle Repairable city bicycles":
          - strong: Orbit Cycle
          - text: Repairable city bicycles
        - cell "Karim Odeh karim@example.com":
          - strong: Karim Odeh
          - text: karim@example.com
        - cell "Growth"
        - cell "Active"
        - cell "May 12, 2025"
        - cell "$110"
        - cell "3"
        - cell "3 / 3"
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
      - /url: /dashboards/admin.md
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