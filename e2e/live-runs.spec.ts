import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const route = "/components/LiveRuns";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("LiveRuns keyboard filter navigation and Open action in en", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enLight, route);
	const card = page.getByTestId("live-runs-preview").locator('[data-slot="live-runs"]').first();

	const allTab = card.getByRole("radio", { name: /All/ });
	const mineTab = card.getByRole("radio", { name: /Mine/ });
	const needsTab = card.getByRole("radio", { name: /Needs you/ });

	await allTab.focus();
	await page.keyboard.press("ArrowRight");
	await expect(mineTab).toBeChecked();
	await page.keyboard.press("ArrowRight");
	await expect(needsTab).toBeChecked();
	await expect(card.locator('[data-slot="live-runs-item"]')).toHaveCount(1);

	const openButton = card.getByRole("button", { name: /Open/ });
	await openButton.click();
	await expect(page.getByTestId("live-runs-opened")).toBeVisible();
});

test("LiveRuns filter keys mirror in RTL", async ({ page }) => {
	await openPreview(page, arLight, route);
	const card = page.getByTestId("live-runs-preview").locator('[data-slot="live-runs"]').first();
	await card.getByRole("radio", { name: /الكل/ }).focus();
	await page.keyboard.press("ArrowLeft");
	await expect(card.getByRole("radio", { name: /عملياتي/ })).toBeChecked();
});
