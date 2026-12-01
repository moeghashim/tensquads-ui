import { expect, type Page, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

type AnimationRecord = { recipe: string; property: string };
declare global {
	interface Window {
		motionRecords: AnimationRecord[];
	}
}

async function recordMotion(page: Page, fallback = false) {
	await page.addInitScript((forceFallback) => {
		window.motionRecords = [];
		if (forceFallback) Object.defineProperty(document, "startViewTransition", { value: undefined });

		function recipeFor(element: Element) {
			return (
				element.closest("[data-recipe]")?.getAttribute("data-recipe") ??
				(element.closest(".ts-motion-popup") ? "enter" : null)
			);
		}

		document.addEventListener("transitionrun", (event) => {
			const recipe = event.target instanceof Element ? recipeFor(event.target) : null;
			if (recipe) window.motionRecords.push({ recipe, property: event.propertyName });
		});
		document.addEventListener("animationstart", (event) => {
			const recipe = event.target instanceof Element ? recipeFor(event.target) : null;
			if (recipe) window.motionRecords.push({ recipe, property: event.animationName });
			if (event.pseudoElement.startsWith("::view-transition-group(ts-layout-")) {
				window.motionRecords.push({ recipe: "layout", property: "view-transition" });
			}
		});

		const animate = Element.prototype.animate;
		Element.prototype.animate = function (frames, options) {
			const recipe = recipeFor(this);
			if (recipe && Array.isArray(frames)) {
				window.motionRecords.push({
					recipe,
					property: Object.hasOwn(frames[0], "transform") ? "flip" : "fade",
				});
			}
			return animate.call(this, frames, options);
		};
	}, fallback);
}

function effects(page: Page) {
	return page.evaluate(() => window.motionRecords.map(({ recipe, property }) => `${recipe}:${property}`));
}

const motionPath = "/foundations/motion";

test("all nine recipes play and the menu exits with its shorter transition", async ({ page }) => {
	await recordMotion(page);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
	await page.getByRole("button", { name: "Play all" }).click();

	await expect(page.getByRole("menu")).toBeVisible();
	await expect(page.getByRole("radio", { name: "Returns" })).toBeChecked();
	await expect(page.locator('[data-recipe="reorder"] li').first()).toContainText("Zurich");
	await expect(page.locator('[data-recipe="roll"] [aria-live]')).toHaveText("12,960");
	await expect
		.poll(() => effects(page))
		.toEqual(
			expect.arrayContaining([
				"press:scale",
				"swap:scale",
				"enter:transform",
				"layout:view-transition",
				"draw:ts-motion-draw",
				"roll:translate",
				"reveal:ts-motion-grow",
				"resolve:ts-motion-unblur",
			]),
		);

	const popup = page.getByRole("menu");
	expect(await popup.evaluate((element) => getComputedStyle(element).transitionDuration)).toBe("0.24s, 0.24s");
	const exitDuration = await popup.evaluate(
		(element) =>
			new Promise<string>((resolve) => {
				element.addEventListener("transitionrun", () => resolve(getComputedStyle(element).transitionDuration), {
					once: true,
				});
				element.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
			}),
	);
	expect(exitDuration.split(", ").every((duration) => duration === "0.12s")).toBe(true);
	await expect(popup).toHaveCount(0);
});

test("FLIP moves the RTL indicator and keyed rows", async ({ page }) => {
	await recordMotion(page, true);
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "dark" }, motionPath);
	const indicator = page.locator('[data-ts-layout-key="selection"]');
	const before = await indicator.boundingBox();
	await page.getByRole("radio", { name: "المرتجعات" }).click();
	await expect(page.getByRole("radio", { name: "المرتجعات" })).toBeChecked();
	await expect.poll(async () => (await indicator.boundingBox())?.x ?? Infinity).toBeLessThan(before?.x ?? 0);
	await page.getByRole("button", { name: "تشغيل إعادة الترتيب" }).click();
	await expect(page.locator('[data-recipe="reorder"] li').first()).toContainText("زيورخ");
	await expect.poll(() => effects(page)).toEqual(expect.arrayContaining(["slide:flip", "reorder:flip"]));
});

