import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const components = ["Citation", "Feedback", "Suggestions", "StarterCards", "BranchSwitcher"] as const;

for (const name of components) {
	for (const locale of ["en", "ar"] as const) {
		const direction = locale === "ar" ? "rtl" : "ltr";
		for (const theme of ["light", "dark"] as const) {
			test(`${name} ${locale} ${theme} layout, a11y and screenshots`, async ({ page }, testInfo) => {
				await page.setViewportSize({ width: 1440, height: 900 });
				await openPreview(page, { locale, direction, theme }, `/components/${name}`);
				await expect(page.getByRole("heading", { name, level: 1, exact: true })).toBeVisible();
				await expectAccessible(page);
				await capturePreviewScreenshots(page, testInfo, `${name}-${locale}-${direction}-${theme}`, [1440]);

				await page.setViewportSize({ width: 390, height: 900 });
				const propsTable = page.locator(".markdown-document table").first();
				await expect(propsTable.getByRole("columnheader")).toHaveCount(3);
				for (const row of await propsTable.locator("tbody tr").all()) {
					await expect(row.getByRole("cell")).toHaveCount(3);
				}
				await expectNoHorizontalScroll(page);
				await expectAccessible(page);
				await capturePreviewScreenshots(page, testInfo, `${name}-${locale}-${direction}-${theme}`, [390]);
			});
		}
	}
}

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	const ar = locale === "ar";

	test(`Citation ${locale} keyboard popover and RTL`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/Citation");
		const trigger = page.getByRole("button", { name: ar ? "المصدر ٢" : "Source 2" }).first();
		const dialog = page.getByRole("dialog", {
			name: ar ? "الطلب #١٠٤٣ · ملاحظة الإرجاع" : "Order #1043 · Return note",
		});
		await expect(async () => {
			await trigger.focus();
			await page.keyboard.press("Enter");
			await expect(dialog).toBeVisible({ timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await expectAccessible(page);
		await page.keyboard.press("Escape");
		await expect(dialog).toHaveCount(0);
		await expect(trigger).toBeFocused();
	});

	test(`Feedback ${locale} opt-in note drawer and toggle`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/Feedback");
		const groups = page.getByRole("group", { name: ar ? "تقييم الرد" : "Rate reply" });
		const firstDown = groups.nth(0).getByRole("button", { name: ar ? "غير مفيد" : "Not helpful" });
		// First example has no onNoteSubmit: clicking Not helpful toggles without opening a note field.
		await expect(async () => {
			if ((await firstDown.getAttribute("aria-pressed")) !== "true") {
				await firstDown.click();
			}
			await expect(firstDown).toHaveAttribute("aria-pressed", "true", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await expect(page.getByRole("textbox")).toHaveCount(0);

		// Second example has onNoteSubmit: clicking Not helpful opens the note drawer.
		const secondDown = groups.nth(1).getByRole("button", { name: ar ? "غير مفيد" : "Not helpful" });
		const noteInput = page.getByRole("textbox", {
			name: ar ? "أضف ملاحظة قصيرة (اختياري)" : "Add a short note (optional)",
		});
		await expect(async () => {
			if ((await secondDown.getAttribute("aria-pressed")) !== "true") {
				await secondDown.click();
			}
			await expect(noteInput).toBeVisible({ timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await noteInput.fill(ar ? "ينقص رقم الطلب" : "Missing order number");
		await page.getByRole("button", { name: ar ? "إرسال التقييم" : "Send feedback" }).click();
		await expect(noteInput).toHaveCount(0);
		await expect(
			page.getByText(ar ? "الملاحظة المرسلة: ينقص رقم الطلب" : "Submitted note: Missing order number"),
		).toBeVisible();
	});

	test(`Suggestions and StarterCards ${locale} keyboard selection`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/Suggestions");
		const firstSuggestion = page
			.getByRole("group", { name: ar ? "اقتراحات" : "Suggestions" })
			.first()
			.getByRole("button", { name: ar ? "إعداد مطالبة الشحن" : "Draft the carrier claim" });
		await expect(async () => {
			await firstSuggestion.focus();
			await page.keyboard.press("Enter");
			await expect(
				page.getByText(ar ? "تم اختيار: إعداد مطالبة الشحن" : "Selected: Draft the carrier claim"),
			).toBeVisible({ timeout: 750 });
		}).toPass({ timeout: 5_000 });

		await openPreview(page, { locale, direction, theme: "light" }, "/components/StarterCards");
		const firstCard = page
			.getByRole("group", { name: ar ? "بطاقات البداية" : "Starter prompts" })
			.first()
			.getByRole("button", { name: ar ? /مراجعة إيرادات الأسبوع/ : /Review this week's revenue/ });
		await expect(async () => {
			await firstCard.focus();
			await page.keyboard.press("Enter");
			await expect(
				page.getByText(ar ? "تم اختيار: مراجعة إيرادات الأسبوع" : "Selected: Review this week's revenue"),
			).toBeVisible({ timeout: 750 });
		}).toPass({ timeout: 5_000 });
	});

	test(`BranchSwitcher ${locale} keyboard and boundaries`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/BranchSwitcher");
		const interactive = page.getByRole("group", { name: ar ? "نسخ الرد" : "Reply versions" }).first();
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
		const nextBtn = interactive.getByRole("button", { name: ar ? "النسخة التالية" : "Next version" });
		const prevBtn = interactive.getByRole("button", { name: ar ? "النسخة السابقة" : "Previous version" });

		await expect(async () => {
			if (await nextBtn.isEnabled()) {
				await nextBtn.focus();
				await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
			}
			await expect(interactive).toContainText(ar ? "٣ من ٣" : "3 of 3", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await expect(nextBtn).toBeDisabled();
		await expect(prevBtn).toBeFocused();

		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(interactive).toContainText(ar ? "١ من ٣" : "1 of 3");
		await expect(prevBtn).toBeDisabled();
		await expect(nextBtn).toBeFocused();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
	});
}
