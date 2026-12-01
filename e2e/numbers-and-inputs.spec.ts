import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const components = ["RollingNumber", "CurrencyInput", "PhoneInput", "StatusIcon"] as const;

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

	test(`RollingNumber ${locale} updates live value`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/RollingNumber");
		const addBtn = page.getByRole("button", { name: ar ? "إضافة ١٢٥٫٥٠ ر.س." : "Add SAR 125.50" });
		await expect(async () => {
			await addBtn.click();
			await expect(page.locator('[data-slot="rolling-number"] [aria-live="polite"]').first()).toContainText(
				ar ? "١٤٬٩٤٦٫٠٠" : "14,946.00",
				{ timeout: 750 },
			);
		}).toPass({ timeout: 5_000 });
	});

	test(`CurrencyInput ${locale} keyboard stepping and focus ring`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/CurrencyInput");
		const preview = page.locator(".component-preview");
		const input = preview.getByRole("textbox", { name: ar ? "حد الائتمان" : "Credit limit" }).first();
		await expect(input).toHaveValue(ar ? "١٬٢٥٠٫٥٠" : "1,250.50");
		await input.focus();
		await page.keyboard.press("ArrowUp");
		await expect(preview.getByRole("status")).toContainText("1250.51");
	});

	test(`PhoneInput ${locale} stays LTR inside RTL and validates length`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/PhoneInput");
		const preview = page.locator(".component-preview");
		const group = preview.locator('[data-slot="input-group"].ts-phone-input').first();
		await expect(group).toHaveAttribute("dir", "ltr");
		await expect(group).toHaveCSS("direction", "ltr");
		const input = preview.getByRole("textbox", { name: ar ? "رقم الجوال" : "Mobile number" }).first();
		await expect(input).toHaveValue("55 412 8890");
		await input.fill("55412");
		await expect(preview.getByRole("status")).toContainText(
			ar ? "أدخل رقم جوال سعودي مكوّن من ٩ أرقام." : "Enter a 9-digit Saudi mobile number.",
		);
	});

	test(`StatusIcon ${locale} cycles workflow statuses`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/StatusIcon");
		const firstIcon = page.locator('[data-slot="status-icon"]').first();
		await expect(firstIcon).toHaveAttribute("data-status", "in-progress");
		const cycleBtn = page.getByRole("button", { name: ar ? "الحالة التالية" : "Next status" });
		await expect(async () => {
			if ((await firstIcon.getAttribute("data-status")) === "in-progress") {
				await cycleBtn.click();
			}
			await expect(firstIcon).toHaveAttribute("data-status", "in-review", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
	});
}