test("the preview switch and system preference replace motion with fades", async ({ page }) => {
	await recordMotion(page);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "dark" }, motionPath);
	const reduced = page.getByRole("switch", { name: "Reduced motion" });
	await reduced.click();
	await expect(reduced).toBeChecked();
	await page.getByRole("button", { name: "Play all" }).click();
	async function expectFades() {
		await expect
			.poll(() => effects(page))
			.toEqual(
				expect.arrayContaining([
					"swap:opacity",
					"enter:opacity",
					"slide:fade",
					"reorder:fade",
					"draw:ts-motion-fade",
					"roll:ts-motion-fade",
					"reveal:ts-motion-fade",
					"resolve:ts-motion-fade",
				]),
			);
		const records = await effects(page);
		expect(
			records.filter((effect) =>
				/:((scale|rotate|translate|transform|flip|view-transition|ts-motion-(draw|grow|spin|unblur)))$/.test(
					effect,
				),
			),
		).toEqual([]);
	}
	await expectFades();
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.reload();
	await expect(reduced).toBeChecked();
	await expect(reduced).toBeDisabled();
	await page.getByRole("button", { name: "Play all" }).click();
	await expectFades();
});

test("only changed Arabic-Indic digits roll, with one accessible value", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, motionPath);
	const rolling = page.locator(".ts-motion-rolling");
	await expect(rolling.locator("[aria-live]")).toHaveText("١٢٬٤٨٠");
	const result = await rolling.evaluate((element) => {
		const cell = () => Array.from(element.querySelectorAll(".ts-motion-wheel"));
		const previous = cell();
		const control = element.closest("[data-recipe]")?.querySelector("button");
		control?.click();
		return new Promise<{ reused: boolean; delays: number[] }>((resolve) => {
			requestAnimationFrame(() =>
				requestAnimationFrame(() => {
					const current = cell();
					resolve({
						reused: current.every((wheel, index) => wheel === previous[index]),
						delays: element
							.getAnimations({ subtree: true })
							.map((animation) => Number(animation.effect?.getTiming().delay))
							.sort((a, b) => a - b),
					});
				}),
			);
		});
	});
	expect(result).toEqual({ reused: true, delays: [0, 40] });
	await expect(rolling.locator("[aria-live]")).toHaveCount(1);
	await expect(rolling.locator("[aria-live]")).toHaveText("١٢٬٩٦٠");
	await expect(rolling.locator(".ts-motion-wheels")).toHaveAttribute("aria-hidden", "true");
});

test("bars reveal only on the first scroll into view", async ({ page }) => {
	await recordMotion(page);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
	const chart = page.getByRole("list", { name: "Revenue this week" });
	await expect(chart.locator("[data-ts-pending]")).toHaveCount(7);
	await chart.scrollIntoViewIfNeeded();
	await expect
		.poll(async () => (await effects(page)).filter((event) => event === "reveal:ts-motion-grow"))
		.toHaveLength(7);
	await page.getByRole("heading", { name: "Motion", exact: true }).scrollIntoViewIfNeeded();
	await chart.scrollIntoViewIfNeeded();
	await expect(chart.locator("[data-ts-pending]")).toHaveCount(0);
	expect((await effects(page)).filter((event) => event === "reveal:ts-motion-grow")).toHaveLength(7);
});

