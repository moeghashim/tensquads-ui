import { expect, type Page, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

type AnimationRecord = { recipe: string; property: string; duration?: number };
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
				element.closest("[data-curve]")?.getAttribute("data-curve") ??
				(element.closest(".ts-motion-popup") ? "enter" : null)
			);
		}

		document.addEventListener("transitionrun", (event) => {
			const recipe = event.target instanceof Element ? recipeFor(event.target) : null;
			if (recipe && event.target instanceof Element) {
				const animation = event.target
					.getAnimations()
					.find(
						(animation) =>
							animation instanceof CSSTransition && animation.transitionProperty === event.propertyName,
					);
				if (!animation) return;
				window.motionRecords.push({
					recipe,
					property: event.propertyName,
					duration: Number(animation.effect?.getTiming().duration),
				});
			}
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
	const transitions = () => page.evaluate(() => window.motionRecords.filter(({ recipe }) => recipe === "enter"));
	await expect
		.poll(async () => (await transitions()).map(({ property }) => property).sort())
		.toEqual(["opacity", "transform"]);
	const entering = await transitions();
	expect(entering.every(({ duration }) => Number(duration) > 0)).toBe(true);
	await popup.dispatchEvent("keydown", { key: "Escape", bubbles: true });
	await expect.poll(async () => (await transitions()).length).toBe(entering.length * 2);
	const exiting = (await transitions()).slice(entering.length);
	expect(exiting.map(({ property }) => property).sort()).toEqual(entering.map(({ property }) => property).sort());
	for (const { property, duration } of exiting) {
		expect(duration).toBeGreaterThan(0);
		expect(duration).toBeLessThan(Number(entering.find((entry) => entry.property === property)?.duration));
	}
	await expect(popup).toHaveCount(0);
});

test("FLIP moves the RTL indicator and keyed rows", async ({ page }) => {
	await recordMotion(page, true);
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, motionPath);
	const indicator = page.locator('[data-ts-layout-key="selection"]');
	const before = await indicator.boundingBox();
	await page.getByRole("radio", { name: "المرتجعات" }).click();
	await expect(page.getByRole("radio", { name: "المرتجعات" })).toBeChecked();
	await expect.poll(async () => (await indicator.boundingBox())?.x ?? Infinity).toBeLessThan(before?.x ?? 0);
	await expect.poll(() => effects(page)).toEqual(expect.arrayContaining(["slide:flip"]));
});

test("the preview switch and system preference replace motion with fades", async ({ page }) => {
	await recordMotion(page);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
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
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(reduced).toBeChecked();
	await expect(reduced).toBeDisabled();
	await page.getByRole("button", { name: "Play all" }).click();
	await expectFades();
});

test("only changed digits roll, with one accessible value", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
	const rolling = page.locator(".ts-motion-rolling");
	await expect(rolling.locator("[aria-live]")).toHaveText("12,480");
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
	await expect(rolling.locator("[aria-live]")).toHaveText("12,960");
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

test("Motion and Credits links and Markdown twins work", async ({ page, request }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/foundations");
	await page.getByRole("link", { name: /^Motion / }).click();
	await expect(page.locator("[data-recipe]")).toHaveCount(9);
	const chart = page.locator('[data-recipe="reveal"]');
	await chart.scrollIntoViewIfNeeded();
	await expect(chart.locator("[data-ts-play]")).toHaveCount(7);
	await page.getByRole("contentinfo").getByRole("link", { name: "Credits" }).click();
	await expect(page).toHaveURL(/locale=en.*theme=light.*#credits/);
	const section = page.getByRole("region", { name: "Credits" });
	await expect(section.getByRole("link")).toHaveText(["UI SDK", "Agent-UI", "OpenUI", "UI Stacks", "Signalt's table"]);
	const markdown = await request.get(`${motionPath}.md?locale=en`);
	const body = await markdown.text();
	expect(body).toContain("## Rolling digits");
	expect(body).toContain("## Motion Engine v2 recipes");
	for (const name of ["snappy", "smooth", "bouncy", "gentle"]) {
		expect(body).toContain(`--ts-spring-${name}`);
		expect(body).toContain(`--ts-duration-spring-${name}`);
	}
	const markdownAr = await request.get(`${motionPath}.md?locale=ar`);
	const arabic = await markdownAr.text();
	expect(arabic).toContain("## الأرقام الدوّارة");
	expect(arabic).toContain("## مختبر الحركة");
});

test("Motion Lab compares the selected spring at the chosen speed and fades under reduced motion", async ({ page }) => {
	await recordMotion(page);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
	const lab = page.locator("#motion-lab");
	const slow = page.getByRole("button", { name: "0.25×", exact: true });
	await slow.click();
	await expect(slow).toHaveAttribute("aria-pressed", "true");
	await expect(lab).toHaveAttribute("data-speed", "0.25");
	const gentle = lab.getByRole("button", { name: /Gentle/ });
	await gentle.click();
	await expect(gentle).toHaveAttribute("aria-pressed", "true");
	await lab.getByRole("button", { name: "Run comparison" }).click();
	const lane = lab.locator('[data-curve="gentle"]');
	await expect
		.poll(() => lane.evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.effect?.getTiming().duration)))
		.toContain(636 * 4);
	await page.getByRole("switch", { name: "Reduced motion" }).click();
	await lab.getByRole("button", { name: "Reverse comparison" }).click();
	await expect
		.poll(() => effects(page))
		.toEqual(expect.arrayContaining(["gentle:ts-motion-fade", "bezier:ts-motion-fade"]));
	await expect(lab.locator("[data-end]")).toHaveAttribute("data-end", "false");
	await expect
		.poll(() => lane.evaluate((el) => el.getAnimations({ subtree: true }).some((a) => a instanceof CSSTransition)))
		.toBe(false);
});

test("Motion Lab exercises streamed replies, squadmates and overlays", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, motionPath);
	const lab = page.locator("#motion-lab");
	await lab.getByRole("button", { name: "Add reply block" }).click();
	await expect(lab.getByText(/report includes paid orders/)).toBeVisible();
	await lab.getByRole("button", { name: "Finish work" }).click();
	await expect(lab.locator('[data-state="done"]')).toBeVisible();
	await lab.getByRole("button", { name: "Open drawer" }).click();
	await expect(page.getByRole("dialog")).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(page.getByRole("dialog")).toBeHidden();
	await lab.getByRole("button", { name: "Show three notices" }).click();
	await expect(page.locator('[data-slot="toast"]')).toHaveCount(3);
});
