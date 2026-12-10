# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: nodes-builder.spec.ts >> Nodes builder layout and panels in en
- Location: e2e/nodes-builder.spec.ts:204:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -   1
+ Received  + 100

- Array []
+ Array [
+   Object {
+     "description": "Ensure that elements labelled through their content must have their visible text as part of their accessible name",
+     "help": "Elements must have their visible text as part of their accessible name",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/label-content-name-mismatch?application=playwright",
+     "id": "label-content-name-mismatch",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button aria-label=\"Classify request\" aria-description=\"Logic · classify\" data-node-id=\"classify\" data-path=\"true\" data-state=\"done\" aria-pressed=\"false\" class=\"ts-button ts-motion-press ts-button--ghost ts-button--md builder-phone-step\" data-slot=\"button\" type=\"button\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "button[aria-label=\"Classify request\"]",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button aria-label=\"Refund agent\" aria-description=\"Agent · Pisa\" data-node-id=\"refund\" data-path=\"true\" data-state=\"running\" aria-pressed=\"true\" class=\"ts-button ts-motion-press ts-button--ghost ts-button--md builder-phone-step\" data-slot=\"button\" type=\"button\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "button[aria-label=\"Refund agent\"]",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button aria-label=\"Answer from FAQ\" aria-description=\"Agent · Delphi\" data-node-id=\"faq\" aria-pressed=\"false\" class=\"ts-button ts-motion-press ts-button--ghost ts-button--md builder-phone-step\" data-slot=\"button\" type=\"button\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "button[aria-label=\"Answer from FAQ\"]",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button aria-label=\"Ask a person\" aria-description=\"Logic · user approval · Needs you\" data-node-id=\"approval\" data-state=\"needs-you\" aria-pressed=\"false\" class=\"ts-button ts-motion-press ts-button--ghost ts-button--md builder-phone-step\" data-slot=\"button\" type=\"button\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "button[aria-label=\"Ask a person\"]",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.semantics",
+       "wcag21a",
+       "wcag253",
+       "EN-301-549",
+       "EN-9.2.5.3",
+       "RGAAv4",
+       "RGAA-6.1.5",
+     ],
+   },
+ ]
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
        - button "Classify request" [ref=e65] [cursor=pointer]:
          - generic [ref=e72]:
            - strong [ref=e73]: Classify request
            - generic [aria-hidden] [ref=e74]: Logic · classify
        - button "Refund agent" [pressed] [ref=e77] [cursor=pointer]:
          - generic [ref=e80]:
            - generic [ref=e83]:
              - img "Pisa, Running skill"
            - generic [ref=e84]:
              - strong [ref=e85]: Refund agent
              - generic [aria-hidden] [ref=e86]: Agent · Pisa
        - button "Answer from FAQ" [ref=e89] [cursor=pointer]:
          - generic [ref=e92]:
            - generic [ref=e95]:
              - img "Delphi, Running skill"
            - generic [ref=e96]:
              - strong [ref=e97]: Answer from FAQ
              - generic [aria-hidden] [ref=e98]: Agent · Delphi
        - button "Ask a person" [ref=e101] [cursor=pointer]:
          - generic [ref=e103]:
            - generic [ref=e108]:
              - strong [ref=e109]: Ask a person
              - generic [aria-hidden] [ref=e110]: Logic · user approval
            - generic [aria-hidden] [ref=e111]: Needs you
        - button "End" [ref=e114] [cursor=pointer]:
          - strong [ref=e122]: End
      - generic [ref=e123]:
        - button "Add a step" [ref=e124] [cursor=pointer]
        - button "Inspector" [expanded] [active] [ref=e127] [cursor=pointer]
      - complementary [ref=e131]:
        - generic [ref=e132]:
          - heading "How to build a workflow" [level=2] [ref=e133]
          - button "Hide guide" [ref=e134] [cursor=pointer]
        - list [ref=e139]:
          - listitem [ref=e140]:
            - generic [ref=e141]:
              - strong [ref=e142]: Select
              - generic [ref=e143]: Tap
            - paragraph [ref=e144]: Tap a step in the list to select it
          - listitem [ref=e145]:
            - generic [ref=e146]:
              - strong [ref=e147]: Open
              - generic [ref=e148]: Inspector
            - paragraph [ref=e149]: Open Inspector to edit settings, connections, or delete
          - listitem [ref=e150]:
            - generic [ref=e151]:
              - strong [ref=e152]: Jump
              - generic [ref=e153]: Search
            - paragraph [ref=e154]: Use Search to jump to any step in the workflow
          - listitem [ref=e155]:
            - generic [ref=e156]:
              - strong [ref=e157]: Add
              - generic [ref=e158]: A
            - paragraph [ref=e159]: Use Add a step or Search commands to add a step
      - region [ref=e160]:
        - generic [ref=e162]:
          - heading "Refund agent" [level=2] [ref=e163]
          - paragraph [ref=e164]: Agent · selected
        - generic [ref=e165]:
          - generic [ref=e166]:
            - generic [ref=e167]: Title
            - textbox "Title" [ref=e168]: Refund agent
          - generic [ref=e169]:
            - generic: Squadmate
            - combobox "Squadmate" [ref=e170] [cursor=pointer]:
              - generic [ref=e171]: Pisa · Orders
            - textbox [aria-hidden]: pisa
          - generic [ref=e174]:
            - generic [ref=e175]: Instructions
            - textbox "Instructions" [ref=e177]: Check the order, refund up to $20 on your own, and ask a person above that.
        - generic [ref=e178]:
          - region "Connections" [ref=e179]:
            - heading "Connections" [level=3] [ref=e180]
            - list [ref=e181]:
              - listitem [ref=e182]:
                - generic [ref=e183]: From Classify request
                - generic [ref=e184]: Refund
              - listitem [ref=e185]:
                - generic [ref=e186]: To End
                - generic [ref=e187]: output
            - combobox "+ Connect to a step" [ref=e188] [cursor=pointer]
            - textbox [aria-hidden]: end
          - generic [ref=e192]:
            - button "Duplicate step ⌘D" [ref=e193] [cursor=pointer]:
              - generic [ref=e195]:
                - text: Duplicate step
                - generic [ref=e196]: ⌘D
            - button "Delete step ⌫" [ref=e197] [cursor=pointer]:
              - generic [ref=e199]:
                - text: Delete step
                - generic [ref=e200]: ⌫
```

# Test source

```ts
  75  | 			return { start: style.paddingInlineStart, end: style.paddingInlineEnd };
  76  | 		});
  77  | 		expect(padding, `Full-width gutters on ${context}`).toEqual({ start: expectedGutter, end: expectedGutter });
  78  | 		return;
  79  | 	}
  80  | 
  81  | 	throw new Error(
  82  | 		`Expected [data-layout="docs"] or main[data-layout="full"] on ${context}; non-builder pages must use the D50 full-width shell.`,
  83  | 	);
  84  | }
  85  | 
  86  | export type PreviewDirection = "ltr" | "rtl";
  87  | export type PreviewLocale = "en" | "ar";
  88  | export type PreviewTheme = "light" | "dark";
  89  | export type PreviewState = {
  90  | 	locale: PreviewLocale;
  91  | 	direction: PreviewDirection;
  92  | 	theme: PreviewTheme;
  93  | };
  94  | 
  95  | export async function openPreview(page: Page, state: PreviewState, route = "/") {
  96  | 	const query = new URLSearchParams({ locale: state.locale, dir: state.direction, theme: state.theme });
  97  | 	await page.goto(`${route}?${query.toString()}`);
  98  | 	await page.evaluate(() => document.fonts.ready);
  99  | 	await expect(page.locator("html")).toHaveAttribute("lang", state.locale);
  100 | 	await expect(page.locator("html")).toHaveAttribute("dir", state.direction);
  101 | 	await expect(page.locator("html")).toHaveAttribute("data-theme", state.theme);
  102 | 	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  103 | }
  104 | 
  105 | export async function capturePreviewScreenshots(
  106 | 	page: Page,
  107 | 	testInfo: TestInfo,
  108 | 	name: string,
  109 | 	widths: readonly number[] = [1440, 390],
  110 | ) {
  111 | 	await page.evaluate(() => document.fonts.ready);
  112 | 	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
  113 | 	const screenshotDirectory = join(process.cwd(), "test-results", "screenshots");
  114 | 	await mkdir(screenshotDirectory, { recursive: true });
  115 | 	const original = page.viewportSize();
  116 | 	for (const width of widths) {
  117 | 		await page.setViewportSize({ width, height: 900 });
  118 | 		await expect
  119 | 			.poll(() =>
  120 | 				page
  121 | 					.locator(".component-card__specimen")
  122 | 					.evaluateAll((elements) => elements.every((element) => element.getAttribute("data-scaled") === "true")),
  123 | 			)
  124 | 			.toBe(true);
  125 | 		const screenshot = await page.screenshot({ animations: "disabled", caret: "hide", fullPage: true });
  126 | 		const filename = `${name}-${width}.png`;
  127 | 		await writeFile(join(screenshotDirectory, filename), screenshot);
  128 | 		await testInfo.attach(filename, { body: screenshot, contentType: "image/png" });
  129 | 	}
  130 | 	if (original) await page.setViewportSize(original);
  131 | }
  132 | 
  133 | export async function expectNoHorizontalScroll(page: Page) {
  134 | 	await page.setViewportSize({ width: 390, height: 844 });
  135 | 	const dimensions = await page.evaluate(() => ({
  136 | 		viewport: document.documentElement.clientWidth,
  137 | 		content: document.documentElement.scrollWidth,
  138 | 	}));
  139 | 	expect(dimensions.content, `Document is wider than the ${dimensions.viewport}px viewport`).toBeLessThanOrEqual(
  140 | 		dimensions.viewport,
  141 | 	);
  142 | }
  143 | 
  144 | export async function waitForAnimationsToSettle(page: Page) {
  145 | 	await expect(page.locator('.stream-reveal[data-shown="false"]')).toHaveCount(0);
  146 | 	await Promise.all(
  147 | 		page.frames().map(async (frame) => {
  148 | 			if (frame.url().startsWith("http")) {
  149 | 				const isReference = await frame.evaluate(() => Boolean(window.frameElement?.closest(".reference-viewer")));
  150 | 				if (!isReference) {
  151 | 					await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  152 | 				}
  153 | 			}
  154 | 			await expect(frame.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
  155 | 			await frame.evaluate(async () => {
  156 | 				const isFiniteRunningAnimation = (animation: Animation) => {
  157 | 					if (animation.playState !== "running" || animation.playbackRate === 0) return false;
  158 | 					const timing = animation.effect?.getTiming();
  159 | 					return timing !== undefined && Number.isFinite(timing.iterations);
  160 | 				};
  161 | 
  162 | 				for (let pass = 0; pass < 3; pass++) {
  163 | 					const pending = document.getAnimations().filter(isFiniteRunningAnimation);
  164 | 					if (pending.length === 0) return;
  165 | 					await Promise.allSettled(pending.map((animation) => animation.finished));
  166 | 				}
  167 | 			});
  168 | 		}),
  169 | 	);
  170 | }
  171 | 
  172 | export async function expectAccessible(page: Page) {
  173 | 	await waitForAnimationsToSettle(page);
  174 | 	const results = await new AxeBuilder({ page }).analyze();
> 175 | 	expect(results.violations).toEqual([]);
      |                             ^ Error: expect(received).toEqual(expected) // deep equality
  176 | }
  177 | 
  178 | export async function expectThemeFocusRing(page: Page, theme: PreviewTheme) {
  179 | 	await page.keyboard.press("Tab");
  180 | 	const ring = await page.evaluate(() => {
  181 | 		const active = document.activeElement;
  182 | 		if (!active) return null;
  183 | 		const style = getComputedStyle(active);
  184 | 		return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor };
  185 | 	});
  186 | 	const expectedColor = theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)";
  187 | 	expect(ring).toEqual({ width: "2px", offset: "2px", color: expectedColor });
  188 | }
  189 | 
```