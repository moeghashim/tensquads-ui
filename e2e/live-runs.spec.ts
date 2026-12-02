import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/LiveRuns";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	for (const theme of ["light", "dark"] as const) {
		test(`LiveRuns ${locale} ${theme} states, axe, and 390px layout`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, route);
			const preview = page.getByTestId("live-runs-preview");
			await expect(preview.locator('[data-slot="live-runs"]').first()).toBeVisible();
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `LiveRuns-${locale}-${direction}-${theme}`);
		});
	}

	test(`LiveRuns ${locale} keyboard filter navigation, Open action, and reduced motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, { locale, direction, theme: "light" }, route);
		const card = page.getByTestId("live-runs-preview").locator('[data-slot="live-runs"]').first();

		const allTab = card.getByRole("radio", { name: locale === "ar" ? /الكل/ : /All/ });
		const mineTab = card.getByRole("radio", { name: locale === "ar" ? /عملياتي/ : /Mine/ });
		const needsTab = card.getByRole("radio", { name: locale === "ar" ? /بانتظارك/ : /Needs you/ });

		await allTab.focus();
		await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
		await expect(mineTab).toBeChecked();
		await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
		await expect(needsTab).toBeChecked();
		await expect(card.locator('[data-slot="live-runs-item"]')).toHaveCount(1);

		const openButton = card.getByRole("button", { name: locale === "ar" ? /فتح/ : /Open/ });
		await openButton.click();
		await expect(page.getByTestId("live-runs-opened")).toBeVisible();
	});
}
