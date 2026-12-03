# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-recipes.spec.ts >> all nine recipes play and the menu exits with its shorter transition
- Location: e2e/motion-recipes.spec.ts:64:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

  Array [
    "opacity",
+   "opacity",
+   "transform",
    "transform",
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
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
      - generic [ref=e38]:
        - heading "Motion" [level=1] [ref=e39]
        - paragraph [ref=e40]: Motion confirms an action or explains a change. Reduced motion uses fades or a pressed colour.
      - generic [ref=e41]:
        - generic [ref=e42]:
          - generic [ref=e43]: Reduced motion
          - switch "Reduced motion" [ref=e44] [cursor=pointer]
          - checkbox [aria-hidden]
        - button "Play all" [active] [ref=e46] [cursor=pointer]
    - table "Motion tokens" [ref=e49]:
      - rowgroup [ref=e50]:
        - row [ref=e51]:
          - columnheader "Token" [ref=e52]
          - columnheader "Value" [ref=e53]
          - columnheader "Use" [ref=e54]
      - rowgroup [ref=e55]:
        - row [ref=e56]:
          - rowheader [ref=e57]:
            - code [ref=e58]: "--ts-duration-press"
          - cell [ref=e59]:
            - code [ref=e60]: 100ms
          - cell "Press and release" [ref=e61]
        - row [ref=e62]:
          - rowheader [ref=e63]:
            - code [ref=e64]: "--ts-duration-basic"
          - cell [ref=e65]:
            - code [ref=e66]: 150ms
          - cell "Colour changes and fades" [ref=e67]
        - row [ref=e68]:
          - rowheader [ref=e69]:
            - code [ref=e70]: "--ts-duration-exit"
          - cell [ref=e71]:
            - code [ref=e72]: 120ms
          - cell "Leaving" [ref=e73]
        - row [ref=e74]:
          - rowheader [ref=e75]:
            - code [ref=e76]: "--ts-duration-enter"
          - cell [ref=e77]:
            - code [ref=e78]: 240ms
          - cell "Popups, panels and layout changes" [ref=e79]
        - row [ref=e80]:
          - rowheader [ref=e81]:
            - code [ref=e82]: "--ts-stagger"
          - cell [ref=e83]:
            - code [ref=e84]: 40ms
          - cell "Gap between items in a sequence" [ref=e85]
        - row [ref=e86]:
          - rowheader [ref=e87]:
            - code [ref=e88]: "--ts-ease-pop"
          - cell [ref=e89]:
            - code [ref=e90]: cubic-bezier(0.34, 1.4, 0.64, 1)
          - cell "Icon swaps and press release" [ref=e91]
        - row [ref=e92]:
          - rowheader [ref=e93]:
            - code [ref=e94]: "--ts-ease-enter"
          - cell [ref=e95]:
            - code [ref=e96]: cubic-bezier(0.19, 1, 0.22, 1)
          - cell "Appearing" [ref=e97]
        - row [ref=e98]:
          - rowheader [ref=e99]:
            - code [ref=e100]: "--ts-ease-exit"
          - cell [ref=e101]:
            - code [ref=e102]: cubic-bezier(0.8, 0, 0.4, 1)
          - cell "Leaving" [ref=e103]
        - row [ref=e104]:
          - rowheader [ref=e105]:
            - code [ref=e106]: "--ts-ease-move"
          - cell [ref=e107]:
            - code [ref=e108]: cubic-bezier(0.65, 0, 0.35, 1)
          - cell "Indicators, rows and digits" [ref=e109]
        - row [ref=e110]:
          - rowheader [ref=e111]:
            - code [ref=e112]: "--ts-ease-basic"
          - cell [ref=e113]:
            - code [ref=e114]: ease
          - cell "Colour changes and fades" [ref=e115]
    - generic [ref=e116]:
      - generic [ref=e117]:
        - generic [ref=e118]:
          - generic [ref=e119]:
            - heading "Press" [level=2] [ref=e120]
            - paragraph [ref=e121]: Controls shrink a little while pressed, then settle.
          - button "Play Press" [ref=e122] [cursor=pointer]:
            - generic [ref=e123]: Play
        - button "Save" [ref=e126] [cursor=pointer]
        - generic [ref=e129]:
          - code [ref=e130]: scale(0.97)
          - code [ref=e131]: "--ts-duration-press"
          - code [ref=e132]: "--ts-ease-pop"
        - paragraph [ref=e133]:
          - strong [ref=e134]: Reduced
          - text: · Pressed colour only.
      - generic [ref=e135]:
        - generic [ref=e136]:
          - generic [ref=e137]:
            - heading "Icon swap" [level=2] [ref=e138]
            - paragraph [ref=e139]: A state change swaps the icon with a small pop. The control keeps its width.
          - button "Play Icon swap" [ref=e140] [cursor=pointer]:
            - generic [ref=e141]: Play
        - generic [ref=e144]:
          - button "Copy" [ref=e145] [cursor=pointer]:
            - generic [aria-hidden] [ref=e152]:
              - generic [ref=e153]: Copy
              - generic: Copied
          - button "Save" [ref=e154] [cursor=pointer]
        - generic [ref=e161]:
          - code [ref=e162]: scale(0.5 → 1)
          - code [ref=e163]: "--ts-duration-enter"
          - code [ref=e164]: "--ts-ease-pop"
          - code [ref=e165]: "--ts-duration-basic"
          - code [ref=e166]: "--ts-ease-basic"
        - paragraph [ref=e167]:
          - strong [ref=e168]: Reduced
          - text: · Cross-fade, no scale.
      - generic [ref=e169]:
        - generic [ref=e170]:
          - generic [ref=e171]:
            - heading "Enter and exit" [level=2] [ref=e172]
            - paragraph [ref=e173]: Popups grow from their anchor and fade in. Exit is faster than enter.
          - button "Play Enter and exit" [ref=e174] [cursor=pointer]:
            - generic [ref=e175]: Play
        - generic [ref=e177]:
          - button "Actions" [expanded] [ref=e178] [cursor=pointer]
          - menu "Actions" [ref=e180]:
            - menuitem "Refund" [ref=e181] [cursor=pointer]
            - menuitem "Resend receipt" [ref=e182] [cursor=pointer]
            - menuitem "Cancel order" [ref=e183] [cursor=pointer]
        - generic [ref=e184]:
          - code [ref=e185]: scale(0.96 → 1)
          - code [ref=e186]: "--ts-duration-enter"
          - code [ref=e187]: "--ts-ease-enter"
          - code [ref=e188]: "--ts-duration-exit"
          - code [ref=e189]: "--ts-ease-exit"
        - paragraph [ref=e190]:
          - strong [ref=e191]: Reduced
          - text: · Fade only.
      - generic [ref=e192]:
        - generic [ref=e193]:
          - generic [ref=e194]:
            - heading "Sliding indicator" [level=2] [ref=e195]
            - paragraph [ref=e196]: The selection moves to the new item instead of jumping.
          - button "Play Sliding indicator" [ref=e197] [cursor=pointer]:
            - generic [ref=e198]: Play
        - radiogroup "Sliding indicator" [ref=e201]:
          - radio "Orders" [ref=e202] [cursor=pointer]
          - radio [aria-hidden]
          - radio "Returns" [checked] [ref=e203] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Payouts" [ref=e205] [cursor=pointer]
          - radio [aria-hidden]
        - generic [ref=e206]:
          - code [ref=e207]: "--ts-duration-enter"
          - code [ref=e208]: "--ts-ease-move"
        - paragraph [ref=e209]:
          - strong [ref=e210]: Reduced
          - text: · The indicator fades to its new place.
      - generic [ref=e211]:
        - generic [ref=e212]:
          - generic [ref=e213]:
            - heading "Reorder" [level=2] [ref=e214]
            - paragraph [ref=e215]: Rows slide to their new places when the order changes.
          - button "Play Reorder" [ref=e216] [cursor=pointer]:
            - generic [ref=e217]: Play
        - list [ref=e220]:
          - listitem [ref=e221]:
            - generic [ref=e222]: "1"
            - generic [ref=e223]: Zurich
            - generic [ref=e224]: Finance
          - listitem [ref=e225]:
            - generic [ref=e226]: "2"
            - generic [ref=e227]: Rio
            - generic [ref=e228]: Marketing
          - listitem [ref=e229]:
            - generic [ref=e230]: "3"
            - generic [ref=e231]: Kyoto
            - generic [ref=e232]: Support
          - listitem [ref=e233]:
            - generic [ref=e234]: "4"
            - generic [ref=e235]: Pisa
            - generic [ref=e236]: Orders
        - generic [ref=e237]:
          - code [ref=e238]: "--ts-duration-enter"
          - code [ref=e239]: "--ts-ease-move"
        - paragraph [ref=e240]:
          - strong [ref=e241]: Reduced
          - text: · Rows cross-fade in place.
      - generic [ref=e242]:
        - generic [ref=e243]:
          - generic [ref=e244]:
            - heading "Drawn marks" [level=2] [ref=e245]
            - paragraph [ref=e246]: A result mark draws itself once the decision lands.
          - button "Play Drawn marks" [ref=e247] [cursor=pointer]:
            - generic [ref=e248]: Play
        - generic [ref=e255]:
          - text: Refund SAR 779.70 to Yousef Nasser
          - generic [ref=e256]: Approved by Moe
        - generic [ref=e257]:
          - code [ref=e258]: 340ms
          - code [ref=e259]: "--ts-duration-exit"
          - code [ref=e260]: "--ts-ease-enter"
        - paragraph [ref=e261]:
          - strong [ref=e262]: Reduced
          - text: · The mark fades in, already drawn.
      - generic [ref=e263]:
        - generic [ref=e264]:
          - generic [ref=e265]:
            - heading "Rolling digits" [level=2] [ref=e266]
            - paragraph [ref=e267]: Only the digits that change roll, one after another from the end of the number.
          - button "Play Rolling digits" [ref=e268] [cursor=pointer]:
            - generic [ref=e269]: Play
        - generic [ref=e272]:
          - generic [ref=e273]:
            - generic [ref=e274]: 12,960
            - generic [ref=e277]:
              - generic [ref=e279]:
                - generic [ref=e280]: "0"
                - generic [ref=e281]: "1"
                - generic [ref=e282]: "2"
                - generic [ref=e283]: "3"
                - generic [ref=e284]: "4"
                - generic [ref=e285]: "5"
                - generic [ref=e286]: "6"
                - generic [ref=e287]: "7"
                - generic [ref=e288]: "8"
                - generic [ref=e289]: "9"
              - generic [ref=e291]:
                - generic [ref=e292]: "0"
                - generic [ref=e293]: "1"
                - generic [ref=e294]: "2"
                - generic [ref=e295]: "3"
                - generic [ref=e296]: "4"
                - generic [ref=e297]: "5"
                - generic [ref=e298]: "6"
                - generic [ref=e299]: "7"
                - generic [ref=e300]: "8"
                - generic [ref=e301]: "9"
              - generic [ref=e302]: ","
              - generic [ref=e304]:
                - generic [ref=e305]: "0"
                - generic [ref=e306]: "1"
                - generic [ref=e307]: "2"
                - generic [ref=e308]: "3"
                - generic [ref=e309]: "4"
                - generic [ref=e310]: "5"
                - generic [ref=e311]: "6"
                - generic [ref=e312]: "7"
                - generic [ref=e313]: "8"
                - generic [ref=e314]: "9"
              - generic [ref=e316]:
                - generic [ref=e317]: "0"
                - generic [ref=e318]: "1"
                - generic [ref=e319]: "2"
                - generic [ref=e320]: "3"
                - generic [ref=e321]: "4"
                - generic [ref=e322]: "5"
                - generic [ref=e323]: "6"
                - generic [ref=e324]: "7"
                - generic [ref=e325]: "8"
                - generic [ref=e326]: "9"
              - generic [ref=e328]:
                - generic [ref=e329]: "0"
                - generic [ref=e330]: "1"
                - generic [ref=e331]: "2"
                - generic [ref=e332]: "3"
                - generic [ref=e333]: "4"
                - generic [ref=e334]: "5"
                - generic [ref=e335]: "6"
                - generic [ref=e336]: "7"
                - generic [ref=e337]: "8"
                - generic [ref=e338]: "9"
          - generic [ref=e339]: SAR
        - generic [ref=e340]:
          - code [ref=e341]: 520ms
          - code [ref=e342]: "--ts-stagger"
          - code [ref=e343]: "--ts-ease-move"
        - paragraph [ref=e344]:
          - strong [ref=e345]: Reduced
          - text: · The new value fades in.
      - generic [ref=e346]:
        - generic [ref=e347]:
          - generic [ref=e348]:
            - heading "Reveal once in view" [level=2] [ref=e349]
            - paragraph [ref=e350]: Bars grow from their baseline the first time the chart scrolls into view.
          - button "Play Reveal once in view" [ref=e351] [cursor=pointer]:
            - generic [ref=e352]: Play
        - list "Revenue this week" [ref=e355]:
          - listitem [ref=e356]:
            - generic [ref=e358]:
              - text: Sun
              - generic [ref=e359]: "42"
          - listitem [ref=e360]:
            - generic [ref=e362]:
              - text: Mon
              - generic [ref=e363]: "64"
          - listitem [ref=e364]:
            - generic [ref=e366]:
              - text: Tue
              - generic [ref=e367]: "51"
          - listitem [ref=e368]:
            - generic [ref=e370]:
              - text: Wed
              - generic [ref=e371]: "88"
          - listitem [ref=e372]:
            - generic [ref=e374]:
              - text: Thu
              - generic [ref=e375]: "73"
          - listitem [ref=e376]:
            - generic [ref=e378]:
              - text: Fri
              - generic [ref=e379]: "36"
          - listitem [ref=e380]:
            - generic [ref=e382]:
              - text: Sat
              - generic [ref=e383]: "58"
        - generic [ref=e384]:
          - code [ref=e385]: scaleY(0 → 1)
          - code [ref=e386]: "--ts-duration-enter"
          - code [ref=e387]: "--ts-stagger"
          - code [ref=e388]: "--ts-ease-enter"
        - paragraph [ref=e389]:
          - strong [ref=e390]: Reduced
          - text: · Bars fade in at full size.
      - generic [ref=e391]:
        - generic [ref=e392]:
          - generic [ref=e393]:
            - heading "Content resolve" [level=2] [ref=e394]
            - paragraph [ref=e395]: The skeleton gives way to content piece by piece.
          - button "Play Content resolve" [ref=e396] [cursor=pointer]:
            - generic [ref=e397]: Play
        - generic [ref=e400]:
          - strong [ref=e403]: "Order #1044"
          - generic [ref=e404]: Yousef Nasser
          - generic [ref=e406]: 2 items · Paid
        - generic [ref=e408]:
          - code [ref=e409]: blur(4px → 0)
          - code [ref=e410]: "--ts-duration-enter"
          - code [ref=e411]: "--ts-stagger"
          - code [ref=e412]: "--ts-ease-enter"
        - paragraph [ref=e413]:
          - strong [ref=e414]: Reduced
          - text: · One fade for the whole block.
  - contentinfo [ref=e415]:
    - generic [ref=e416]:
      - generic [ref=e417]: tensquads · Design system
      - navigation "Project resources" [ref=e418]:
        - link "GitHub" [ref=e419] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e420] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e421] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e422] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e423] [cursor=pointer]:
          - /url: /foundations/motion.md
