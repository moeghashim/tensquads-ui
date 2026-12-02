import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const route = "/components/DateRangePicker";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";
	const triggerName = ar ? "تاريخ البداية – تاريخ النهاية" : "Start date – End date";

	test(`DateRangePicker popover, month order, and sheet in ${state.locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, state, route);
		const trigger = page.getByRole("button", { name: triggerName, exact: true });
		await trigger.click();
		const dialog = page.getByRole("dialog", { name: triggerName });
		const months = dialog.getByRole("grid");
		const day = (iso: string) => dialog.locator(`[data-slot="calendar-day"][data-value="${iso}"]`);
		await expect(months).toHaveCount(2);
		await expect(dialog).toHaveAttribute("data-presentation", "popover");
		await expect(dialog.getByRole("button", { name: ar ? "مخصص" : "Custom" })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		await expect(day("2026-10-10")).toBeFocused();
		const firstMonth = await months.nth(0).boundingBox();
		const secondMonth = await months.nth(1).boundingBox();
		expect(firstMonth && secondMonth && (ar ? firstMonth.x > secondMonth.x : firstMonth.x < secondMonth.x)).toBe(
			true,
		);
		if (ar) {
			await expect(dialog.getByText("أكتوبر ٢٠٢٦", { exact: true })).toBeVisible();
			await expect(months.first().getByRole("columnheader").first()).toHaveAccessibleName(/الأحد/);
			await expect(day("2026-10-10")).toHaveText("١٠");
		}
		await expectAccessible(page);
		await page.keyboard.press("Escape");
		await expect(trigger).toBeFocused();

		if (!ar) {
			await page.setViewportSize({ width: 1023, height: 900 });
			await trigger.click();
			await expect(months).toHaveCount(1);
			await expect(dialog).toHaveAttribute("data-presentation", "popover");
			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);

			await expectNoHorizontalScroll(page);
			await page.setViewportSize({ width: 390, height: 900 });
			await trigger.click();
			await expect(dialog).toHaveAttribute("data-presentation", "sheet");
			await expect(months).toHaveCount(1);
			await expect(months.first()).toBeInViewport();
			await expect(dialog.getByRole("button", { name: "Apply" })).toBeInViewport();
			await expectAccessible(page);
			await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
		}
	});
}

test("DateRangePicker one-month pending endpoints survive navigation", async ({ page }) => {
	await page.setViewportSize({ width: 1023, height: 900 });
	await openPreview(page, enLight, route);
	const trigger = page.getByRole("button", { name: "Start date – End date", exact: true });
	const dialog = page.getByRole("dialog", { name: "Start date – End date" });
	const day = (iso: string) => dialog.locator(`[data-slot="calendar-day"][data-value="${iso}"]`);
	const footer = dialog.locator(".ts-date-range-picker__footer");
	const start = page.locator(".ts-date-range-picker__input[data-preview] > span").first();
	const apply = dialog.getByRole("button", { name: "Apply" });
	await trigger.click();
	await expect(dialog.getByRole("grid")).toHaveCount(1);
	await day("2026-10-14").press("Enter");
	await page.keyboard.press("PageDown");
	await expect(day("2026-11-14")).toBeFocused();
	await expect(day("2026-10-14")).toHaveCount(0);
	await expect(start).toContainText("Oct 14, 2026");
	await expect(footer).toContainText("32 days");
	await expect(apply).toBeDisabled();
	await expect(dialog.getByRole("button", { name: "Custom" })).toHaveAttribute("aria-pressed", "true");
	await page.keyboard.press("PageUp");
	await page.keyboard.press("PageUp");
	await expect(day("2026-09-14")).toBeFocused();
	await expect(start).toContainText("Sep 14, 2026");
	await expect(footer).toContainText("31 days");
	await expect(apply).toBeDisabled();
	await page.keyboard.press("PageDown");
	await page.keyboard.press("PageDown");
	await page.keyboard.press("Enter");
	await expect(apply).toBeEnabled();
	await apply.click();
	await expect(dialog).toHaveCount(0);
	const committed = "Oct 14, 2026 – Nov 14, 2026";
	await expect(trigger).toHaveAccessibleDescription(committed);
	await trigger.click();
	await day("2026-10-14").press("Enter");
	await page.keyboard.press("PageDown");
	await expect(footer).toContainText("32 days");
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await expect(trigger).toHaveAccessibleDescription(committed);
	await trigger.click();
	await expect(dialog.locator("[data-preview]")).toHaveCount(0);
});

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";
	const triggerName = ar ? "تاريخ البداية – تاريخ النهاية" : "Start date – End date";

	test(`DateRangePicker keyboard navigation, cancellation and Apply in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, route);
		const trigger = page.getByRole("button", { name: triggerName, exact: true });
		const dialog = page.getByRole("dialog", { name: triggerName });
		const day = (iso: string) => dialog.locator(`[data-slot="calendar-day"][data-value="${iso}"]`);
		await trigger.press("Enter");
		await expect(day("2026-10-10")).toBeFocused();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(day("2026-10-11")).toBeFocused();
		await page.keyboard.press("PageDown");
		await expect(day("2026-11-11")).toBeFocused();
		await page.keyboard.press("Home");
		await expect(day("2026-11-08")).toBeFocused();
		await page.keyboard.press("End");
		await expect(day("2026-11-14")).toBeFocused();
		await page.keyboard.press("PageUp");
		await expect(day("2026-10-14")).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(day("2026-10-14")).toHaveAttribute("data-preview");
		await expect(dialog.getByRole("button", { name: ar ? "تطبيق" : "Apply" })).toBeDisabled();
		await page.keyboard.press("Escape");
		await expect(dialog).toHaveCount(0);
		await expect(trigger).toBeFocused();

		await trigger.press("Space");
		await expect(day("2026-10-10")).toBeFocused();
		await expect(dialog.locator("[data-preview]")).toHaveCount(0);
		for (let i = 0; i < 4; i++) await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(day("2026-10-14")).toBeFocused();
		await page.keyboard.press("Enter");
		for (let i = 0; i < 4; i++) await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(day("2026-10-18")).toBeFocused();
		await page.keyboard.press("Enter");
		const apply = dialog.getByRole("button", { name: ar ? "تطبيق" : "Apply" });
		await apply.press("Enter");
		await expect(dialog).toHaveCount(0);
		const committed = ar ? /١٤.*١٨/ : "Oct 14, 2026 – Oct 18, 2026";
		await expect(trigger).toHaveAccessibleDescription(committed);

		await trigger.click();
		await day("2026-10-21").click();
		await expect(day("2026-10-21")).toHaveAttribute("data-preview");
		await page.locator("#component-preview-heading").click();
		await expect(dialog).toHaveCount(0);
		await expect(trigger).toHaveAccessibleDescription(committed);
		await trigger.click();
		await expect(dialog.locator("[data-preview]")).toHaveCount(0);
	});
}
