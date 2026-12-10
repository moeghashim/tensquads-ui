# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: templates.spec.ts >> list launcher navigates the top page
- Location: e2e/templates.spec.ts:421:2

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/templates\/chat\?/
Received string:  "http://127.0.0.1:5173/templates/list?locale=en&dir=ltr&theme=light"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    14 × locator resolved to <html lang="en" dir="ltr" data-theme="light" data-hydrated="true">…</html>
       - unexpected value "http://127.0.0.1:5173/templates/list?locale=en&dir=ltr&theme=light"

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
- complementary "Template catalog":
  - link "All templates 9":
    - /url: /templates?locale=en&dir=ltr&theme=light
  - navigation "Template groups":
    - button "Workspace 2"
    - button "Data 4" [expanded]
    - list:
      - listitem:
        - link "Dashboard":
          - /url: /templates/dashboard?locale=en&dir=ltr&theme=light
      - listitem:
        - link "List and table":
          - /url: /templates/list?locale=en&dir=ltr&theme=light
      - listitem:
        - link "List and detail":
          - /url: /templates/list-detail?locale=en&dir=ltr&theme=light
      - listitem:
        - link "Products":
          - /url: /templates/products?locale=en&dir=ltr&theme=light
    - button "Conversation 3"
- main "List and table":
  - navigation "Breadcrumb":
    - link "Templates":
      - /url: /templates?locale=en&dir=ltr&theme=light
    - link "Data":
      - /url: /templates?locale=en&dir=ltr&theme=light&group=data
    - text: List and table
  - region "Overview":
    - heading "List and table" [level=1]
    - text: 7 components
    - paragraph: Make a set of records searchable and show an empty state when needed.
    - button "Copy source"
    - status
    - button "Copy styles"
    - status
    - button "Copy page"
    - status
    - link "View on GitHub":
      - /url: https://github.com/moeghashim/tensquads-ui/tree/main/templates/list
  - region "Preview":
    - radiogroup "Preview":
      - radio "Preview" [checked]
      - radio "Code"
      - radio "Components used"
    - radiogroup "Preview language":
      - radio "English" [checked]
      - radio "العربية"
    - radiogroup "Preview theme":
      - radio "Light" [checked]
      - radio "Dark"
    - radiogroup "Preview width":
      - radio "Fit" [checked]
      - radio "390px"
    - button "Expand"
  - iframe
  - region "When to use":
    - heading "When to use" [level=2]
    - paragraph: What List and table is built for, and when another template fits better.
    - article:
      - heading "Use it when" [level=3]
      - list:
        - listitem: Displaying a searchable directory of accounts, stores, or items that do not need a side detail pane.
        - listitem: Providing clear empty-state recovery when combined filters return zero rows.
    - article:
      - heading "When not to use" [level=3]
      - list:
        - listitem: When users inspect and act on a selected row beside the table, use List and detail instead.
  - region "Components used":
    - heading "Components used" [level=2]
    - paragraph: Every piece of List.tsx comes from @tensquads/ui/react with no external UI libraries.
    - table:
      - rowgroup:
        - row "Component Role in template":
          - columnheader "Component"
          - columnheader "Role in template"
      - rowgroup:
        - row "Sidebar Workspace navigation frame via AppShell.":
          - cell "Sidebar":
            - link "Sidebar":
              - /url: /components/Sidebar?locale=en&dir=ltr&theme=light
          - cell "Workspace navigation frame via AppShell."
        - row "PageHeader Accounts heading and short subtitle.":
          - cell "PageHeader":
            - link "PageHeader":
              - /url: /components/PageHeader?locale=en&dir=ltr&theme=light
          - cell "Accounts heading and short subtitle."
        - row "Card Flush table card with search and filter controls in its header.":
          - cell "Card":
            - link "Card":
              - /url: /components/Card?locale=en&dir=ltr&theme=light
          - cell "Flush table card with search and filter controls in its header."
        - row "Input Search box to filter companies by name or domain.":
          - cell "Input":
            - link "Input":
              - /url: /components/Input?locale=en&dir=ltr&theme=light
          - cell "Search box to filter companies by name or domain."
        - row "Button Active-only toggle and Clear filters recovery action.":
          - cell "Button":
            - link "Button":
              - /url: /components/Button?locale=en&dir=ltr&theme=light
          - cell "Active-only toggle and Clear filters recovery action."
        - row "DataTable Tabular list with EntityCell and StatusCell.":
          - cell "DataTable":
            - link "DataTable":
              - /url: /components/DataTable?locale=en&dir=ltr&theme=light
          - cell "Tabular list with EntityCell and StatusCell."
        - row "EmptyState Distinct states for no records yet and no search matches.":
          - cell "EmptyState":
            - link "EmptyState":
              - /url: /components/EmptyState?locale=en&dir=ltr&theme=light
          - cell "Distinct states for no records yet and no search matches."
  - region "Code":
    - heading "Code" [level=2]
    - paragraph:
      - text: Copy
      - code: templates/list/
      - text: into your app. For a complete workspace page inside
      - code: AppShell
      - text: ", also copy"
      - code: templates/app-shell/
      - text: as a sibling folder. Import the CSS files after the library styles following the
      - link "consumer stylesheet setup":
        - /url: https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme
      - text: ":"
    - code: "@import \"../app-shell/app-shell.css\"; @import \"./list.css\";"
    - paragraph:
      - text: Omit
      - code: ../app-shell/app-shell.css
      - text: if you mount
      - code: List
      - text: inside your own shell.
    - button "List.tsx" [pressed]
    - button "list.css"
    - button "Copy"
    - status
    - code: "import { Button, Card, DataTable, EmptyState, EntityCell, Input, PageHeader, StatusCell } from \"@tensquads/ui/react\"; import type { Locale } from \"@tensquads/ui/schemas\"; type Account = { id: string; name: string; domain: string; plan: string; active: boolean; squads: number }; const defaults = { en: { title: \"Accounts\", subtitle: \"See companies, subscription plans and active squads.\", table: \"Companies\", search: \"Search companies\", activeOnly: \"Active only\", columns: { company: \"Company\", plan: \"Plan\", status: \"Status\", squads: \"Squads\" }, active: \"Active\", paused: \"Paused\", empty: \"No companies yet\", emptyDetail: \"Companies appear here when they join your workspace.\", noResults: \"No matching companies\", tryAgain: \"Change the search or clear the filters.\", clear: \"Clear filters\", accounts: [ { id: \"northstar\", name: \"Northstar Goods\", domain: \"northstar.example\", plan: \"Growth\", active: true, squads: 5, }, { id: \"forms\", name: \"Forma Studio\", domain: \"forma.example\", plan: \"Starter\", active: true, squads: 3 }, { id: \"coast\", name: \"Coast Supply\", domain: \"coast.example\", plan: \"Growth\", active: false, squads: 4 }, { id: \"common\", name: \"Common Store\", domain: \"common.example\", plan: \"Starter\", active: true, squads: 2 }, ], }, ar: { title: \"الحسابات\", subtitle: \"تابع الشركات وخطط الاشتراك والفرق النشطة.\", table: \"الشركات\", search: \"البحث عن شركة\", activeOnly: \"النشطة فقط\", columns: { company: \"الشركة\", plan: \"الخطة\", status: \"الحالة\", squads: \"الفرق\" }, active: \"نشط\", paused: \"متوقف\", empty: \"لا توجد شركات بعد\", emptyDetail: \"تظهر الشركات هنا عند انضمامها إلى مساحة عملك.\", noResults: \"لا توجد شركات مطابقة\", tryAgain: \"غيّر عبارة البحث أو امسح عوامل التصفية.\", clear: \"مسح عوامل التصفية\", accounts: [ { id: \"northstar\", name: \"متجر النجم\", domain: \"northstar.example\", plan: \"النمو\", active: true, squads: 5 }, { id: \"forms\", name: \"استوديو فورما\", domain: \"forma.example\", plan: \"البداية\", active: true, squads: 3 }, { id: \"coast\", name: \"إمدادات الساحل\", domain: \"coast.example\", plan: \"النمو\", active: false, squads: 4 }, { id: \"common\", name: \"المتجر العام\", domain: \"common.example\", plan: \"البداية\", active: true, squads: 2 }, ], }, }; type Filters = { query: string; activeOnly: boolean }; const emptyFilters: Filters = { query: \"\", activeOnly: false }; export type ListProps = { locale?: Locale; copy?: typeof defaults.en; accounts?: Account[]; filters?: Filters; onFiltersChange?: (filters: Filters) => void; }; export function List({ locale = \"en\", copy = defaults[locale], accounts = copy.accounts, filters = emptyFilters, onFiltersChange, }: ListProps) { const number = new Intl.NumberFormat(locale === \"ar\" ? \"ar-EG-u-nu-arab\" : \"en-US\"); const query = filters.query.trim().toLocaleLowerCase(locale); const matches = accounts.filter( ({ name, domain, active }) => (!filters.activeOnly || active) && [name, domain].some((text) => text.toLocaleLowerCase(locale).includes(query)), ); return ( <section className=\"template-list\"> <PageHeader title={copy.title} subtitle={copy.subtitle} /> <Card title={copy.table} count={number.format(matches.length)} flush={matches.length > 0} actions={ onFiltersChange && ( <div className=\"template-list__filters\"> <Input type=\"search\" aria-label={copy.search} placeholder={copy.search} value={filters.query} onValueChange={(query) => onFiltersChange({ ...filters, query })} /> <Button variant=\"soft\" size=\"sm\" aria-pressed={filters.activeOnly} onClick={() => onFiltersChange({ ...filters, activeOnly: !filters.activeOnly })} > {copy.activeOnly} </Button> </div> ) } > {matches.length > 0 ? ( <DataTable caption={copy.table} columns={[ { key: \"company\", label: copy.columns.company }, { key: \"plan\", label: copy.columns.plan }, { key: \"status\", label: copy.columns.status }, { key: \"squads\", label: copy.columns.squads, align: \"end\" }, ]} rows={matches.map(({ id, name, domain, plan, active, squads }) => ({ id, cells: { company: <EntityCell name={name} detail={domain} />, plan, status: ( <StatusCell label={active ? copy.active : copy.paused} tone={active ? \"success\" : \"default\"} /> ), squads: number.format(squads), }, }))} /> ) : accounts.length > 0 ? ( <EmptyState title={copy.noResults} description={copy.tryAgain} action={ onFiltersChange && ( <Button variant=\"soft\" onClick={() => onFiltersChange(emptyFilters)}> {copy.clear} </Button> ) } /> ) : ( <EmptyState title={copy.empty} description={copy.emptyDetail} /> )} </Card> </section> ); }"
  - region "Layout and responsive behavior":
    - heading "Layout and responsive behavior" [level=2]
    - paragraph:
      - text: "- Desktop ("
      - code: "> 47.5rem"
      - text: /
      - code: 760px
      - text: "): card header keeps the"
      - code: 12rem
      - text: search input and active-only filter button inline beside the table title. - Mobile (
      - code: <= 47.5rem
      - text: /
      - code: 760px
      - text: "): toolbar controls wrap and the search input expands to"
      - code: 100%
      - text: width;
      - code: DataTable
      - text: scrolls inside its own container with no page overflow.
  - region "Motion":
    - heading "Motion" [level=2]
    - paragraph:
      - text: The active-only toggle and Clear filters button use the press recipe (
      - code: "--ts-duration-press"
      - text: ", 100 ms). Under"
      - code: "prefers-reduced-motion: reduce"
      - text: ", press scaling is disabled while focus and hover states stay visible."
- complementary "On this page":
  - text: On this page
  - navigation "On this page":
    - link "Overview":
      - /url: "#overview"
    - link "When to use":
      - /url: "#when-to-use"
    - link "Components used":
      - /url: "#components-used"
    - link "Code":
      - /url: "#code"
    - link "Layout":
      - /url: "#layout"
    - link "Motion":
      - /url: "#motion"
  - heading "Ask your agent" [level=2]
  - paragraph: Paste the prompt into your coding agent to copy List.tsx and wire your live data.
  - button "Copy prompt"
  - status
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
      - /url: /templates/list.md
```

# Test source

```ts
  329 | 			}
  330 | 		}
  331 | 		for (const heading of htmlHeadings) {
  332 | 			expect(twinHeadings, `${name}.md missing heading h${heading.level} "${heading.text}"`).toContainEqual(heading);
  333 | 		}
  334 | 	});
  335 | }
  336 | 
  337 | test("template page provides breadcrumb, stage tabs, copy actions and On this page links", async ({
  338 | 	page,
  339 | 	context,
  340 | }) => {
  341 | 	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
  342 | 	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  343 | 	await page.setViewportSize({ width: 1440, height: 900 });
  344 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");
  345 | 
  346 | 	const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  347 | 	await expect(breadcrumb.getByRole("link", { name: "Templates", exact: true })).toBeVisible();
  348 | 	await expect(breadcrumb.getByRole("link", { name: "Conversation", exact: true })).toBeVisible();
  349 | 	await expect(breadcrumb.getByText("Team board")).toBeVisible();
  350 | 
  351 | 	const toc = page.getByRole("navigation", { name: "On this page" });
  352 | 	await expect(toc.getByRole("link", { name: "Overview" })).toBeVisible();
  353 | 	await expect(toc.getByRole("link", { name: "When to use" })).toBeVisible();
  354 | 	await expect(toc.getByRole("link", { name: "Components used" })).toBeVisible();
  355 | 	await expect(toc.getByRole("link", { name: "Code" })).toBeVisible();
  356 | 	await expect(toc.getByRole("link", { name: "Layout" })).toBeVisible();
  357 | 	await expect(toc.getByRole("link", { name: "Motion" })).toBeVisible();
  358 | 
  359 | 	const stageBar = page.locator(".stage-bar");
  360 | 	await stageBar.getByRole("radio", { name: "Code", exact: true }).click();
  361 | 	await expect(page.locator(".stage-box .code-card")).toBeVisible();
  362 | 	await expect(page.locator(".stage-box .code-file.is-active")).toHaveText("TeamBoard.tsx");
  363 | 
  364 | 	await stageBar.getByRole("radio", { name: "Components used", exact: true }).click();
  365 | 	await expect(page.locator(".stage-box .doc-comp-link")).toHaveText([...templateDocs["team-board"].components]);
  366 | 
  367 | 	await stageBar.getByRole("radio", { name: "Preview", exact: true }).click();
  368 | 	await expect(page.locator(".stage-frame")).toBeVisible();
  369 | 	await stageBar.getByRole("radio", { name: "390px" }).click();
  370 | 	await expect(page.locator(".stage-frame--phone")).toBeVisible();
  371 | 
  372 | 	await page.getByRole("button", { name: "Copy prompt", exact: true }).click();
  373 | 	await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("TeamBoard.tsx");
  374 | });
  375 | 
  376 | test("phone selector isolates template behavior", async ({ page }) => {
  377 | 	const phoneTemplates = filterRoutes(
  378 | 		["team-board", "list-detail", "app-shell"] as const,
  379 | 		(name) => `/templates/${name}`,
  380 | 	);
  381 | 	test.skip(phoneTemplates.length === 0, "No phone-selector template routes in E2E_ROUTES");
  382 | 	await page.setViewportSize({ width: 1440, height: 900 });
  383 | 	for (const name of phoneTemplates) {
  384 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/templates/${name}`);
  385 | 		await page.locator(".stage-bar").getByRole("radio", { name: "390px", exact: true }).click();
  386 | 		const preview = page.frameLocator(".stage-frame");
  387 | 		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
  388 | 		await expect(preview.locator("html")).toHaveAttribute("lang", "en");
  389 | 		await expect(preview.locator("html")).toHaveAttribute("dir", "ltr");
  390 | 		await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
  391 | 		expect(await preview.locator("html").evaluate(() => window.innerWidth)).toBe(390);
  392 | 		if (name === "team-board") {
  393 | 			await preview.getByRole("radio", { name: /Live work/ }).click();
  394 | 			await expect(preview.getByRole("treegrid")).toBeVisible();
  395 | 		} else if (name === "list-detail") {
  396 | 			const order = preview.getByRole("table", { name: "Orders" }).getByRole("row").filter({ hasText: "#1044" });
  397 | 			await expect(order).toHaveAttribute("aria-selected", "false");
  398 | 			await order.press("Enter");
  399 | 			await expect(preview.getByRole("dialog", { name: "#1044" })).toBeVisible();
  400 | 		} else {
  401 | 			await preview.locator(".template-shell__sidebar button").first().click();
  402 | 			await expect(preview.getByRole("dialog")).toBeVisible();
  403 | 		}
  404 | 		expect(page.viewportSize()?.width).toBe(1440);
  405 | 	}
  406 | });
  407 | 
  408 | test("template skip link retains focus across tabs", async ({ page }) => {
  409 | 	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
  410 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/app-shell");
  411 | 	for (const label of ["Preview", "Code", "Components used"]) {
  412 | 		await page.locator(".stage-tabs").getByRole("radio", { name: label, exact: true }).click();
  413 | 		await page.locator(".site-skip").focus();
  414 | 		await page.keyboard.press("Enter");
  415 | 		await expect(page.getByRole("main")).toHaveCount(1);
  416 | 		await expect(page.locator("#main")).toBeFocused();
  417 | 	}
  418 | });
  419 | 
  420 | for (const name of ["app-shell", "dashboard", "list", "settings"] as const) {
  421 | 	test(`${name} launcher navigates the top page`, async ({ page }) => {
  422 | 		const route = `/templates/${name}`;
  423 | 		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
  424 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
  425 | 		await expect(page.locator(".sl-scale-outer")).toHaveAttribute("data-stage-ready", "true");
  426 | 		const preview = page.frameLocator(".stage-frame");
  427 | 		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
  428 | 		await preview.getByRole("link", { name: "Ask Petra" }).click();
> 429 | 		await expect(page).toHaveURL(/\/templates\/chat\?/);
      |                      ^ Error: expect(page).toHaveURL(expected) failed
  430 | 		await expect(page.locator(".doc-head h1")).toHaveText("Chat");
  431 | 		await expect(page.frameLocator(".stage-frame").locator(".site-header")).toHaveCount(0);
  432 | 		await expect(page.frameLocator(".stage-frame").locator("iframe")).toHaveCount(0);
  433 | 	});
  434 | }
  435 | 
  436 | test("template theme control follows the system and stage override", async ({ page }) => {
  437 | 	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
  438 | 	await page.emulateMedia({ colorScheme: "light" });
  439 | 	await page.goto("/templates/dashboard");
  440 | 	const controls = page.locator(".stage-bar");
  441 | 	const preview = page.frameLocator(".stage-frame");
  442 | 	await expect(controls.getByRole("radio", { name: "Light", exact: true })).toBeChecked();
  443 | 	await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
  444 | 	await page.emulateMedia({ colorScheme: "dark" });
  445 | 	await expect(controls.getByRole("radio", { name: "Dark", exact: true })).toBeChecked();
  446 | 	await expect(preview.locator("html")).toHaveAttribute("data-theme", "dark");
  447 | 	await controls.getByRole("radio", { name: "Light", exact: true }).click();
  448 | 	await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
  449 | });
  450 | 
  451 | for (const [locale, direction] of [
  452 | 	["en", "rtl"],
  453 | 	["ar", "ltr"],
  454 | ] as const) {
  455 | 	test(`template preview frame keeps explicit dir=${direction} for locale=${locale}`, async ({ page }) => {
  456 | 		test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
  457 | 		await openPreview(page, { locale, direction, theme: "light" }, "/templates/dashboard");
  458 | 		const preview = page.frameLocator(".stage-frame");
  459 | 		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
  460 | 		await expect(preview.locator("html")).toHaveAttribute("lang", locale);
  461 | 		await expect(preview.locator("html")).toHaveAttribute("dir", direction);
  462 | 	});
  463 | }
  464 | 
  465 | test("templates are discoverable from the site navigation and the agent index", async ({ page, request }) => {
  466 | 	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
  467 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
  468 | 	await page.getByRole("navigation").getByRole("link", { name: "Templates", exact: true }).click();
  469 | 	const index = page.getByRole("main");
  470 | 	await expect(index.getByRole("heading", { name: "Templates" })).toBeVisible();
  471 | 	await expect(index.locator(".tpl-featured")).toBeVisible();
  472 | 	await expect(index.locator(".tpl-grid .tpl-card")).toHaveCount(8);
  473 | 	await index.getByRole("link", { name: /Dashboard/ }).click();
  474 | 	await expect(page.locator(".doc-head h1")).toHaveText("Dashboard");
  475 | 	await expect(
  476 | 		page.frameLocator(".stage-frame").getByRole("heading", { name: "Store overview", level: 1 }),
  477 | 	).toBeVisible();
  478 | 	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  479 | 	const llms = await (await request.get("/llms.txt")).text();
  480 | 	expect(llms).toContain("## Templates");
  481 | 	for (const [name] of templates) expect(llms).toContain(`/templates/${name}.md`);
  482 | 	const markdown = await (await request.get("/templates.md?locale=ar")).text();
  483 | 	expect(markdown).toContain("# القوالب");
  484 | 	expect(markdown).toContain("/templates/dashboard.md?locale=ar");
  485 | 	const unknown = await request.get("/templates/missing");
  486 | 	expect(unknown.status()).toBe(404);
  487 | });
  488 | 
  489 | test("list search and status filters can be cleared from the empty state", async ({ page }) => {
  490 | 	test.skip(!isRouteSelected("/templates/list"), "Route /templates/list not in E2E_ROUTES");
  491 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list");
  492 | 	const preview = page.frameLocator(".stage-frame");
  493 | 	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
  494 | 	const table = preview.getByRole("table", { name: "Companies" });
  495 | 	await expect(table.getByText("Coast Supply")).toBeVisible();
  496 | 	await preview.getByRole("button", { name: "Active only" }).click();
  497 | 	await expect(table.getByText("Coast Supply")).toHaveCount(0);
  498 | 	const search = preview.getByRole("searchbox", { name: "Search companies" });
  499 | 	await search.fill("no match");
  500 | 	await expect(preview.getByText("No matching companies")).toBeVisible();
  501 | 	await preview.getByRole("button", { name: "Clear filters" }).click();
  502 | 	await expect(search).toHaveValue("");
  503 | 	await expect(table.getByText("Coast Supply")).toBeVisible();
  504 | });
  505 | 
  506 | test("orders clear combined filters with one pointer click", async ({ page }) => {
  507 | 	test.skip(!isRouteSelected("/templates/list-detail"), "Route /templates/list-detail not in E2E_ROUTES");
  508 | 	await page.setViewportSize({ width: 1440, height: 900 });
  509 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list-detail");
  510 | 	const preview = page.frameLocator(".stage-frame");
  511 | 	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
  512 | 	const search = preview.getByRole("searchbox", { name: "Search orders" });
  513 | 	await search.fill("#1044");
  514 | 	await preview.getByRole("button", { name: "Status: All" }).click();
  515 | 	await preview.getByRole("menuitemradio", { name: "Processing", exact: true }).click();
  516 | 	await page.keyboard.press("Escape");
  517 | 	await expect(preview.getByText("No orders match", { exact: true })).toBeVisible();
  518 | 	await expect(preview.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
  519 | 	await preview.getByRole("button", { name: "Clear filters", exact: true }).click();
  520 | 	await expect(search).toHaveValue("");
  521 | 	await expect(preview.getByRole("button", { name: "Status: All" })).toBeVisible();
  522 | 	const orders = preview.getByRole("table", { name: "Orders" });
  523 | 	await expect(orders.getByRole("row").filter({ hasText: "#1044" })).toBeVisible();
  524 | 	await expect(preview.getByText("Showing 6 of 128", { exact: true })).toBeVisible();
  525 | 	await expect(preview.getByRole("button", { name: "Previous page" })).toBeDisabled();
  526 | 	await expect(preview.locator(".template-order__panel")).toHaveCount(0);
  527 | });
  528 | 
  529 | test("settings save the chosen approval mode and switch state", async ({ page }) => {
```