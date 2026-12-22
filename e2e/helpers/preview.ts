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

export async function expectSharedInlineEdges(page: Page, path: string, width: number, direction: PreviewDirection) {
	const builder = path === "/nodes" || path.startsWith("/nodes/");
	const main = page.getByRole("main");
	const context = `${path}, ${width}px, ${direction}`;
	const fullEdges: InlineEdges = direction === "rtl" ? { start: width, end: 0 } : { start: 0, end: width };
	await expect
		.poll(() => inlineEdges(page.locator(".site-header__inner")), { message: `Header on ${context}` })
		.toEqual(fullEdges);
	if (builder) {
		await expect(page.locator(".site-footer"), `No site footer on ${context}`).toHaveCount(0);
		await expect
			.poll(async () => (await main.locator(".builder-bar").boundingBox())?.width, {
				message: context,
			})
			.toBe(width);
		expect((await main.boundingBox())?.width, `Canvas on ${context}`).toBe(width);
		return;
	}

	await expect
		.poll(() => inlineEdges(page.locator(".site-footer__inner")), { message: `Footer on ${context}` })
		.toEqual(fullEdges);

	const docsRoot = page.locator('[data-layout="docs"]');
	if ((await docsRoot.count()) > 0) {
		await expect.poll(() => inlineEdges(docsRoot), { message: `DocsLayout on ${context}` }).toEqual(fullEdges);
		const variant = await docsRoot.getAttribute("data-layout-variant");
		const sidebar = docsRoot.locator(":scope > .sl-sidebar");
		const rail = docsRoot.locator(":scope > .sl-rail");
		if (width >= 1024) {
			await expect(sidebar, `Sidebar visible on ${context}`).toBeVisible();
			const sideEdges = await inlineEdges(sidebar);
			expect(sideEdges.start, `Sidebar start on ${context}`).toBe(fullEdges.start);
			expect(Math.round(Math.abs(sideEdges.end - sideEdges.start)), `Sidebar width on ${context}`).toBe(248);
			if (width >= 1280 && variant === "article") {
				await expect(rail, `Rail visible on ${context}`).toBeVisible();
				const railEdges = await inlineEdges(rail);
				expect(railEdges.end, `Rail end on ${context}`).toBe(fullEdges.end);
				expect(Math.round(Math.abs(railEdges.end - railEdges.start)), `Rail width on ${context}`).toBe(240);
				const mainEdges = await inlineEdges(main);
				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(
					width - 248 - 240,
				);
			} else {
				if (variant === "article") await expect(rail, `Rail hidden on ${context}`).toBeHidden();
				const mainEdges = await inlineEdges(main);
				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(width - 248);
			}
		} else {
			await expect(sidebar, `Sidebar hidden on ${context}`).toBeHidden();
			await expect.poll(() => inlineEdges(main), { message: `Mobile main on ${context}` }).toEqual(fullEdges);
		}
		return;
	}

	if ((await main.getAttribute("data-layout")) === "full") {
		await expect.poll(() => inlineEdges(main), { message: `Full-width main on ${context}` }).toEqual(fullEdges);
		const expectedGutter = width >= 1024 ? "24px" : "16px";
		const padding = await main.evaluate((element) => {
			const style = getComputedStyle(element);
			return { start: style.paddingInlineStart, end: style.paddingInlineEnd };
		});
		expect(padding, `Full-width gutters on ${context}`).toEqual({ start: expectedGutter, end: expectedGutter });
		return;
	}

	throw new Error(
		`Expected [data-layout="docs"] or main[data-layout="full"] on ${context}; non-builder pages must use the D50 full-width shell.`,
	);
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
		await testInfo.attach(filename, { path: join(screenshotDirectory, filename), contentType: "image/png" });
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

type PendingAnimation = { animation: Animation; settled: boolean };

function snapshotFiniteAnimations(): PendingAnimation[] {
	return document
		.getAnimations()
		.filter((animation) => {
			if (animation.playState !== "running" || animation.playbackRate === 0) return false;
			const timing = animation.effect?.getTiming();
			return timing !== undefined && Number.isFinite(timing.iterations);
		})
		.map((animation) => {
			const pending = { animation, settled: false };
			const settle = () => {
				pending.settled = true;
			};
			animation.finished.then(settle, settle);
			return pending;
		});
}

// The browser holds the animations in content that it skips (`content-visibility`), so their
// `finished` promise can stay unresolved without end. The state can change at any time, so this
// reads it again on each call.
function hasRenderedAnimationPending(pending: PendingAnimation[]) {
	// An element with `display: contents` has no box, so ask its nearest ancestor that has one.
	const isSkipped = (element: Element): boolean => {
		if (getComputedStyle(element).display !== "contents") {
			return !element.checkVisibility({ contentVisibilityAuto: true });
		}
		const parent = element.parentElement;
		return parent !== null && skipsContent(parent);
	};
	// An element that skips its content is visible itself. A temporary child shows whether the
	// content is visible, which also covers its pseudo-elements.
	const skipsContent = (element: Element) => {
		if (isSkipped(element)) return true;
		if (getComputedStyle(element).contentVisibility === "visible") return false;
		const probe = document.createElement("span");
		probe.style.setProperty("display", "block", "important");
		element.append(probe);
		const skipped = !probe.checkVisibility({ contentVisibilityAuto: true });
		probe.remove();
		return skipped;
	};

	return pending.some(({ animation, settled }) => {
		if (settled) return false;
		const { effect } = animation;
		if (!(effect instanceof KeyframeEffect) || effect.target === null) return true;
		return !(effect.pseudoElement ? skipsContent(effect.target) : isSkipped(effect.target));
	});
}

/**
 * Waits for the finite animations in rendered content, not for those in content that the page does
 * not render. It polls from the test runner, so it also works with `page.clock` installed.
 */
export async function waitForAnimationsToSettle(page: Page) {
	await expect(page.locator('.stream-reveal[data-shown="false"]')).toHaveCount(0);
	await Promise.all(
		page.frames().map(async (frame) => {
			if (frame.url().startsWith("http")) {
				const isReference = await frame.evaluate(() => Boolean(window.frameElement?.closest(".reference-viewer")));
				if (!isReference) {
					await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
				}
			}
			await expect(frame.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
			for (let pass = 0; pass < 3; pass++) {
				const pending = await frame.evaluateHandle(snapshotFiniteAnimations);
				const count = await pending.evaluate((animations) => animations.length);
				if (count > 0) {
					// No time limit of its own: the test timeout applies, as before.
					await expect
						.poll(() => pending.evaluate(hasRenderedAnimationPending), { intervals: [20, 50, 100], timeout: 0 })
						.toBe(false);
				}
				await pending.dispose();
				if (count === 0) return;
			}
		}),
	);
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