for (const locale of ["en", "ar"] as const) {
	for (const theme of ["light", "dark"] as const) {
		test(`Motion and Credits render in ${locale} and ${theme}`, async ({ page, request }, testInfo) => {
			const direction = locale === "ar" ? "rtl" : "ltr";
			await openPreview(page, { locale, direction, theme }, "/foundations");
			await page.getByRole("link", { name: locale === "ar" ? /^الحركة / : /^Motion / }).click();
			await expect(page.locator("[data-recipe]")).toHaveCount(9);
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
			const chart = page.locator('[data-recipe="reveal"]');
			await chart.scrollIntoViewIfNeeded();
			await expect(chart.locator("[data-ts-play]")).toHaveCount(7);
			await capturePreviewScreenshots(page, testInfo, `motion-${locale}-${theme}`);
			const title = locale === "ar" ? "شكر وتقدير" : "Credits";
			await page.getByRole("contentinfo").getByRole("link", { name: title }).click();
			await expect(page).toHaveURL(new RegExp(`locale=${locale}.*theme=${theme}.*#credits`));
			const section = page.getByRole("region", { name: title });
			await expect(section.getByRole("link")).toHaveText(["UI SDK", "Agent-UI", "OpenUI", "UI Stacks"]);
			await section.screenshot({path: `~/.no-mistakes/evidence/01M8R75EBVHYSD9XJSVPT3XSF9/screenshots/credits-${locale}-${theme}.png`});
			const markdown = await request.get(`${motionPath}.md?locale=${locale}`);
			expect(await markdown.text()).toContain(locale === "ar" ? "## الأرقام الدوّارة" : "## Rolling digits");
		});
	}
}

test("rapid layout actions preserve final selection and stop when system motion is reduced", async ({ page }) => {
 await openPreview(page, {locale:"en", direction:"ltr", theme:"light"}, motionPath);
 await page.getByRole("button", {name:"Play Reorder", exact:true}).evaluate(button => { for(let i=0;i<5;i++) (button as HTMLButtonElement).click(); });
 await expect(page.locator('[data-recipe="reorder"] li').first()).toContainText("Zurich");
 await page.getByRole("radio", {name:"Payouts", exact:true}).click();
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(page.getByRole("radio", {name:"Payouts", exact:true})).toBeChecked();
 await expect(page.getByRole("switch", {name:"Reduced motion"})).toBeDisabled();
 await expect.poll(() => page.locator('html').getAttribute('data-ts-layout-transition')).toBe(null);
 await expect.poll(() => page.locator('.motion-recipes__grid').evaluate(e => e.getAnimations({subtree:true}).filter(a => a.playState === 'running').length)).toBe(0);
});

for (const locale of ["en", "ar"] as const) {
 test(`digit updates retain place identity through carry and fewer digits in ${locale}`, async ({page}) => {
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme:'light'},motionPath);
  const rolling=page.locator('.ts-motion-rolling');
  const button=page.locator('[data-recipe="roll"] button');
  const expected=locale==='ar'?['١٢٬٩٦٠','١٣٬١٠٥','٩٬٨٧٠','١٢٬٤٨٠']:['12,960','13,105','9,870','12,480'];
  for(const value of expected){
   await button.click();
   await expect(rolling.locator('[aria-live]')).toHaveText(value);
   await expect(rolling.locator('[aria-live]')).toHaveCount(1);
   await expect.poll(()=>rolling.locator('.ts-motion-wheels').evaluate(e => Array.from(e.querySelectorAll('.ts-motion-wheel > span')).map(w => {const r=w.parentElement!.getBoundingClientRect();return Array.from(w.children).find(c => {const b=c.getBoundingClientRect(); return Math.abs(b.top-r.top)<1;})?.textContent ?? '?';}).join(''))).toBe(value.replace(/[,٬]/g,''));
  }
 });
}

test("icon swap keeps button width and content resolves after its busy skeleton", async ({page}) => {
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},motionPath);
 const copy=page.getByRole('button',{name:'Copy',exact:true});
 const width=(await copy.boundingBox())!.width;
 await copy.click();
 const copied=page.getByRole('button',{name:'Copied',exact:true});
 await expect(copied).toBeVisible();
 expect((await copied.boundingBox())!.width).toBe(width);
 const resolve=page.locator('[data-recipe="resolve"]');
 await resolve.getByRole('button',{name:'Play Content resolve'}).click();
 await expect(resolve.locator('[aria-busy]')).toHaveAttribute('aria-busy','true');
 await expect(resolve.locator('[data-ts-content]').first()).toBeHidden();
 await expect(resolve.locator('[aria-busy]')).toHaveAttribute('aria-busy','false');
 await expect(resolve.getByText('Yousef Nasser',{exact:true})).toBeVisible();
});
