# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: locale-theme-smoke.spec.ts >> locale and theme smoke >> smoke /components/Timeline renders in en/ar × light/dark with RTL, a11y, 390px fit and D20 screenshots
- Location: e2e/locale-theme-smoke.spec.ts:120:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 93

- Array []
+ Array [
+   Object {
+     "description": "Ensure the contrast between foreground and background colors meets WCAG 2 AA minimum contrast ratio thresholds",
+     "help": "Elements must meet minimum color contrast ratio thresholds",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=playwright",
+     "id": "color-contrast",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": Object {
+               "bgColor": "#ffffff",
+               "contrastRatio": 2.55,
+               "expectedContrastRatio": "4.5:1",
+               "fgColor": "#a2a2a2",
+               "fontSize": "9.0pt (12px)",
+               "fontWeight": "normal",
+               "messageKey": null,
+             },
+             "id": "color-contrast",
+             "impact": "serious",
+             "message": "Element has insufficient color contrast of 2.55 (foreground color: #a2a2a2, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1",
+             "relatedNodes": Array [
+               Object {
+                 "html": "<div class=\"component-list\">",
+                 "target": Array [
+                   ".ts-card__body > .component-list",
+                 ],
+               },
+             ],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element has insufficient color contrast of 2.55 (foreground color: #a2a2a2, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1",
+         "html": "<time datetime=\"2026-12-01T09:42:18\" class=\"ts-timeline__time\" data-slot=\"timeline-time\" id=\"ui-sdk-_R_6cr2q_-time-waybill\" data-current=\"\" data-orientation=\"vertical\">09:42:18</time>",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "#ui-sdk-_R_6cr2q_-time-waybill",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": Object {
+               "bgColor": "#ffffff",
+               "contrastRatio": 2.55,
+               "expectedContrastRatio": "4.5:1",
+               "fgColor": "#a2a2a2",
+               "fontSize": "9.0pt (12px)",
+               "fontWeight": "normal",
+               "messageKey": null,
+             },
+             "id": "color-contrast",
+             "impact": "serious",
+             "message": "Element has insufficient color contrast of 2.55 (foreground color: #a2a2a2, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1",
+             "relatedNodes": Array [
+               Object {
+                 "html": "<div class=\"component-list\">",
+                 "target": Array [
+                   ".ts-card__body > .component-list",
+                 ],
+               },
+             ],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element has insufficient color contrast of 2.55 (foreground color: #a2a2a2, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1",
+         "html": "<div class=\"ts-timeline__description\" data-slot=\"timeline-description\" id=\"ui-sdk-_R_6cr2q_-description-waybill\" data-current=\"\" data-orientation=\"vertical\">Aramex express label</div>",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "#ui-sdk-_R_6cr2q_-description-waybill",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.color",
+       "wcag2aa",
+       "wcag143",
+       "TTv5",
+       "TT13.c",
+       "EN-301-549",
+       "EN-9.1.4.3",
+       "ACT",
+       "RGAAv4",
+       "RGAA-3.2.1",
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
      - link "Design system" [ref=e6] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=e7]:
        - link "Foundations" [ref=e8] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=e9] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=e10] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=e11] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=e12] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=e13] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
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
    - generic [ref=e37]:
      - link "All components" [ref=e38] [cursor=pointer]:
        - /url: /components?locale=en&dir=ltr&theme=light
      - paragraph [ref=e39]: Components
      - heading "Timeline" [level=1] [ref=e40]
    - region "API reference" [ref=e41]:
      - generic [ref=e42]:
        - region "Description" [ref=e43]:
          - heading "Description" [level=2] [ref=e44]
          - paragraph [ref=e45]:
            - text: Import
            - code [ref=e46]: Timeline
            - text: ","
            - code [ref=e47]: TimelineItem
            - text: ","
            - code [ref=e48]: TimelineMarker
            - text: ","
            - code [ref=e49]: TimelineConnector
            - text: ","
            - code [ref=e50]: TimelineTitle
            - text: ","
            - code [ref=e51]: TimelineTime
            - text: ","
            - code [ref=e52]: TimelineDescription
            - text: ", and"
            - code [ref=e53]: createTimelineController
            - text: from
            - code [ref=e54]: "@tensquads/ui/react"
            - text: . Timeline wraps UI SDK's Timeline parts (
            - code [ref=e55]: "@ui-sdk/react/timeline"
            - text: ) to display ordered events with status tones, timestamps, and roving keyboard navigation. It also fits inside narrow containers such as a mobile bottom sheet without horizontal overflow.
        - region "Props" [ref=e56]:
          - heading "Props" [level=2] [ref=e57]
          - generic [ref=e58]:
            - table [ref=e59]:
              - rowgroup [ref=e60]:
                - row [ref=e61]:
                  - columnheader "Prop" [ref=e62]
                  - columnheader "Type" [ref=e63]
                  - columnheader "Behaviour" [ref=e64]
              - rowgroup [ref=e65]:
                - row [ref=e66]:
                  - cell [ref=e67]:
                    - code [ref=e68]: aria-label
                  - cell [ref=e69]:
                    - code [ref=e70]: string
                  - cell "Names the timeline list or feed for assistive technology." [ref=e71]
                - row [ref=e72]:
                  - cell [ref=e73]:
                    - code [ref=e74]: orientation
                  - cell [ref=e75]:
                    - code [ref=e76]: "\"vertical\" | \"horizontal\""
                  - cell [ref=e77]:
                    - text: Controls layout and arrow-key direction. Defaults to
                    - code [ref=e78]: "\"vertical\""
                    - text: .
                - row [ref=e79]:
                  - cell [ref=e80]:
                    - code [ref=e81]: loop
                  - cell [ref=e82]:
                    - code [ref=e83]: boolean
                  - cell "Wraps arrow navigation at the ends." [ref=e84]
                - row [ref=e85]:
                  - cell [ref=e86]:
                    - code [ref=e87]: feed
                  - cell [ref=e88]:
                    - code [ref=e89]: boolean
                  - cell [ref=e90]:
                    - text: Switches to the WAI-ARIA feed pattern with
                    - code [ref=e91]: PageDown
                    - text: /
                    - code [ref=e92]: PageUp
                    - text: navigation.
                - row [ref=e93]:
                  - cell [ref=e94]:
                    - code [ref=e95]: busy
                  - cell [ref=e96]:
                    - code [ref=e97]: boolean
                  - cell [ref=e98]:
                    - text: Sets
                    - code [ref=e99]: aria-busy
                    - text: while a feed loads or changes events. Only applies when
                    - code [ref=e100]: feed
                    - text: is set.
                - row [ref=e101]:
                  - cell [ref=e102]:
                    - code [ref=e103]: controller
                  - cell "Timeline controller" [ref=e104]
                  - cell [ref=e105]:
                    - text: Moves focus programmatically via
                    - code [ref=e106]: createTimelineController()
                    - text: .
                - row [ref=e107]:
                  - cell [ref=e108]:
                    - code [ref=e109]: tone
                    - text: (on
                    - code [ref=e110]: TimelineItem
                    - text: )
                  - cell [ref=e111]:
                    - code [ref=e112]: "\"default\" | \"success\" | \"info\" | \"warning\" | \"danger\""
                  - cell [ref=e113]:
                    - text: Sets the marker colour token. Defaults to
                    - code [ref=e114]: "\"default\""
                    - text: .
                - row [ref=e115]:
                  - cell [ref=e116]:
                    - code [ref=e117]: status
                    - text: (on
                    - code [ref=e118]: TimelineItem
                    - text: )
                  - cell [ref=e119]:
                    - code [ref=e120]: "\"complete\" | \"current\" | \"upcoming\""
                  - cell [ref=e121]:
                    - text: Marks process progress and sets
                    - code [ref=e122]: aria-current="step"
                    - text: on the current item.
            - paragraph [ref=e123]:
              - text: Tab enters the timeline at the current item (or the first item). Use
              - code [ref=e124]: ArrowDown
              - text: and
              - code [ref=e125]: ArrowUp
              - text: (or
              - code [ref=e126]: ArrowRight
              - text: and
              - code [ref=e127]: ArrowLeft
              - text: when horizontal, mirrored in RTL) to move between events, and
              - code [ref=e128]: Home
              - text: or
              - code [ref=e129]: End
              - text: to jump to the ends.
            - paragraph [ref=e130]:
              - text: Items enter with
              - code [ref=e131]: "--ts-duration-enter"
              - text: ","
              - code [ref=e132]: "--ts-ease-enter"
              - text: ", and"
              - code [ref=e133]: "--ts-stagger"
              - text: per index. Under
              - code [ref=e134]: prefers-reduced-motion
              - text: ", movement is replaced with a fade and stagger is removed."
            - heading "OpenUI" [level=3] [ref=e135]
            - paragraph [ref=e136]:
              - text: Use
              - code [ref=e137]: Timeline(label, items, orientation)
              - text: where each item has
              - code [ref=e138]: id
              - text: ","
              - code [ref=e139]: title
              - text: ", and optional"
              - code [ref=e140]: time
              - text: ","
              - code [ref=e141]: dateTime
              - text: ","
              - code [ref=e142]: description
              - text: ","
              - code [ref=e143]: tone
              - text: ", and"
              - code [ref=e144]: status
              - text: .
            - paragraph [ref=e145]: "Credits: Activity timeline layout and staggered entry inspired by UI Stacks (MIT)."
    - region [ref=e146]:
      - heading "Live examples" [level=2] [ref=e147]
      - generic [ref=e148]:
        - generic [ref=e149]:
          - heading "Run timeline" [level=2] [ref=e153]
          - generic [ref=e155]:
            - list "Run timeline" [ref=e156]:
              - listitem "Run invoked" [ref=e157]:
                - time [ref=e161]: 09:42:01
                - generic [ref=e162]: Pisa via Moe
              - listitem "Payment verified" [ref=e163]:
                - time [ref=e167]: 09:42:04
                - generic [ref=e168]: Mada •• 4421 captured
              - listitem "Courier API retry" [ref=e169]:
                - time [ref=e173]: 09:42:14
                - generic [ref=e174]: Retried after 2 s
              - listitem "Generating waybill" [ref=e175]:
                - time [ref=e178]: 09:42:18
                - generic [ref=e179]: Aramex express label
            - button "Open in sheet" [ref=e181] [cursor=pointer]
        - region "OpenUI fixture" [ref=e184]:
          - list "Run timeline" [ref=e187]:
            - listitem "Run invoked" [ref=e188]:
              - time [ref=e192]: 09:42:01
              - generic [ref=e193]: Pisa via Moe
            - listitem "Payment verified" [ref=e194]:
              - time [ref=e198]: 09:42:04
              - generic [ref=e199]: Mada 4421 captured
            - listitem "Generating waybill" [ref=e200]:
              - time [ref=e203]: 09:42:18
              - generic [ref=e204]: Aramex express label
    - generic [ref=e205]:
      - heading "OpenUI fixture" [level=2] [ref=e206]
      - group [ref=e207]:
        - generic "Show fixture source" [ref=e208] [cursor=pointer]
    - navigation "Component pages" [ref=e209]:
      - 'link "Previous: RunWaterfall" [ref=e210] [cursor=pointer]':
        - /url: /components/RunWaterfall?locale=en&dir=ltr&theme=light
        - text: "← Previous: RunWaterfall"
      - 'link "Next: AgentRun" [ref=e211] [cursor=pointer]':
        - /url: /components/AgentRun?locale=en&dir=ltr&theme=light
        - text: "Next: AgentRun →"
  - contentinfo [ref=e212]:
    - generic [ref=e213]:
      - generic [ref=e214]: tensquads · Design system
      - navigation "Project resources" [ref=e215]:
        - link "GitHub" [ref=e216] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e217] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e218] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e219] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e220] [cursor=pointer]:
          - /url: /components/Timeline.md
