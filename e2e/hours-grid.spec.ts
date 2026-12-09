import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "./helpers/preview";

// Task 003 requires the 390px grid frame itself to contain horizontal overflow.
// Checking the docs page alone misses overflow inside its phone iframe.
// Task 016 requires the gap badge and first gap column to be visible on mount at 390px without scrolling.
for (const locale of ["en", "ar"] as const) {
	test(`HoursGrid ${locale} phone frame shows gap on mount, contains overflow, and supports keyboard scrolling`, async ({
		page,
	}) => {
		const direction = locale === "ar" ? "rtl" : "ltr";
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`/components/HoursGrid?frame=true&locale=${locale}&dir=${direction}&theme=light`);
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await page.evaluate(() => document.fonts.ready);
		await expectNoHorizontalScroll(page);

		const grid = page.locator('[data-slot="hours-grid"]').first();
		const gapBadge = grid.locator('[data-slot="hours-grid-header"] [data-slot="badge"]');
		await expect(gapBadge).toBeVisible();
		await expect(gapBadge).toBeInViewport();

		const scroll = grid.locator('[data-slot="hours-grid-scroll"]');
		expect(await scroll.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
		await expect.poll(() => scroll.evaluate((element) => Math.abs(element.scrollLeft))).toBeGreaterThan(0);

		const firstGapHeader = grid.locator('th[data-slot="hours-grid-hour"][data-gap="true"]').first();
		const scrollBox = await scroll.boundingBox();
		const gapBox = await firstGapHeader.boundingBox();
		expect(scrollBox).not.toBeNull();
		expect(gapBox).not.toBeNull();
		expect(gapBox!.x).toBeGreaterThanOrEqual(scrollBox!.x - 1);
		expect(gapBox!.x + gapBox!.width).toBeLessThanOrEqual(scrollBox!.x + scrollBox!.width + 1);
		expect(await page.evaluate(() => window.scrollY)).toBe(0);

		const initialScrollLeft = await scroll.evaluate((element) => element.scrollLeft);
		await scroll.focus();
		await page.keyboard.press("Tab");
		await page.keyboard.press("Shift+Tab");
		await expect(scroll).toBeFocused();
		await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
		await expect.poll(() => scroll.evaluate((element) => element.scrollLeft)).not.toBe(initialScrollLeft);

		const columns = grid.getByRole("columnheader");
		const positions = await columns.evaluateAll((elements) =>
			elements.slice(0, 2).map((element) => element.getBoundingClientRect().x),
		);
		expect(locale === "ar" ? positions[0] > positions[1] : positions[0] < positions[1]).toBe(true);
	});
}
