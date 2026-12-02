import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Meter renders thresholds and updates on action", async ({ page }) => {
	await openPreview(page, enLight, "/components/Meter");
	const region = page.getByRole("region", { name: "Meter examples" });
	const sla = region.getByRole("meter", { name: "Same-day SLA compliance" });
	const capacity = region.getByRole("meter", { name: "Riyadh hub capacity" });
	const refund = region.getByRole("meter", { name: "Daily refund budget" });
	const quota = region.getByRole("meter", { name: "Monthly API quota" });

	await expect(sla).toHaveAttribute("data-tone", "success");
	await expect(capacity).toHaveAttribute("data-tone", "warning");
	await expect(refund).toHaveAttribute("data-tone", "danger");
	await expect(quota).toHaveAttribute("data-tone", "neutral");

	await region.getByRole("button", { name: "Cycle quota" }).click();
	await expect(quota).toHaveAttribute("aria-valuenow", "78");
});

test("Skeleton resolves content", async ({ page }) => {
	await openPreview(page, enLight, "/components/Skeleton");
	const region = page.getByRole("region", { name: "Skeleton examples" });
	const resolve = region.locator('[data-slot="skeleton-resolve"]');
	await expect(resolve).toHaveAttribute("data-ts-resolving", "");

	await region.getByRole("button", { name: "Resolve content" }).click();
	await expect(resolve).toHaveAttribute("data-ts-resolved", "");
	await expect(region.getByText("Order #1044 · Yousef Nasser")).toBeVisible();
});

for (const state of [enLight, arLight]) {
	test(`Kbd stays LTR-isolated in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/Kbd");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة مفاتيح الاختصار" : "Kbd examples" });
		const combo = region.locator('[data-slot="kbd-group"]').first();
		await expect(combo).toHaveAttribute("dir", "ltr");
		await expect(combo).toHaveCSS("direction", "ltr");

		const firstKey = combo.locator("kbd").nth(0);
		const secondKey = combo.locator("kbd").nth(1);
		const firstBox = await firstKey.boundingBox();
		const secondBox = await secondKey.boundingBox();
		expect(firstBox).not.toBeNull();
		expect(secondBox).not.toBeNull();
		expect((secondBox as { x: number }).x).toBeGreaterThan((firstBox as { x: number }).x);
	});
}

test("AlertBanner supports tones and keyboard dismiss", async ({ page }) => {
	await openPreview(page, enLight, "/components/AlertBanner");
	const region = page.getByRole("region", { name: "AlertBanner examples" });

	await expect(region.locator('[data-slot="alert-banner"][data-tone="info"]')).toBeVisible();
	await expect(region.locator('[data-slot="alert-banner"][data-tone="success"]')).toBeVisible();
	await expect(region.locator('[data-slot="alert-banner"][data-tone="warning"]')).toBeVisible();
	await expect(region.locator('[data-slot="alert-banner"][data-tone="danger"]')).toHaveAttribute("role", "alert");

	const infoDismiss = region
		.locator('[data-slot="alert-banner"][data-tone="info"]')
		.getByRole("button", { name: "Dismiss" });
	await infoDismiss.focus();
	await page.keyboard.press("Enter");
	await expect(region.locator('[data-slot="alert-banner"][data-tone="info"]')).toHaveCount(0);
});
