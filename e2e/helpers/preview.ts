import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

export type InlineEdges = { start: number; end: number };

export function inlineEdges(locator: Locator): Promise<InlineEdges> {
	return locator.evaluate((element) => {
		const { left, right } = element.getBoundingClientRect();
		return getComputedStyle(element).direction === "rtl" ? { start: right, end: left } : { start: left, end: right };
	});
}

export async function expectSharedInlineEdges(
	page: Page,
	path: string,
	width: number,
	direction: PreviewDirection,
	expected: InlineEdges,
) {
	const builder = path === "/nodes" || path.startsWith("/nodes/");
	const main = page.getByRole("main");
	const frame = builder
		? main.locator(".builder-header")
		: path.startsWith("/templates/")
			? page.locator(".template-preview")
			: main;
	const context = `${path}, ${width}px, ${direction}`;
	if (builder) {
		await expect(page.locator(".site-header"), `No site header on ${context}`).toHaveCount(0);
		await expect
			.poll(async () => (await main.locator(".builder-header").boundingBox())?.width, {
				message: context,
			})
			.toBe(width);
		expect((await main.boundingBox())?.width, `Canvas on ${context}`).toBe(width);
	} else {
		await expect.poll(() => inlineEdges(frame), { message: context }).toEqual(expected);
		expect(await inlineEdges(page.locator(".site-header__inner")), `Header on ${context}`).toEqual(expected);
		expect(await inlineEdges(page.locator(".site-footer__inner")), `Footer on ${context}`).toEqual(expected);
	}
}

export type PreviewDirection = "ltr" | "rtl";
export type PreviewLocale = "en" | "ar";
export type PreviewTheme = "light" | "dark";
export type PreviewState = {
	locale: PreviewLocale;
	direction: PreviewDirection;
	theme: PreviewTheme;
};

export async function openPreview(page: Page, state: PreviewState, route = "/") {
	const query = new URLSearchParams({ locale: state.locale, dir: state.direction, theme: state.theme });
	await page.goto(`${route}?${query.toString()}`);
	await page.evaluate(() => document.fonts.ready);
	await expect(page.locator("html")).toHaveAttribute("lang", state.locale);
	await expect(page.locator("html")).toHaveAttribute("dir", state.direction);
	await expect(page.locator("html")).toHaveAttribute("data-theme", state.theme);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

export async function capturePreviewScreenshots(
	page: Page,
	testInfo: TestInfo,
	name: string,
	widths: readonly number[] = [1440, 390],
) {
	await page.evaluate(() => document.fonts.ready);
	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
	const screenshotDirectory = join(process.cwd(), "test-results", "screenshots");
	await mkdir(screenshotDirectory, { recursive: true });
	const original = page.viewportSize();
	for (const width of widths) {
		await page.setViewportSize({ width, height: 900 });
		await expect
			.poll(() =>
				page
					.locator(".component-card__specimen")
					.evaluateAll((elements) => elements.every((element) => element.getAttribute("data-scaled") === "true")),
			)
			.toBe(true);
		const screenshot = await page.screenshot({ animations: "disabled", caret: "hide", fullPage: true });
		const filename = `${name}-${width}.png`;
		await writeFile(join(screenshotDirectory, filename), screenshot);
		await testInfo.attach(filename, { body: screenshot, contentType: "image/png" });
	}
	if (original) await page.setViewportSize(original);
}

export async function expectNoHorizontalScroll(page: Page) {
	await page.setViewportSize({ width: 390, height: 844 });
	const dimensions = await page.evaluate(() => ({
		viewport: document.documentElement.clientWidth,
		content: document.documentElement.scrollWidth,
	}));
	expect(dimensions.content, `Document is wider than the ${dimensions.viewport}px viewport`).toBeLessThanOrEqual(
		dimensions.viewport,
	);
}

export async function waitForAnimationsToSettle(page: Page) {
	await expect(page.locator('.stream-reveal[data-shown="false"]')).toHaveCount(0);
	await page.evaluate(async () => {
		const isFiniteRunningAnimation = (animation: Animation) => {
			if (animation.playState !== "running" || animation.playbackRate === 0) return false;
			const timing = animation.effect?.getTiming();
			return timing !== undefined && Number.isFinite(timing.iterations);
		};

		for (let pass = 0; pass < 3; pass++) {
			const pending = document.getAnimations().filter(isFiniteRunningAnimation);
			if (pending.length === 0) return;
			await Promise.allSettled(pending.map((animation) => animation.finished));
		}
	});
}

export async function expectAccessible(page: Page) {
	await waitForAnimationsToSettle(page);
	const results = await new AxeBuilder({ page }).analyze();
	expect(results.violations).toEqual([]);
}

export async function expectThemeFocusRing(page: Page, theme: PreviewTheme) {
	await page.keyboard.press("Tab");
	const ring = await page.evaluate(() => {
		const active = document.activeElement;
		if (!active) return null;
		const style = getComputedStyle(active);
		return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor };
	});
	const expectedColor = theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)";
	expect(ring).toEqual({ width: "2px", offset: "2px", color: expectedColor });
}
