import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("RollingNumber updates live value", async ({ page }) => {
	await openPreview(page, enLight, "/components/RollingNumber");
	const addBtn = page.getByRole("button", { name: "Add SAR 125.50" });
	await expect(async () => {
		await addBtn.click();
		await expect(page.locator('[data-slot="rolling-number"] [aria-live="polite"]').first()).toContainText(
			"14,946.00",
			{
				timeout: 750,
			},
		);
	}).toPass({ timeout: 5_000 });
});

test("CurrencyInput keyboard stepping", async ({ page }) => {
	await openPreview(page, enLight, "/components/CurrencyInput");
	const preview = page.locator(".component-preview");
	const input = preview.getByRole("textbox", { name: "Credit limit" }).first();
	await expect(input).toHaveValue("1,250.50");
	await input.focus();
	await page.keyboard.press("ArrowUp");
	await expect(preview.getByRole("status")).toContainText("1250.51");
});

test("PhoneInput stays LTR inside en and validates length", async ({ page }) => {
	await openPreview(page, enLight, "/components/PhoneInput");
	const preview = page.locator(".component-preview");
	const group = preview.locator('[data-slot="input-group"].ts-phone-input').first();
	await expect(group).toHaveAttribute("dir", "ltr");
	await expect(group).toHaveCSS("direction", "ltr");
	const input = preview.getByRole("textbox", { name: "Mobile number" }).first();
	await expect(input).toHaveValue("55 412 8890");
	await input.fill("55412");
	await expect(preview.getByRole("status")).toContainText("Enter a 9-digit Saudi mobile number.");
});

test("StatusIcon cycles workflow statuses", async ({ page }) => {
	await openPreview(page, enLight, "/components/StatusIcon");
	const firstIcon = page.locator('[data-slot="status-icon"]').first();
	await expect(firstIcon).toHaveAttribute("data-status", "in-progress");
	const cycleBtn = page.getByRole("button", { name: "Next status" });
	await expect(async () => {
		if ((await firstIcon.getAttribute("data-status")) === "in-progress") {
			await cycleBtn.click();
		}
		await expect(firstIcon).toHaveAttribute("data-status", "in-review", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
});

test("PhoneInput remains LTR on an RTL page", async ({ page }) => {
	await openPreview(page, arLight, "/components/PhoneInput");
	await expect(page.locator('.component-preview [data-slot="input-group"].ts-phone-input').first()).toHaveCSS(
		"direction",
		"ltr",
	);
});