```

# Test source

```ts
  53  | 			const stem = file.replace(/\.tsx$/, "");
  54  | 			if (stem === "index") return "/";
  55  | 			const normalized = stem.replace(/\.index$/, "").replaceAll(".", "/");
  56  | 			return `/${normalized}`;
  57  | 		});
  58  | }
  59  | 
  60  | const smokeRoutes: readonly SmokeRoute[] = [
  61  | 	...discoverStaticSiteRoutes().map((route): SmokeRoute => ({ route, kind: "site" })),
  62  | 	...Object.values(dynamicRouteCatalogs).flat(),
  63  | ];
  64  | 
  65  | test("every parameterized file route has matching smoke URLs", () => {
  66  | 	for (const file of routeFiles.filter((file) => file.includes("$"))) {
  67  | 		const segments = file.slice(0, -4).split(".");
  68  | 		const pattern = new RegExp(
  69  | 			`^/${segments
  70  | 				.map((segment) => (segment.startsWith("$") ? "[^/]+" : segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
  71  | 				.join("/")}$`,
  72  | 		);
  73  | 		expect(
  74  | 			smokeRoutes.some(({ route }) => pattern.test(route)),
  75  | 			`Missing smoke URL for ${file}`,
  76  | 		).toBe(true);
  77  | 		const routes = dynamicRouteCatalogs[file];
  78  | 		expect(routes, `Missing smoke catalog for ${file}`).toBeDefined();
  79  | 		for (const { route } of routes) {
  80  | 			expect(route, `Invalid smoke URL for ${file}`).toMatch(pattern);
  81  | 		}
  82  | 	}
  83  | });
  84  | 
  85  | const ARABIC_TEXT = /[\u0600-\u06FF]{2,}/;
  86  | 
  87  | function screenshotSlug(route: string, state: PreviewState): string {
  88  | 	const normalized = route === "/" ? "home" : route.slice(1).replaceAll("/", "-").toLowerCase();
  89  | 	return `smoke-${normalized}-${state.locale}-${state.theme}`;
  90  | }
  91  | 
  92  | const rtlEdgeWidths = [1440, 390] as const;
  93  | 
  94  | test.describe("locale and theme smoke", () => {
  95  | 	const rtlCatalogEdges = new Map<number, InlineEdges>();
  96  | 
  97  | 	test.beforeAll(async ({ browser, baseURL }) => {
  98  | 		const page = await browser.newPage({ baseURL });
  99  | 		try {
  100 | 			await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components");
  101 | 			for (const width of rtlEdgeWidths) {
  102 | 				await page.setViewportSize({ width, height: 900 });
  103 | 				const catalog = page.getByRole("main");
  104 | 				await expect(catalog).toBeVisible();
  105 | 				await expect
  106 | 					.poll(async () => {
  107 | 						const edges = await inlineEdges(catalog);
  108 | 						if (edges.start === edges.end) return false;
  109 | 						rtlCatalogEdges.set(width, edges);
  110 | 						return true;
  111 | 					})
  112 | 					.toBe(true);
  113 | 			}
  114 | 		} finally {
  115 | 			await page.close();
  116 | 		}
  117 | 	});
  118 | 
  119 | 	for (const entry of smokeRoutes) {
  120 | 		test(`smoke ${entry.route} renders in en/ar × light/dark with RTL, a11y, 390px fit and D20 screenshots`, async ({
  121 | 			page,
  122 | 		}, testInfo) => {
  123 | 			test.setTimeout(90_000);
  124 | 			let englishHeading: string | null = null;
  125 | 
  126 | 			for (const state of states) {
  127 | 				await page.setViewportSize({ width: 1440, height: 900 });
  128 | 				await openPreview(page, state, entry.route);
  129 | 
  130 | 				const heading = page.locator("h1").first();
  131 | 				await expect(heading).toBeVisible();
  132 | 				const headingText = ((await heading.textContent()) ?? "").trim();
  133 | 
  134 | 				if (state.locale === "en" && state.theme === "light") {
  135 | 					englishHeading = headingText;
  136 | 				}
  137 | 
  138 | 				if (state.locale === "ar") {
  139 | 					if (entry.kind === "component") {
  140 | 						await expect(page.locator("main")).toContainText(ARABIC_TEXT);
  141 | 						await expect(page.locator("body")).toContainText(siteCopy.ar.designSystem.brand);
  142 | 					} else {
  143 | 						expect(headingText, `Expected Arabic h1 on ${entry.route}`).toMatch(ARABIC_TEXT);
  144 | 						if (englishHeading) {
  145 | 							expect(headingText, `Expected localized h1 on ${entry.route}`).not.toBe(englishHeading);
  146 | 						}
  147 | 					}
  148 | 					if (state.theme === "light") {
  149 | 						await expectSharedInlineEdges(page, entry.route, 1440, state.direction, rtlCatalogEdges.get(1440)!);
  150 | 					}
  151 | 				}
  152 | 
> 153 | 				expect((await new AxeBuilder({ page }).exclude(".reference-viewer iframe").analyze()).violations).toEqual(
      |                                                                                                       ^ Error: expect(received).toEqual(expected) // deep equality
  154 | 					[],
  155 | 				);
  156 | 				await capturePreviewScreenshots(page, testInfo, screenshotSlug(entry.route, state));
  157 | 				await expectNoHorizontalScroll(page);
  158 | 				if (state.locale === "ar" && state.theme === "light") {
  159 | 					await page.setViewportSize({ width: 390, height: 900 });
  160 | 					await expectSharedInlineEdges(page, entry.route, 390, state.direction, rtlCatalogEdges.get(390)!);
  161 | 				}
  162 | 			}
  163 | 		});
  164 | 	}
  165 | });
  166 | 
```