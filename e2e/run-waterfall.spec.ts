import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";

	for (const theme of ["light", "dark"] as const) {
		test(`RunWaterfall ${locale} ${theme} keyboard, RTL, sheets and axe`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/RunWaterfall");
			const firstWaterfall = page.locator('[data-slot="run-waterfall"]').first();
			await expect(firstWaterfall).toBeVisible();
			await expect(firstWaterfall.locator(".ts-wf-playhead")).toBeVisible();
			await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toBeVisible();

			// Keyboard: ArrowDown, fold/unfold (mirrored in RTL), Escape closes detail
			const planRow = firstWaterfall
				.getByRole("row", { name: locale === "ar" ? /تخطيط نطاق البحث/ : /Plan research scope/ })
				.first();
			const researchRow = firstWaterfall
				.getByRole("row", { name: locale === "ar" ? /بحث المنافسين والأسعار/ : /Research competitors and pricing/ })
				.first();
			const compareRow = firstWaterfall
				.getByRole("row", { name: locale === "ar" ? /مقارنة ٦ متاجر/ : /Compare 6 stores/ })
				.first();

			await expect(async () => {
				await planRow.focus();
				await expect(planRow).toBeFocused();
				await page.keyboard.press("ArrowDown");
				await expect(researchRow).toBeFocused({ timeout: 1_000 });
			}).toPass({ timeout: 10_000 });
			await expect(researchRow).toHaveAttribute("aria-expanded", "true");

			// Fold: ArrowLeft in LTR, ArrowRight in RTL
			await page.keyboard.press(direction === "rtl" ? "ArrowRight" : "ArrowLeft");
			await expect(researchRow).toHaveAttribute("aria-expanded", "false");
			await expect(compareRow).toHaveCount(0);

			// Unfold: ArrowRight in LTR, ArrowLeft in RTL
			await page.keyboard.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
			await expect(researchRow).toHaveAttribute("aria-expanded", "true");
			await expect(compareRow).toBeVisible();

			// Escape closes inline detail panel
			await page.keyboard.press("Escape");
			await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toHaveCount(0);

			// Enter selects focused row and re-opens inline detail panel
			await page.keyboard.press("Enter");
			await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toBeVisible();

			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `RunWaterfall-${locale}-${direction}-${theme}`, [1440, 390]);

			// Narrow Team board pane opens detail in an inline-end side sheet
			await page.setViewportSize({ width: 1440, height: 900 });
			const narrowWaterfall = page.locator('[data-slot="run-waterfall"]').nth(2);
			const narrowRow = narrowWaterfall
				.getByRole("row", { name: locale === "ar" ? /تخطيط نطاق البحث/ : /Plan research scope/ })
				.first();
			await narrowRow.click();
			const sideSheet = page.locator('[data-sheet-kind="side-sheet"]');
			await expect(sideSheet).toBeVisible();
			await expect(sideSheet).toHaveCSS("opacity", "1");
			await expectAccessible(page);
			await page.keyboard.press("Escape");
			await expect(sideSheet).toHaveCount(0);

			// 390px phone opens detail in a bottom sheet with zero horizontal scroll
			await page.setViewportSize({ width: 390, height: 844 });
			await expect(page.locator(".ts-waterfall-host").first()).toHaveAttribute("data-detail-mode", "bottom-sheet");
			await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
			const bottomSheet = page.locator('[data-sheet-kind="bottom-sheet"]');
			await expect(bottomSheet).toHaveCount(1);
			await page.keyboard.press("Escape");
			await expect(bottomSheet).toHaveCount(0);
			await planRow.click();
			await expect(bottomSheet).toBeVisible();
			await expect(bottomSheet).toHaveCSS("opacity", "1");
			await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
			await expectAccessible(page);
			await page.keyboard.press("Escape");
			await expect(bottomSheet).toHaveCount(0);
		});
	}
}

test("RunWaterfall stops playhead and bar growth under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/RunWaterfall");
	const firstWaterfall = page.locator('[data-slot="run-waterfall"]').first();
	const playheadAnimation = await firstWaterfall
		.locator(".ts-wf-playhead")
		.evaluate((el) => getComputedStyle(el).animationName);
	expect(playheadAnimation).toBe("none");
	const shimmerDisplay = await firstWaterfall
		.locator(".ts-wf-bar--running")
		.evaluate((el) => getComputedStyle(el, "::after").display);
	expect(shimmerDisplay).toBe("none");
});
