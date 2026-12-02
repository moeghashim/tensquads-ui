import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Textarea supports editing", async ({ page }) => {
	await openPreview(page, enLight, "/components/Textarea");
	const region = page.getByRole("region", { name: "Textarea states" });
	const textarea = region.getByRole("textbox").nth(0);
	await expect(textarea).toBeVisible();
	await textarea.fill("Updated packing note");
	await expect(textarea).toHaveValue("Updated packing note");
});

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";

	test(`NumberInput steps via keyboard in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/NumberInput");
		const region = page.getByRole("region", { name: ar ? "حالات الإدخال الرقمي" : "NumberInput states" });
		const input = region.getByRole("textbox").nth(0);
		await input.focus();
		await page.keyboard.press("ArrowUp");
		await expect(input).toHaveValue(ar ? "٥٥٠" : "550");
	});

	test(`OtpInput keeps digits left to right in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/OtpInput");
		const region = page.getByRole("region", { name: ar ? "حالات رمز التحقق" : "OtpInput states" });
		const firstOtp = region.locator('[data-slot="otp-input"]').nth(0);
		const slots = firstOtp.locator('[data-slot="otp-input-slot"]');
		await expect(slots).toHaveCount(6);
		const firstBox = await slots.nth(0).boundingBox();
		const lastBox = await slots.nth(5).boundingBox();
		expect(firstBox).not.toBeNull();
		expect(lastBox).not.toBeNull();
		expect(firstBox!.x).toBeLessThan(lastBox!.x);

		const input = region.getByRole("textbox").nth(0);
		await input.fill("482910");
		await expect(slots.nth(5)).toHaveText("0");
	});

	test(`TimeInput keeps digits left to right and steps via keyboard in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/TimeInput");
		const region = page.getByRole("region", { name: ar ? "حالات إدخال الوقت" : "TimeInput states" });
		const firstTime = region.locator('[data-slot="time-input"]').nth(0);
		const hour = firstTime.locator('[data-slot="time-input-segment"][data-type="hour"]');
		const minute = firstTime.locator('[data-slot="time-input-segment"][data-type="minute"]');
		const hourBox = await hour.boundingBox();
		const minuteBox = await minute.boundingBox();
		expect(hourBox).not.toBeNull();
		expect(minuteBox).not.toBeNull();
		expect(hourBox!.x).toBeLessThan(minuteBox!.x);

		const before = await hour.getAttribute("aria-valuenow");
		await hour.focus();
		await page.keyboard.press("ArrowUp");
		await expect(hour).not.toHaveAttribute("aria-valuenow", before ?? "");
	});
}

test("PasswordInput toggles visibility via keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/PasswordInput");
	const region = page.getByRole("region", { name: "PasswordInput states" });
	const input = region.locator('[data-slot="password-input-control"]').nth(0);
	const toggle = region.getByRole("button", { name: "Show password" }).nth(0);
	await expect(input).toHaveAttribute("type", "password");
	await toggle.focus();
	await page.keyboard.press("Space");
	await expect(input).toHaveAttribute("type", "text");
	await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("TokenInput renders and removes tokens", async ({ page }) => {
	await openPreview(page, enLight, "/components/TokenInput");
	const region = page.getByRole("region", { name: "TokenInput states" });
	const firstEditor = region.locator('[data-slot="token-input-editor"]').nth(0);
	const tokens = firstEditor.locator('[data-slot="token-input-token"]');
	await expect(tokens).toHaveCount(2);
	await firstEditor.locator('[data-slot="token-input-token-remove"]').nth(0).click();
	await expect(tokens).toHaveCount(1);
});

test("FileInput renders dropzone and file list and removes items", async ({ page }) => {
	await openPreview(page, enLight, "/components/FileInput");
	const region = page.getByRole("region", { name: "FileInput states" });
	const items = region.locator('[data-slot="file-input-item"]');
	await expect(items).toHaveCount(2);
	await items.nth(0).locator('[data-slot="file-input-item-remove"]').click();
	await expect(items).toHaveCount(1);
});
