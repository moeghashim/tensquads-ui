# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hours-grid.spec.ts >> HoursGrid en phone frame contains overflow and supports keyboard scrolling
- Location: e2e/hours-grid.spec.ts:7:2

# Error details

```
Error: Document is wider than the 390px viewport

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 390
Received:    640
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]:
    - generic [ref=f1e6]:
      - heading "When they are open" [level=2] [ref=f1e8]
      - paragraph [ref=f1e9]: Hourly coverage from 11:00 to 03:00 · highlighted window has zero local competitors
    - generic [ref=f1e11]:
      - generic [ref=f1e12]: 0 open after 01:00
      - table [ref=f1e15]:
        - caption [ref=f1e16]: Competitor opening hours
        - rowgroup [ref=f1e17]:
          - row [ref=f1e18]:
            - cell [ref=f1e19]
            - columnheader "11 :00" [ref=f1e20]:
              - text: "11"
              - generic [ref=f1e21]: :00
            - columnheader "12 :00" [ref=f1e22]:
              - text: "12"
              - generic [ref=f1e23]: :00
            - columnheader "13 :00" [ref=f1e24]:
              - text: "13"
              - generic [ref=f1e25]: :00
            - columnheader "14 :00" [ref=f1e26]:
              - text: "14"
              - generic [ref=f1e27]: :00
            - columnheader "15 :00" [ref=f1e28]:
              - text: "15"
              - generic [ref=f1e29]: :00
            - columnheader "16 :00" [ref=f1e30]:
              - text: "16"
              - generic [ref=f1e31]: :00
            - columnheader "17 :00" [ref=f1e32]:
              - text: "17"
              - generic [ref=f1e33]: :00
            - columnheader "18 :00" [ref=f1e34]:
              - text: "18"
              - generic [ref=f1e35]: :00
            - columnheader "19 :00" [ref=f1e36]:
              - text: "19"
              - generic [ref=f1e37]: :00
            - columnheader "20 :00" [ref=f1e38]:
              - text: "20"
              - generic [ref=f1e39]: :00
            - columnheader "21 :00" [ref=f1e40]:
              - text: "21"
              - generic [ref=f1e41]: :00
            - columnheader "22 :00" [ref=f1e42]:
              - text: "22"
              - generic [ref=f1e43]: :00
            - columnheader "23 :00" [ref=f1e44]:
              - text: "23"
              - generic [ref=f1e45]: :00
            - columnheader "00 :00" [ref=f1e46]:
              - text: "00"
              - generic [ref=f1e47]: :00
            - columnheader "01 :00" [ref=f1e48]:
              - text: "01"
              - generic [ref=f1e49]: :00
            - columnheader "02 :00" [ref=f1e50]:
              - text: "02"
              - generic [ref=f1e51]: :00
        - rowgroup [ref=f1e52]:
          - row [ref=f1e53]:
            - rowheader "Griddle & Co." [ref=f1e54]
            - cell "closed" [ref=f1e55]
            - cell "open" [ref=f1e58]
            - cell "open" [ref=f1e61]
            - cell "open" [ref=f1e64]
            - cell "open" [ref=f1e67]
            - cell "open" [ref=f1e70]
            - cell "open" [ref=f1e73]
            - cell "open" [ref=f1e76]
            - cell "open" [ref=f1e79]
            - cell "open" [ref=f1e82]
            - cell "open" [ref=f1e85]
            - cell "open" [ref=f1e88]
            - cell "open" [ref=f1e91]
            - cell "open" [ref=f1e94]
            - cell "closed, gap" [ref=f1e97]
            - cell "closed, gap" [ref=f1e100]
          - row [ref=f1e103]:
            - rowheader "Olaya Smash House" [ref=f1e104]
            - cell "closed" [ref=f1e105]
            - cell "closed" [ref=f1e108]
            - cell "open" [ref=f1e111]
            - cell "open" [ref=f1e114]
            - cell "open" [ref=f1e117]
            - cell "open" [ref=f1e120]
            - cell "open" [ref=f1e123]
            - cell "open" [ref=f1e126]
            - cell "open" [ref=f1e129]
            - cell "open" [ref=f1e132]
            - cell "open" [ref=f1e135]
            - cell "open" [ref=f1e138]
            - cell "open" [ref=f1e141]
            - cell "open" [ref=f1e144]
            - cell "closed, gap" [ref=f1e147]
            - cell "closed, gap" [ref=f1e150]
          - row [ref=f1e153]:
            - rowheader "Stack & Bun" [ref=f1e154]
            - cell "closed" [ref=f1e155]
            - cell "open" [ref=f1e158]
            - cell "open" [ref=f1e161]
            - cell "open" [ref=f1e164]
            - cell "open" [ref=f1e167]
            - cell "open" [ref=f1e170]
            - cell "open" [ref=f1e173]
            - cell "open" [ref=f1e176]
            - cell "open" [ref=f1e179]
            - cell "open" [ref=f1e182]
            - cell "open" [ref=f1e185]
            - cell "open" [ref=f1e188]
            - cell "open" [ref=f1e191]
            - cell "closed" [ref=f1e194]
            - cell "closed, gap" [ref=f1e197]
            - cell "closed, gap" [ref=f1e200]
          - row [ref=f1e203]:
            - rowheader "Copper Grill" [ref=f1e204]
            - cell "closed" [ref=f1e205]
            - cell "closed" [ref=f1e208]
            - cell "closed" [ref=f1e211]
            - cell "closed" [ref=f1e214]
            - cell "closed" [ref=f1e217]
            - cell "open" [ref=f1e220]
            - cell "open" [ref=f1e223]
            - cell "open" [ref=f1e226]
            - cell "open" [ref=f1e229]
            - cell "open" [ref=f1e232]
            - cell "open" [ref=f1e235]
            - cell "open" [ref=f1e238]
            - cell "open" [ref=f1e241]
            - cell "open" [ref=f1e244]
            - cell "closed, gap" [ref=f1e247]
            - cell "closed, gap" [ref=f1e250]
          - row [ref=f1e253]:
            - rowheader "Lane 9 Burgers" [ref=f1e254]
            - cell "closed" [ref=f1e255]
            - cell "open" [ref=f1e258]
            - cell "open" [ref=f1e261]
            - cell "open" [ref=f1e264]
            - cell "open" [ref=f1e267]
            - cell "open" [ref=f1e270]
            - cell "open" [ref=f1e273]
            - cell "open" [ref=f1e276]
            - cell "open" [ref=f1e279]
            - cell "open" [ref=f1e282]
            - cell "open" [ref=f1e285]
            - cell "open" [ref=f1e288]
            - cell "open" [ref=f1e291]
            - cell "closed" [ref=f1e294]
            - cell "closed, gap" [ref=f1e297]
            - cell "closed, gap" [ref=f1e300]
          - row [ref=f1e303]:
            - rowheader "Cedar Patty" [ref=f1e304]
            - cell "closed" [ref=f1e305]
            - cell "closed" [ref=f1e308]
            - cell "open" [ref=f1e311]
            - cell "open" [ref=f1e314]
            - cell "open" [ref=f1e317]
            - cell "open" [ref=f1e320]
            - cell "open" [ref=f1e323]
            - cell "open" [ref=f1e326]
            - cell "open" [ref=f1e329]
            - cell "open" [ref=f1e332]
            - cell "open" [ref=f1e335]
            - cell "open" [ref=f1e338]
            - cell "open" [ref=f1e341]
            - cell "open" [ref=f1e344]
            - cell "closed, gap" [ref=f1e347]
            - cell "closed, gap" [ref=f1e350]
          - row [ref=f1e353]:
            - rowheader "Your spot" [ref=f1e354]
            - cell "closed" [ref=f1e355]
            - cell "closed" [ref=f1e358]
            - cell "closed" [ref=f1e361]
            - cell "closed" [ref=f1e364]
            - cell "closed" [ref=f1e367]
            - cell "closed" [ref=f1e370]
            - cell "closed" [ref=f1e373]
            - cell "open" [ref=f1e376]
            - cell "open" [ref=f1e379]
            - cell "open" [ref=f1e382]
            - cell "open" [ref=f1e385]
            - cell "open" [ref=f1e388]
            - cell "open" [ref=f1e391]
            - cell "open" [ref=f1e394]
            - cell "open" [ref=f1e397]
            - cell "open" [ref=f1e400]
  - generic [ref=f1e403]:
    - generic [ref=f1e405]:
      - heading "Split shifts" [level=2] [ref=f1e407]
      - paragraph [ref=f1e408]: Example without a highlighted row or gap
    - table [ref=f1e412]:
      - caption [ref=f1e413]: Daily shift coverage
      - rowgroup [ref=f1e414]:
        - row [ref=f1e415]:
          - cell [ref=f1e416]
          - columnheader "11 :00" [ref=f1e417]:
            - text: "11"
            - generic [ref=f1e418]: :00
          - columnheader "12 :00" [ref=f1e419]:
            - text: "12"
            - generic [ref=f1e420]: :00
          - columnheader "13 :00" [ref=f1e421]:
            - text: "13"
            - generic [ref=f1e422]: :00
          - columnheader "14 :00" [ref=f1e423]:
            - text: "14"
            - generic [ref=f1e424]: :00
          - columnheader "15 :00" [ref=f1e425]:
            - text: "15"
            - generic [ref=f1e426]: :00
          - columnheader "16 :00" [ref=f1e427]:
            - text: "16"
            - generic [ref=f1e428]: :00
          - columnheader "17 :00" [ref=f1e429]:
            - text: "17"
            - generic [ref=f1e430]: :00
          - columnheader "18 :00" [ref=f1e431]:
            - text: "18"
            - generic [ref=f1e432]: :00
          - columnheader "19 :00" [ref=f1e433]:
            - text: "19"
            - generic [ref=f1e434]: :00
          - columnheader "20 :00" [ref=f1e435]:
            - text: "20"
            - generic [ref=f1e436]: :00
          - columnheader "21 :00" [ref=f1e437]:
            - text: "21"
            - generic [ref=f1e438]: :00
          - columnheader "22 :00" [ref=f1e439]:
            - text: "22"
            - generic [ref=f1e440]: :00
          - columnheader "23 :00" [ref=f1e441]:
            - text: "23"
            - generic [ref=f1e442]: :00
      - rowgroup [ref=f1e443]:
        - row [ref=f1e444]:
          - rowheader "Griddle & Co." [ref=f1e445]
          - cell "closed" [ref=f1e446]
          - cell "open" [ref=f1e449]
          - cell "open" [ref=f1e452]
          - cell "open" [ref=f1e455]
          - cell "closed" [ref=f1e458]
          - cell "closed" [ref=f1e461]
          - cell "closed" [ref=f1e464]
          - cell "open" [ref=f1e467]
          - cell "open" [ref=f1e470]
          - cell "open" [ref=f1e473]
          - cell "open" [ref=f1e476]
          - cell "open" [ref=f1e479]
          - cell "closed" [ref=f1e482]
        - row [ref=f1e485]:
          - rowheader "Copper Grill" [ref=f1e486]
          - cell "closed" [ref=f1e487]
          - cell "closed" [ref=f1e490]
          - cell "closed" [ref=f1e493]
          - cell "closed" [ref=f1e496]
          - cell "closed" [ref=f1e499]
          - cell "open" [ref=f1e502]
          - cell "open" [ref=f1e505]
          - cell "open" [ref=f1e508]
          - cell "open" [ref=f1e511]
          - cell "open" [ref=f1e514]
          - cell "open" [ref=f1e517]
          - cell "open" [ref=f1e520]
          - cell "closed" [ref=f1e523]
  - region "OpenUI fixture" [ref=f1e526]:
    - generic [ref=f1e529]:
      - generic [ref=f1e530]: 0 open after 01:00
      - table [ref=f1e533]:
        - caption [ref=f1e534]: Competitor opening hours
        - rowgroup [ref=f1e535]:
          - row [ref=f1e536]:
            - cell [ref=f1e537]
            - columnheader "11 :00" [ref=f1e538]:
              - text: "11"
              - generic [ref=f1e539]: :00
            - columnheader "12 :00" [ref=f1e540]:
              - text: "12"
              - generic [ref=f1e541]: :00
            - columnheader "13 :00" [ref=f1e542]:
              - text: "13"
              - generic [ref=f1e543]: :00
            - columnheader "14 :00" [ref=f1e544]:
              - text: "14"
              - generic [ref=f1e545]: :00
            - columnheader "15 :00" [ref=f1e546]:
              - text: "15"
              - generic [ref=f1e547]: :00
            - columnheader "16 :00" [ref=f1e548]:
              - text: "16"
              - generic [ref=f1e549]: :00
            - columnheader "17 :00" [ref=f1e550]:
              - text: "17"
              - generic [ref=f1e551]: :00
            - columnheader "18 :00" [ref=f1e552]:
              - text: "18"
              - generic [ref=f1e553]: :00
            - columnheader "19 :00" [ref=f1e554]:
              - text: "19"
              - generic [ref=f1e555]: :00
            - columnheader "20 :00" [ref=f1e556]:
              - text: "20"
              - generic [ref=f1e557]: :00
            - columnheader "21 :00" [ref=f1e558]:
              - text: "21"
              - generic [ref=f1e559]: :00
            - columnheader "22 :00" [ref=f1e560]:
              - text: "22"
              - generic [ref=f1e561]: :00
            - columnheader "23 :00" [ref=f1e562]:
              - text: "23"
              - generic [ref=f1e563]: :00
            - columnheader "00 :00" [ref=f1e564]:
              - text: "00"
              - generic [ref=f1e565]: :00
            - columnheader "01 :00" [ref=f1e566]:
              - text: "01"
              - generic [ref=f1e567]: :00
            - columnheader "02 :00" [ref=f1e568]:
              - text: "02"
              - generic [ref=f1e569]: :00
        - rowgroup [ref=f1e570]:
          - row [ref=f1e571]:
            - rowheader "Griddle & Co." [ref=f1e572]
            - cell "closed" [ref=f1e573]
            - cell "open" [ref=f1e576]
            - cell "open" [ref=f1e579]
            - cell "open" [ref=f1e582]
            - cell "open" [ref=f1e585]
            - cell "open" [ref=f1e588]
            - cell "open" [ref=f1e591]
            - cell "open" [ref=f1e594]
            - cell "open" [ref=f1e597]
            - cell "open" [ref=f1e600]
            - cell "open" [ref=f1e603]
            - cell "open" [ref=f1e606]
            - cell "open" [ref=f1e609]
            - cell "open" [ref=f1e612]
            - cell "closed, gap" [ref=f1e615]
            - cell "closed, gap" [ref=f1e618]
          - row [ref=f1e621]:
            - rowheader "Olaya Smash House" [ref=f1e622]
            - cell "closed" [ref=f1e623]
            - cell "closed" [ref=f1e626]
            - cell "open" [ref=f1e629]
            - cell "open" [ref=f1e632]
            - cell "open" [ref=f1e635]
            - cell "open" [ref=f1e638]
            - cell "open" [ref=f1e641]
            - cell "open" [ref=f1e644]
            - cell "open" [ref=f1e647]
            - cell "open" [ref=f1e650]
            - cell "open" [ref=f1e653]
            - cell "open" [ref=f1e656]
            - cell "open" [ref=f1e659]
            - cell "open" [ref=f1e662]
            - cell "closed, gap" [ref=f1e665]
            - cell "closed, gap" [ref=f1e668]
          - row [ref=f1e671]:
            - rowheader "Stack & Bun" [ref=f1e672]
            - cell "closed" [ref=f1e673]
            - cell "open" [ref=f1e676]
            - cell "open" [ref=f1e679]
            - cell "open" [ref=f1e682]
            - cell "open" [ref=f1e685]
            - cell "open" [ref=f1e688]
            - cell "open" [ref=f1e691]
            - cell "open" [ref=f1e694]
            - cell "open" [ref=f1e697]
            - cell "open" [ref=f1e700]
            - cell "open" [ref=f1e703]
            - cell "open" [ref=f1e706]
            - cell "open" [ref=f1e709]
            - cell "closed" [ref=f1e712]
            - cell "closed, gap" [ref=f1e715]
            - cell "closed, gap" [ref=f1e718]
          - row [ref=f1e721]:
            - rowheader "Copper Grill" [ref=f1e722]
            - cell "closed" [ref=f1e723]
            - cell "closed" [ref=f1e726]
            - cell "closed" [ref=f1e729]
            - cell "closed" [ref=f1e732]
            - cell "closed" [ref=f1e735]
            - cell "open" [ref=f1e738]
            - cell "open" [ref=f1e741]
            - cell "open" [ref=f1e744]
            - cell "open" [ref=f1e747]
            - cell "open" [ref=f1e750]
            - cell "open" [ref=f1e753]
            - cell "open" [ref=f1e756]
            - cell "open" [ref=f1e759]
            - cell "open" [ref=f1e762]
            - cell "closed, gap" [ref=f1e765]
            - cell "closed, gap" [ref=f1e768]
          - row [ref=f1e771]:
            - rowheader "Lane 9 Burgers" [ref=f1e772]
            - cell "closed" [ref=f1e773]
            - cell "open" [ref=f1e776]
            - cell "open" [ref=f1e779]
            - cell "open" [ref=f1e782]
            - cell "open" [ref=f1e785]
            - cell "open" [ref=f1e788]
            - cell "open" [ref=f1e791]
            - cell "open" [ref=f1e794]
            - cell "open" [ref=f1e797]
            - cell "open" [ref=f1e800]
            - cell "open" [ref=f1e803]
            - cell "open" [ref=f1e806]
            - cell "open" [ref=f1e809]
            - cell "closed" [ref=f1e812]
            - cell "closed, gap" [ref=f1e815]
            - cell "closed, gap" [ref=f1e818]
          - row [ref=f1e821]:
            - rowheader "Cedar Patty" [ref=f1e822]
            - cell "closed" [ref=f1e823]
            - cell "closed" [ref=f1e826]
            - cell "open" [ref=f1e829]
            - cell "open" [ref=f1e832]
            - cell "open" [ref=f1e835]
            - cell "open" [ref=f1e838]
            - cell "open" [ref=f1e841]
            - cell "open" [ref=f1e844]
            - cell "open" [ref=f1e847]
            - cell "open" [ref=f1e850]
            - cell "open" [ref=f1e853]
            - cell "open" [ref=f1e856]
            - cell "open" [ref=f1e859]
            - cell "open" [ref=f1e862]
            - cell "closed, gap" [ref=f1e865]
            - cell "closed, gap" [ref=f1e868]
          - row [ref=f1e871]:
            - rowheader "Your spot" [ref=f1e872]
            - cell "closed" [ref=f1e873]
            - cell "closed" [ref=f1e876]
            - cell "closed" [ref=f1e879]
            - cell "closed" [ref=f1e882]
            - cell "closed" [ref=f1e885]
            - cell "closed" [ref=f1e888]
            - cell "closed" [ref=f1e891]
            - cell "open" [ref=f1e894]
            - cell "open" [ref=f1e897]
            - cell "open" [ref=f1e900]
            - cell "open" [ref=f1e903]
            - cell "open" [ref=f1e906]
            - cell "open" [ref=f1e909]
            - cell "open" [ref=f1e912]
            - cell "open" [ref=f1e915]
            - cell "open" [ref=f1e918]
```

