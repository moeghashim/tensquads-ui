# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: templates.spec.ts >> settings launcher navigates the top page
- Location: e2e/templates.spec.ts:421:2

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/templates\/chat\?/
Received string:  "http://127.0.0.1:5196/templates/settings?locale=en&dir=ltr&theme=light"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    14 × locator resolved to <html lang="en" dir="ltr" data-theme="light" data-hydrated="true">…</html>
       - unexpected value "http://127.0.0.1:5196/templates/settings?locale=en&dir=ltr&theme=light"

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
    - button "Workspace 2" [expanded]
    - list:
      - listitem:
        - link "App shell":
          - /url: /templates/app-shell?locale=en&dir=ltr&theme=light
      - listitem:
        - link "Settings":
          - /url: /templates/settings?locale=en&dir=ltr&theme=light
    - button "Data 4"
    - button "Conversation 3"
- main "Settings":
  - navigation "Breadcrumb":
    - link "Templates":
      - /url: /templates?locale=en&dir=ltr&theme=light
    - link "Workspace":
      - /url: /templates?locale=en&dir=ltr&theme=light&group=workspace
    - text: Settings
  - region "Overview":
    - heading "Settings" [level=1]
    - text: 10 components
    - paragraph: Show existing rules, a form to add a rule and workspace limits.
    - button "Copy source"
    - status
    - button "Copy styles"
    - status
    - button "Copy page"
    - status
    - link "View on GitHub":
      - /url: https://github.com/moeghashim/tensquads-ui/tree/main/templates/settings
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
    - paragraph: What Settings is built for, and when another template fits better.
    - article:
      - heading "Use it when" [level=3]
      - list:
        - listitem: Managing workspace rules, approval thresholds and toggleable automation policies.
        - listitem: Combining a live list of toggles with a creation form and read-only limits summary.
    - article:
      - heading "When not to use" [level=3]
      - list:
        - listitem: For browsing large searchable tables of records, use List and table instead.
  - region "Components used":
    - heading "Components used" [level=2]
    - paragraph: Every piece of Settings.tsx comes from @tensquads/ui/react with no external UI libraries.
    - table:
      - rowgroup:
        - row "Component Role in template":
          - columnheader "Component"
          - columnheader "Role in template"
      - rowgroup:
        - row "PageHeader Rules title and workspace policy description.":
          - cell "PageHeader":
            - link "PageHeader":
              - /url: /components/PageHeader?locale=en&dir=ltr&theme=light
          - cell "Rules title and workspace policy description."
        - row "Card Groups existing rules, the New rule form and workspace limits.":
          - cell "Card":
            - link "Card":
              - /url: /components/Card?locale=en&dir=ltr&theme=light
          - cell "Groups existing rules, the New rule form and workspace limits."
        - row "Switch Enables or pauses each rule in place.":
          - cell "Switch":
            - link "Switch":
              - /url: /components/Switch?locale=en&dir=ltr&theme=light
          - cell "Enables or pauses each rule in place."
        - row "Form Accessible form container for creating a new rule.":
          - cell "Form":
            - link "Form":
              - /url: /components/Form?locale=en&dir=ltr&theme=light
          - cell "Accessible form container for creating a new rule."
        - row "Field Labeled input wrapper for the rule name.":
          - cell "Field":
            - link "Field":
              - /url: /components/Field?locale=en&dir=ltr&theme=light
          - cell "Labeled input wrapper for the rule name."
        - row "Input Single-line text entry for the rule title.":
          - cell "Input":
            - link "Input":
              - /url: /components/Input?locale=en&dir=ltr&theme=light
          - cell "Single-line text entry for the rule title."
        - row "SegmentedControl Chooses between Ask me first and Within limit approval modes.":
          - cell "SegmentedControl":
            - link "SegmentedControl":
              - /url: /components/SegmentedControl?locale=en&dir=ltr&theme=light
          - cell "Chooses between Ask me first and Within limit approval modes."
        - row "Button Submits the new rule form.":
          - cell "Button":
            - link "Button":
              - /url: /components/Button?locale=en&dir=ltr&theme=light
          - cell "Submits the new rule form."
        - row "Badge Confirms when a rule has been saved.":
          - cell "Badge":
            - link "Badge":
              - /url: /components/Badge?locale=en&dir=ltr&theme=light
          - cell "Confirms when a rule has been saved."
        - row "EmptyState Guides the user when no rules are configured yet.":
          - cell "EmptyState":
            - link "EmptyState":
              - /url: /components/EmptyState?locale=en&dir=ltr&theme=light
          - cell "Guides the user when no rules are configured yet."
  - region "Code":
    - heading "Code" [level=2]
    - paragraph:
      - text: Copy
      - code: templates/settings/
      - text: into your app. For a complete workspace page inside
      - code: AppShell
      - text: ", also copy"
      - code: templates/app-shell/
      - text: as a sibling folder. Import the CSS files after the library styles following the
      - link "consumer stylesheet setup":
        - /url: https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme
      - text: ":"
    - code: "@import \"../app-shell/app-shell.css\"; @import \"./settings.css\";"
    - paragraph:
      - text: Omit
      - code: ../app-shell/app-shell.css
      - text: if you mount
      - code: Settings
      - text: inside your own shell.
    - button "Settings.tsx" [pressed]
    - button "settings.css"
    - button "Copy"
    - status
    - code: "import { Badge, Button, Card, EmptyState, Field, FieldLabel, Form, Input, PageHeader, SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, Switch, SwitchThumb, } from \"@tensquads/ui/react\"; import type { Locale } from \"@tensquads/ui/schemas\"; type Rule = { id: string; name: string; detail: string; enabled: boolean }; export const settingsCopy = { en: { title: \"Rules\", subtitle: \"Decide what your squad can do and when it should ask you.\", existing: \"Rulebook\", empty: \"No rules yet\", emptyDetail: \"Add your first rule using the form below.\", rules: [ { id: \"refund\", name: \"Refund requests\", detail: \"Kyoto handles refunds within your limit.\", enabled: true }, { id: \"tracking\", name: \"Order tracking\", detail: \"Pisa updates tracking when an order ships.\", enabled: true, }, { id: \"stock\", name: \"Low stock\", detail: \"Giza drafts a reorder when stock runs low.\", enabled: false }, ], create: \"New rule\", createDetail: \"Choose how this rule handles approval.\", name: \"Rule name\", approval: \"Approval mode\", ask: \"Ask first\", under: \"Within limit\", enable: \"Enable this rule\", save: \"Save rule\", saved: \"Rule saved\", limits: \"Limits\", limitsDetail: \"Maximum amounts the squad can use without approval.\", refund: \"Refund per order\", adSpend: \"Daily ad spend\", reorder: \"Stock reorder\", }, ar: { title: \"القواعد\", subtitle: \"حدّد ما يمكن لفريقك تنفيذه ومتى يحتاج إلى موافقتك.\", existing: \"سجل القواعد\", empty: \"لا توجد قواعد بعد\", emptyDetail: \"أضف قاعدتك الأولى باستخدام النموذج أدناه.\", rules: [ { id: \"refund\", name: \"طلبات الاسترداد\", detail: \"يتولى كيوتو طلبات الاسترداد ضمن الحد المحدد.\", enabled: true, }, { id: \"tracking\", name: \"تتبّع الطلبات\", detail: \"يحدّث بيزا بيانات التتبع عند شحن الطلب.\", enabled: true }, { id: \"stock\", name: \"انخفاض المخزون\", detail: \"يعدّ الجيزة طلب توريد عندما ينخفض المخزون.\", enabled: false }, ], create: \"قاعدة جديدة\", createDetail: \"اختر متى تتطلب هذه القاعدة موافقتك.\", name: \"اسم القاعدة\", approval: \"طريقة الموافقة\", ask: \"طلب الموافقة أولاً\", under: \"ضمن الحد\", enable: \"تفعيل القاعدة\", save: \"حفظ القاعدة\", saved: \"تم حفظ القاعدة\", limits: \"الحدود\", limitsDetail: \"أقصى مبالغ يمكن للفريق استخدامها دون موافقة.\", refund: \"الاسترداد لكل طلب\", adSpend: \"الإنفاق اليومي على الإعلانات\", reorder: \"إعادة طلب المخزون\", }, }; export type SettingsProps = { locale?: Locale; copy?: typeof settingsCopy.en; rules?: Rule[]; saved?: boolean; onToggleRule?: (id: string, enabled: boolean) => void; onSave?: (rule: { name: string; approval: string; enabled: boolean }) => void; }; export function Settings({ locale = \"en\", copy = settingsCopy[locale], rules = copy.rules, saved = false, onToggleRule, onSave, }: SettingsProps) { const numberLocale = locale === \"ar\" ? \"ar-EG-u-nu-arab\" : \"en-US\"; const money = new Intl.NumberFormat(numberLocale, { style: \"currency\", currency: \"USD\", maximumFractionDigits: 0 }); return ( <section className=\"template-settings\"> <PageHeader title={copy.title} subtitle={copy.subtitle} /> <Card title={copy.existing} count={new Intl.NumberFormat(numberLocale).format(rules.length)}> {rules.length ? ( <ul className=\"template-settings__rules\"> {rules.map(({ id, name, detail, enabled }) => ( <li key={id}> <div> <strong>{name}</strong> <p>{detail}</p> </div> <Switch aria-label={name} checked={onToggleRule ? enabled : undefined} defaultChecked={onToggleRule ? undefined : enabled} onCheckedChange={(checked) => onToggleRule?.(id, checked)} > <SwitchThumb /> </Switch> </li> ))} </ul> ) : ( <EmptyState title={copy.empty} description={copy.emptyDetail} /> )} </Card> <div className=\"template-settings__grid\"> <Card title={copy.create} subtitle={copy.createDetail}> <Form aria-label={copy.create} onSubmit={(event) => { const form = event.currentTarget; const data = new FormData(form); const name = String(data.get(\"name\") ?? \"\").trim(); if (!name || !onSave) return; onSave({ name, approval: String(data.get(\"approval\") ?? \"ask\"), enabled: data.has(\"enabled\") }); form.reset(); }} > <Field name=\"name\"> <FieldLabel>{copy.name}</FieldLabel> <Input required /> </Field> <div className=\"template-settings__field\"> <span>{copy.approval}</span> <SegmentedControl name=\"approval\" aria-label={copy.approval} defaultValue=\"ask\"> <SegmentedControlIndicator /> <SegmentedControlItem value=\"ask\">{copy.ask}</SegmentedControlItem> <SegmentedControlItem value=\"under\">{copy.under}</SegmentedControlItem> </SegmentedControl> </div> <div className=\"template-settings__field template-settings__switch\"> <span>{copy.enable}</span> <Switch name=\"enabled\" aria-label={copy.enable} defaultChecked> <SwitchThumb /> </Switch> </div> <div className=\"template-settings__save\"> <Button type=\"submit\" disabled={!onSave}> {copy.save} </Button> <div role=\"status\">{saved && <Badge tone=\"success\">{copy.saved}</Badge>}</div> </div> </Form> </Card> <Card title={copy.limits} subtitle={copy.limitsDetail}> <dl className=\"template-settings__limits\"> {[ [copy.refund, 50], [copy.adSpend, 200], [copy.reorder, 500], ].map(([label, amount]) => ( <div key={label}> <dt>{label}</dt> <dd>{money.format(Number(amount))}</dd> </div> ))} </dl> </Card> </div> </section> ); }"
  - region "Layout and responsive behavior":
    - heading "Layout and responsive behavior" [level=2]
    - paragraph:
      - text: "- Desktop ("
      - code: "> 60rem"
      - text: /
      - code: 960px
      - text: "): full-width rulebook"
      - code: Card
      - text: above a two-column grid (
      - code: minmax(0, 3fr) minmax(0, 2fr)
      - text: ) pairing the New rule form beside operating limits. - Mobile (
      - code: <= 60rem
      - text: /
      - code: 960px
      - text: "): stacks into a single column ("
      - code: minmax(0, 1fr)
      - text: ) with full-width controls and zero horizontal overflow.
  - region "Motion":
    - heading "Motion" [level=2]
    - paragraph:
      - code: SegmentedControl
      - text: uses a sliding indicator (
      - code: "--ts-duration-basic"
      - text: ), and
      - code: Switch
      - text: thumbs and the Save rule button use the press recipe (
      - code: "--ts-duration-press"
      - text: ", 100 ms). Under"
      - code: "prefers-reduced-motion: reduce"
      - text: ", the indicator snaps directly and switches cross-fade."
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
  - paragraph: Paste the prompt into your coding agent to copy Settings.tsx and wire your live data.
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
      - /url: /templates/settings.md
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