```

# Test source

```ts
  1   | import { expect, type Page, test } from "@playwright/test";
  2   | import { openPreview } from "./helpers/preview";
  3   | 
  4   | type AnimationRecord = { recipe: string; property: string; duration?: number };
  5   | declare global {
  6   | 	interface Window {
  7   | 		motionRecords: AnimationRecord[];
  8   | 	}
  9   | }
  10  | 
  11  | async function recordMotion(page: Page, fallback = false) {
  12  | 	await page.addInitScript((forceFallback) => {
  13  | 		window.motionRecords = [];
  14  | 		if (forceFallback) Object.defineProperty(document, "startViewTransition", { value: undefined });
  15  | 
  16  | 		function recipeFor(element: Element) {
  17  | 			return (
  18  | 				element.closest("[data-recipe]")?.getAttribute("data-recipe") ??
  19  | 				(element.closest(".ts-motion-popup") ? "enter" : null)
  20  | 			);
  21  | 		}
  22  | 
  23  | 		document.addEventListener("transitionrun", (event) => {
  24  | 			const recipe = event.target instanceof Element ? recipeFor(event.target) : null;
  25  | 			if (recipe && event.target instanceof Element) {
  26  | 				const animation = event.target.getAnimations().find(
  27  | 					(animation) => animation instanceof CSSTransition && animation.transitionProperty === event.propertyName,
  28  | 				);
  29  | 				window.motionRecords.push({
  30  | 					recipe,
  31  | 					property: event.propertyName,
  32  | 					duration: Number(animation?.effect?.getTiming().duration),
  33  | 				});
  34  | 			}
  35  | 		});
  36  | 		document.addEventListener("animationstart", (event) => {
  37  | 			const recipe = event.target instanceof Element ? recipeFor(event.target) : null;
  38  | 			if (recipe) window.motionRecords.push({ recipe, property: event.animationName });
  39  | 			if (event.pseudoElement.startsWith("::view-transition-group(ts-layout-")) {
  40  | 				window.motionRecords.push({ recipe: "layout", property: "view-transition" });
  41  | 			}
  42  | 		});
  43  | 
  44  | 		const animate = Element.prototype.animate;
  45  | 		Element.prototype.animate = function (frames, options) {
  46  | 			const recipe = recipeFor(this);
  47  | 			if (recipe && Array.isArray(frames)) {
  48  | 				window.motionRecords.push({
  49  | 					recipe,
  50  | 					property: Object.hasOwn(frames[0], "transform") ? "flip" : "fade",
  51  | 				});
  52  | 			}
  53  | 			return animate.call(this, frames, options);
  54  | 		};
  55  | 	}, fallback);
  56  | }
  57  | 
  58  | function effects(page: Page) {
  59  | 	return page.evaluate(() => window.motionRecords.map(({ recipe, property }) => `${recipe}:${property}`));
  60  | }
  61  | 
  62  | const motionPath = "/foundations/motion";
  63  | 
  64  | test("all nine recipes play and the menu exits with its shorter transition", async ({ page }) => {
  65  | 	await recordMotion(page);
  66  | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
  67  | 	await page.getByRole("button", { name: "Play all" }).click();
  68  | 
  69  | 	await expect(page.getByRole("menu")).toBeVisible();
  70  | 	await expect(page.getByRole("radio", { name: "Returns" })).toBeChecked();
  71  | 	await expect(page.locator('[data-recipe="reorder"] li').first()).toContainText("Zurich");
  72  | 	await expect(page.locator('[data-recipe="roll"] [aria-live]')).toHaveText("12,960");
  73  | 	await expect
  74  | 		.poll(() => effects(page))
  75  | 		.toEqual(
  76  | 			expect.arrayContaining([
  77  | 				"press:scale",
  78  | 				"swap:scale",
  79  | 				"enter:transform",
  80  | 				"layout:view-transition",
  81  | 				"draw:ts-motion-draw",
  82  | 				"roll:translate",
  83  | 				"reveal:ts-motion-grow",
  84  | 				"resolve:ts-motion-unblur",
  85  | 			]),
  86  | 		);
  87  | 
  88  | 	const popup = page.getByRole("menu");
  89  | 	const transitions = () => page.evaluate(() => window.motionRecords.filter(({ recipe }) => recipe === "enter"));
  90  | 	await expect
  91  | 		.poll(async () => (await transitions()).map(({ property }) => property).sort())
> 92  | 		.toEqual(["opacity", "transform"]);
      |    ^ Error: expect(received).toEqual(expected) // deep equality
  93  | 	const entering = await transitions();
  94  | 	expect(entering.every(({ duration }) => Number(duration) > 0)).toBe(true);
  95  | 	await popup.dispatchEvent("keydown", { key: "Escape", bubbles: true });
  96  | 	await expect.poll(async () => (await transitions()).length).toBe(entering.length * 2);
  97  | 	const exiting = (await transitions()).slice(entering.length);
  98  | 	expect(exiting.map(({ property }) => property).sort()).toEqual(entering.map(({ property }) => property).sort());
  99  | 	for (const { property, duration } of exiting) {
  100 | 		expect(duration).toBeGreaterThan(0);
  101 | 		expect(duration).toBeLessThan(Number(entering.find((entry) => entry.property === property)?.duration));
  102 | 	}
  103 | 	await expect(popup).toHaveCount(0);
  104 | });
  105 | 
  106 | test("FLIP moves the RTL indicator and keyed rows", async ({ page }) => {
  107 | 	await recordMotion(page, true);
  108 | 	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, motionPath);
  109 | 	const indicator = page.locator('[data-ts-layout-key="selection"]');
  110 | 	const before = await indicator.boundingBox();
  111 | 	await page.getByRole("radio", { name: "المرتجعات" }).click();
  112 | 	await expect(page.getByRole("radio", { name: "المرتجعات" })).toBeChecked();
  113 | 	await expect.poll(async () => (await indicator.boundingBox())?.x ?? Infinity).toBeLessThan(before?.x ?? 0);
  114 | 	await expect.poll(() => effects(page)).toEqual(expect.arrayContaining(["slide:flip"]));
  115 | });
  116 | 
  117 | test("the preview switch and system preference replace motion with fades", async ({ page }) => {
  118 | 	await recordMotion(page);
  119 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
  120 | 	const reduced = page.getByRole("switch", { name: "Reduced motion" });
  121 | 	await reduced.click();
  122 | 	await expect(reduced).toBeChecked();
  123 | 	await page.getByRole("button", { name: "Play all" }).click();
  124 | 	async function expectFades() {
  125 | 		await expect
  126 | 			.poll(() => effects(page))
  127 | 			.toEqual(
  128 | 				expect.arrayContaining([
  129 | 					"swap:opacity",
  130 | 					"enter:opacity",
  131 | 					"slide:fade",
  132 | 					"reorder:fade",
  133 | 					"draw:ts-motion-fade",
  134 | 					"roll:ts-motion-fade",
  135 | 					"reveal:ts-motion-fade",
  136 | 					"resolve:ts-motion-fade",
  137 | 				]),
  138 | 			);
  139 | 		const records = await effects(page);
  140 | 		expect(
  141 | 			records.filter((effect) =>
  142 | 				/:((scale|rotate|translate|transform|flip|view-transition|ts-motion-(draw|grow|spin|unblur)))$/.test(
  143 | 					effect,
  144 | 				),
  145 | 			),
  146 | 		).toEqual([]);
  147 | 	}
  148 | 	await expectFades();
  149 | 	await page.emulateMedia({ reducedMotion: "reduce" });
  150 | 	await page.reload();
  151 | 	await expect(reduced).toBeChecked();
  152 | 	await expect(reduced).toBeDisabled();
  153 | 	await page.getByRole("button", { name: "Play all" }).click();
  154 | 	await expectFades();
  155 | });
  156 | 
  157 | test("only changed digits roll, with one accessible value", async ({ page }) => {
  158 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
  159 | 	const rolling = page.locator(".ts-motion-rolling");
  160 | 	await expect(rolling.locator("[aria-live]")).toHaveText("12,480");
  161 | 	const result = await rolling.evaluate((element) => {
  162 | 		const cell = () => Array.from(element.querySelectorAll(".ts-motion-wheel"));
  163 | 		const previous = cell();
  164 | 		const control = element.closest("[data-recipe]")?.querySelector("button");
  165 | 		control?.click();
  166 | 		return new Promise<{ reused: boolean; delays: number[] }>((resolve) => {
  167 | 			requestAnimationFrame(() =>
  168 | 				requestAnimationFrame(() => {
  169 | 					const current = cell();
  170 | 					resolve({
  171 | 						reused: current.every((wheel, index) => wheel === previous[index]),
  172 | 						delays: element
  173 | 							.getAnimations({ subtree: true })
  174 | 							.map((animation) => Number(animation.effect?.getTiming().delay))
  175 | 							.sort((a, b) => a - b),
  176 | 					});
  177 | 				}),
  178 | 			);
  179 | 		});
  180 | 	});
  181 | 	expect(result).toEqual({ reused: true, delays: [0, 40] });
  182 | 	await expect(rolling.locator("[aria-live]")).toHaveCount(1);
  183 | 	await expect(rolling.locator("[aria-live]")).toHaveText("12,960");
  184 | 	await expect(rolling.locator(".ts-motion-wheels")).toHaveAttribute("aria-hidden", "true");
  185 | });
  186 | 
  187 | test("bars reveal only on the first scroll into view", async ({ page }) => {
  188 | 	await recordMotion(page);
  189 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
  190 | 	const chart = page.getByRole("list", { name: "Revenue this week" });
  191 | 	await expect(chart.locator("[data-ts-pending]")).toHaveCount(7);
  192 | 	await chart.scrollIntoViewIfNeeded();
```