import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	const ar = locale === "ar";

	for (const theme of ["light", "dark"] as const) {
		test(`AgentRun and Chat attribution ${locale} ${theme}`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/AgentRun");

			// All four states render in the preview card.
			await expect(page.locator('[data-slot="agent-run"][data-state="working"]').first()).toBeVisible();
			await expect(page.locator('[data-slot="agent-run"][data-state="paused"]').first()).toBeVisible();
			await expect(page.locator('[data-slot="agent-run"][data-state="done"]').first()).toBeVisible();
			await expect(page.locator('[data-slot="agent-run"][data-state="failed"]').first()).toBeVisible();

			// Drawn-mark checkmarks exist on completed steps.
			await expect(page.locator(".ts-motion-mark[data-ts-play] [data-ts-stroke]").first()).toBeVisible();

			// Attribution pill renders inside the ChatAssistantMessage carrying an AgentRun.
			const attribution = page.locator('[data-slot="message-attribution"]').first();
			await expect(attribution).toHaveText(ar ? "عبر مو" : "via Moe");

			// Interactive step ticking and keyboard action on done state.
			const shipBtn = page.getByRole("button", { name: ar ? "إرسال" : "Ship" }).first();
			await shipBtn.focus();
			await expect(shipBtn).toBeFocused();
			await page.keyboard.press("Enter");
			await expect(page.getByText(ar ? "تم إرسال تأكيد الشحن." : "Dispatch confirmation shipped.")).toBeVisible();

			// OpenUI fixture D23 action turn emits feedback.
			const fixtureRegion = page.getByRole("region", { name: ar ? "عينة OpenUI" : "OpenUI fixture" });
			await fixtureRegion.getByRole("button", { name: ar ? "إرسال" : "Ship" }).click();
			await expect(
				fixtureRegion.getByText(ar ? "تم تسجيل إجراء OpenUI: إرسال" : "OpenUI action: Ship"),
			).toBeVisible();

			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `AgentRun-${locale}-${direction}-${theme}`, [1440, 390]);
		});
	}
}

test("AgentRun prop table keeps union types in one cell on mobile", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/AgentRun");
	const table = page.locator(".markdown-document table");
	await expect(table.getByRole("columnheader")).toHaveCount(3);
	for (const row of await table.locator("tbody tr").all()) {
		await expect(row.getByRole("cell")).toHaveCount(3);
	}
	await expectNoHorizontalScroll(page);
});
