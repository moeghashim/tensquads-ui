import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/GenerationQueue";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	const ar = locale === "ar";

	for (const theme of ["light", "dark"] as const) {
		test(`GenerationQueue ${locale} ${theme} desktop and mobile`, async ({ page }, testInfo) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await openPreview(page, { locale, direction, theme }, route);

			const gallery = page.locator('[data-slot="generation-queue"]').first();
			await expect(gallery).toBeVisible();
			await expect(gallery.getByRole("article")).toHaveCount(6);
			await expect(gallery.getByRole("status")).toHaveText(
				ar ? "١ قيد التوليد، ١ في الانتظار، ١ فشل" : "1 generating, 1 queued, 1 failed",
			);

			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `GenerationQueue-${locale}-${direction}-${theme}`, [1440]);

			await page.setViewportSize({ width: 390, height: 900 });
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `GenerationQueue-${locale}-${direction}-${theme}`, [390]);
		});
	}

	test(`GenerationQueue ${locale} keyboard roving focus, actions and RTL`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale, direction, theme: "light" }, route);

		const gallery = page.locator('[data-slot="generation-queue"]').first();
		const filterGroup = gallery.getByRole("radiogroup", {
			name: ar ? "تصفية حسب نوع الوسائط" : "Filter by media type",
		});
		const radios = filterGroup.getByRole("radio");
		await expect(radios).toHaveCount(4);

		const firstRadio = radios.nth(0);
		const secondRadio = radios.nth(1);
		const firstBox = await firstRadio.boundingBox();
		const secondBox = await secondRadio.boundingBox();
		expect(firstBox && secondBox && (ar ? firstBox.x > secondBox.x : firstBox.x < secondBox.x)).toBe(true);

		await firstRadio.focus();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(secondRadio).toBeFocused();
		await expect(secondRadio).toHaveAttribute("aria-checked", "true");
		await expect(gallery.getByRole("article")).toHaveCount(3);

		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(firstRadio).toBeFocused();
		await expect(gallery.getByRole("article")).toHaveCount(6);

		const retryButton = gallery.getByRole("button", { name: ar ? "إعادة المحاولة" : "Retry" });
		await retryButton.click();
		await expect(gallery.getByRole("status")).toHaveText(
			ar ? "٢ قيد التوليد، ١ في الانتظار، ٠ فشل" : "2 generating, 1 queued, 0 failed",
		);
	});
}

test("GenerationQueue reduced motion keeps static progress", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);

	const gallery = page.locator('[data-slot="generation-queue"]').first();
	const progressFill = gallery.locator(".ts-generation-queue__progress-fill").first();
	await expect(progressFill).toBeVisible();
	await expect(progressFill).toHaveCSS("transition-duration", "0s");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
	test(`GenerationQueue enter and retry motion with ${reducedMotion}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		const gallery = page.locator('[data-slot="generation-queue"]').first();
		const tile = gallery.getByRole("article", { name: "Brass grinder macro detail" });
		await expect(tile).toHaveCSS(
			"animation-name",
			reducedMotion === "reduce" ? "ts-motion-fade" : "ts-generation-enter",
		);
		const icons = tile.locator('[data-slot="generation-queue-tag"] .ts-motion-swap--icon > span');
		await expect(icons.nth(0)).toHaveCSS("opacity", "1");
		await expect(icons.nth(1)).toHaveCSS("opacity", "0");
		await tile.getByRole("button", { name: "Retry" }).click();
		await expect(icons.nth(0)).toHaveCSS("opacity", "0");
		await expect(icons.nth(1)).toHaveCSS("opacity", "1");
		await expect(icons.nth(0)).toHaveCSS("scale", reducedMotion === "reduce" ? "none" : "0.5");
		await expect(tile).toHaveAttribute("data-state", "running");
	});
}
