import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";

	test(`RunWaterfall keyboard fold/unfold and sheets in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/RunWaterfall");
		const firstWaterfall = page.locator('[data-slot="run-waterfall"]').first();
		await expect(firstWaterfall).toBeVisible();
		await expect(firstWaterfall.locator(".ts-wf-playhead")).toBeVisible();
		await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toBeVisible();

		// Keyboard: ArrowDown, fold/unfold (mirrored in RTL), Escape closes detail
		const planRow = firstWaterfall
			.getByRole("row", { name: ar ? /تخطيط نطاق البحث/ : /Plan research scope/ })
			.first();
		const researchRow = firstWaterfall
			.getByRole("row", { name: ar ? /بحث المنافسين والأسعار/ : /Research competitors and pricing/ })
			.first();
		const compareRow = firstWaterfall.getByRole("row", { name: ar ? /مقارنة ٦ متاجر/ : /Compare 6 stores/ }).first();

		await expect(async () => {
			await planRow.focus();
			await expect(planRow).toBeFocused();
			await page.keyboard.press("ArrowDown");
			await expect(researchRow).toBeFocused({ timeout: 1_000 });
		}).toPass({ timeout: 10_000 });
		await expect(researchRow).toHaveAttribute("aria-expanded", "true");

		// Fold: ArrowLeft in LTR, ArrowRight in RTL
		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(researchRow).toHaveAttribute("aria-expanded", "false");
		await expect(compareRow).toHaveCount(0);

		// Unfold: ArrowRight in LTR, ArrowLeft in RTL
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(researchRow).toHaveAttribute("aria-expanded", "true");
		await expect(compareRow).toBeVisible();

		// Escape closes inline detail panel
		await page.keyboard.press("Escape");
		await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toHaveCount(0);

		// Enter selects focused row and re-opens inline detail panel
		await page.keyboard.press("Enter");
		await expect(firstWaterfall.locator('[data-slot="run-waterfall-detail"]')).toBeVisible();

		if (!ar) {
			// Narrow Team board pane opens detail in an inline-end side sheet
			await page.setViewportSize({ width: 1440, height: 900 });
			const narrowWaterfall = page.locator('[data-slot="run-waterfall"]').nth(2);
			const narrowRow = narrowWaterfall.getByRole("row", { name: /Plan research scope/ }).first();
			await narrowRow.click();
			const sideSheet = page.locator('[data-sheet-kind="side-sheet"]');
			await expect(sideSheet).toBeVisible();
			await sideSheet.evaluate((el) =>
				Promise.allSettled(el.getAnimations().map((animation) => animation.finished)),
			);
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
			await bottomSheet.evaluate((el) =>
				Promise.allSettled(el.getAnimations().map((animation) => animation.finished)),
			);
			await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
			await expectAccessible(page);
			await page.keyboard.press("Escape");
			await expect(bottomSheet).toHaveCount(0);
		}
	});
}

test("RunWaterfall stops playhead and bar growth under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enLight, "/components/RunWaterfall");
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