# Test source

```ts
  39  | 	if ((await docsRoot.count()) > 0) {
  40  | 		await expect.poll(() => inlineEdges(docsRoot), { message: `DocsLayout on ${context}` }).toEqual(fullEdges);
  41  | 		const variant = await docsRoot.getAttribute("data-layout-variant");
  42  | 		const sidebar = docsRoot.locator(":scope > .sl-sidebar");
  43  | 		const rail = docsRoot.locator(":scope > .sl-rail");
  44  | 		if (width >= 1024) {
  45  | 			await expect(sidebar, `Sidebar visible on ${context}`).toBeVisible();
  46  | 			const sideEdges = await inlineEdges(sidebar);
  47  | 			expect(sideEdges.start, `Sidebar start on ${context}`).toBe(fullEdges.start);
  48  | 			expect(Math.round(Math.abs(sideEdges.end - sideEdges.start)), `Sidebar width on ${context}`).toBe(248);
  49  | 			if (width >= 1280 && variant === "article") {
  50  | 				await expect(rail, `Rail visible on ${context}`).toBeVisible();
  51  | 				const railEdges = await inlineEdges(rail);
  52  | 				expect(railEdges.end, `Rail end on ${context}`).toBe(fullEdges.end);
  53  | 				expect(Math.round(Math.abs(railEdges.end - railEdges.start)), `Rail width on ${context}`).toBe(240);
  54  | 				const mainEdges = await inlineEdges(main);
  55  | 				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(
  56  | 					width - 248 - 240,
  57  | 				);
  58  | 			} else {
  59  | 				if (variant === "article") await expect(rail, `Rail hidden on ${context}`).toBeHidden();
  60  | 				const mainEdges = await inlineEdges(main);
  61  | 				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(width - 248);
  62  | 			}
  63  | 		} else {
  64  | 			await expect(sidebar, `Sidebar hidden on ${context}`).toBeHidden();
  65  | 			await expect.poll(() => inlineEdges(main), { message: `Mobile main on ${context}` }).toEqual(fullEdges);
  66  | 		}
  67  | 		return;
  68  | 	}
  69  | 
  70  | 	if ((await main.getAttribute("data-layout")) === "full") {
  71  | 		await expect.poll(() => inlineEdges(main), { message: `Full-width main on ${context}` }).toEqual(fullEdges);
  72  | 		const expectedGutter = width >= 1024 ? "24px" : "16px";
  73  | 		const padding = await main.evaluate((element) => {
  74  | 			const style = getComputedStyle(element);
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
> 139 | 	expect(dimensions.content, `Document is wider than the ${dimensions.viewport}px viewport`).toBeLessThanOrEqual(
      |                                                                                             ^ Error: Document is wider than the 390px viewport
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
  175 | 	expect(results.violations).toEqual([]);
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