import { expect, test } from "@playwright/test";
import {
	capturePreviewScreenshots,
	expectAccessible,
	expectNoHorizontalScroll,
	expectThemeFocusRing,
	openPreview,
	type PreviewState,
} from "./helpers/preview";

const states: PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

for (const state of states) {
	const suffix = `${state.locale}-${state.direction}-${state.theme}`;
	const ar = state.locale === "ar";

	test(`Textarea supports editing, focus ring, a11y, and responsive layout (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Textarea");
		const region = page.getByRole("region", { name: ar ? "حالات مساحة النص" : "Textarea states" });
		const textarea = region.getByRole("textbox").nth(0);
		await expect(textarea).toBeVisible();
		await capturePreviewScreenshots(page, testInfo, `textarea-${suffix}`);
		await textarea.fill(ar ? "ملاحظة اختبار جديدة" : "Updated packing note");
		await expect(textarea).toHaveValue(ar ? "ملاحظة اختبار جديدة" : "Updated packing note");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await textarea.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`NumberInput steps via keyboard, passes a11y, focus ring, and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/NumberInput");
		const region = page.getByRole("region", { name: ar ? "حالات الإدخال الرقمي" : "NumberInput states" });
		const input = region.getByRole("textbox").nth(0);
		await capturePreviewScreenshots(page, testInfo, `number-input-${suffix}`);
		await input.focus();
		await page.keyboard.press("ArrowUp");
		await expect(input).toHaveValue(ar ? "٥٥٠" : "550");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await input.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`PasswordInput toggles visibility via keyboard, passes a11y, focus ring, and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/PasswordInput");
		const region = page.getByRole("region", { name: ar ? "حالات كلمة المرور" : "PasswordInput states" });
		const input = region.locator('[data-slot="password-input-control"]').nth(0);
		const toggle = region.getByRole("button", { name: ar ? "إظهار كلمة المرور" : "Show password" }).nth(0);
		await expect(input).toHaveAttribute("type", "password");
		await capturePreviewScreenshots(page, testInfo, `password-input-${suffix}`);
		await toggle.focus();
		await page.keyboard.press("Space");
		await expect(input).toHaveAttribute("type", "text");
		await expect(toggle).toHaveAttribute("aria-pressed", "true");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await input.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`OtpInput keeps digits left to right in both locales and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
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

		await capturePreviewScreenshots(page, testInfo, `otp-input-${suffix}`);
		const input = region.getByRole("textbox").nth(0);
		await input.fill("482910");
		await expect(slots.nth(5)).toHaveText("0");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});

	test(`TimeInput keeps digits left to right, steps via keyboard, and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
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

		await capturePreviewScreenshots(page, testInfo, `time-input-${suffix}`);
		const before = await hour.getAttribute("aria-valuenow");
		await hour.focus();
		await page.keyboard.press("ArrowUp");
		await expect(hour).not.toHaveAttribute("aria-valuenow", before ?? "");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await hour.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`TokenInput renders and removes tokens and passes a11y, focus ring, and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/TokenInput");
		const region = page.getByRole("region", { name: ar ? "حالات إدخال الوسوم" : "TokenInput states" });
		const firstEditor = region.locator('[data-slot="token-input-editor"]').nth(0);
		const tokens = firstEditor.locator('[data-slot="token-input-token"]');
		await expect(tokens).toHaveCount(2);
		await capturePreviewScreenshots(page, testInfo, `token-input-${suffix}`);
		await firstEditor.locator('[data-slot="token-input-token-remove"]').nth(0).click();
		await expect(tokens).toHaveCount(1);
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await firstEditor.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`FileInput renders dropzone and file list, removes items, and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/FileInput");
		const region = page.getByRole("region", { name: ar ? "حالات إدخال الملفات" : "FileInput states" });
		const items = region.locator('[data-slot="file-input-item"]');
		await expect(items).toHaveCount(2);
		await capturePreviewScreenshots(page, testInfo, `file-input-${suffix}`);
		await items.nth(0).locator('[data-slot="file-input-item-remove"]').click();
		await expect(items).toHaveCount(1);
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		const trigger = region.locator('[data-slot="file-input-trigger"]').nth(0);
		await trigger.focus();
		await expectThemeFocusRing(page, state.theme);
	});
}
