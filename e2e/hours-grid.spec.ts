import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "./helpers/preview";

// Task 003 requires the 390px grid frame itself to contain horizontal overflow.
// Checking the docs page alone misses overflow inside its phone iframe.
for (const locale of ["en", "ar"] as const) {
	test(`HoursGrid ${locale} phone frame contains overflow and supports keyboard scrolling`, async ({ page }) => {
		const direction = locale === "ar" ? "rtl" : "ltr";
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`/components/HoursGrid?frame=true&locale=${locale}&dir=${direction}&theme=light`);
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await page.evaluate(() => document.fonts.ready);
		await expectNoHorizontalScroll(page);
		const scroll = page.locator('[data-slot="hours-grid-scroll"]').first();
		expect(await scroll.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
		await scroll.focus();
		await page.keyboard.press("Tab");
		await page.keyboard.press("Shift+Tab");
		await expect(scroll).toBeFocused();
		await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
		await expect.poll(() => scroll.evaluate((element) => Math.abs(element.scrollLeft))).toBeGreaterThan(0);
		const columns = page.locator('[data-slot="hours-grid"]').first().getByRole("columnheader");
		const positions = await columns.evaluateAll((elements) =>
			elements.slice(0, 2).map((element) => element.getBoundingClientRect().x),
		);
		expect(locale === "ar" ? positions[0] > positions[1] : positions[0] < positions[1]).toBe(true);
	});
}
