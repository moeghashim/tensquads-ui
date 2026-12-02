import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const route = "/components/LiveRuns";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";

	test(`LiveRuns keyboard filter navigation and Open action in ${state.locale}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, state, route);
		const card = page.getByTestId("live-runs-preview").locator('[data-slot="live-runs"]').first();

		const allTab = card.getByRole("radio", { name: ar ? /الكل/ : /All/ });
		const mineTab = card.getByRole("radio", { name: ar ? /عملياتي/ : /Mine/ });
		const needsTab = card.getByRole("radio", { name: ar ? /بانتظارك/ : /Needs you/ });

		await allTab.focus();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(mineTab).toBeChecked();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(needsTab).toBeChecked();
		await expect(card.locator('[data-slot="live-runs-item"]')).toHaveCount(1);

		const openButton = card.getByRole("button", { name: ar ? /فتح/ : /Open/ });
		await openButton.click();
		await expect(page.getByTestId("live-runs-opened")).toBeVisible();
	});
}
