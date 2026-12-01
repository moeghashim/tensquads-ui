import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const components = ["CodeBlock", "CopyButton", "CopyField", "SplitButton", "InlineEdit"] as const;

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

	test(`CopyButton ${locale} copies with fixed width and announces clipboard errors`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/CopyButton");
		await page.evaluate(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: { writeText: async (text: string) => sessionStorage.setItem("copied-val", text) },
			});
		});
		const button = page.locator(".component-example").first().locator("[data-copy-button]").first();
		const before = await button.boundingBox();
		await button.click();
		await expect(button).toHaveAttribute("data-copied", "");
		await expect(button).toHaveText(ar ? "تم النسخ" : "Copied");
		const after = await button.boundingBox();
		expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThanOrEqual(2);
		expect(await page.evaluate(() => sessionStorage.getItem("copied-val"))).toBe(
			"https://api.tensquads.com/v1/webhooks/orders",
		);

		await page.evaluate(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: { writeText: async () => Promise.reject(new Error("Denied")) },
			});
		});
		const secondButton = page.locator(".component-example").first().locator("[data-copy-button]").nth(1);
		await secondButton.click();
		await expect(secondButton).toHaveAttribute("data-copy-error", "");
		await expect(page.locator(".component-example").first().getByRole("status").nth(1)).toHaveText(
			ar ? "تعذر النسخ" : "Copy failed",
		);
	});

	test(`CodeBlock and CopyField ${locale} keep code and endpoints LTR`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/CodeBlock");
		const block = page.locator('[data-slot="code-block"]').first();
		await expect(block).toHaveAttribute("dir", "ltr");
		await expect(block.locator("pre")).toHaveCSS("direction", "ltr");

		await openPreview(page, { locale, direction, theme: "light" }, "/components/CopyField");
		const input = page.getByRole("textbox", { name: ar ? "رابط الويبهوك" : "Webhook URL" }).first();
		await expect(input).toHaveAttribute("dir", "ltr");
		await expect(input).toHaveAttribute("readonly", "");
	});

	test(`SplitButton ${locale} keyboard menu and primary action`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/SplitButton");
		const preview = page.locator(".component-list").first();
		const primary = preview.getByRole("button", { name: ar ? "تصدير" : "Export", exact: true }).first();
		await primary.click();
		await expect(preview.getByRole("status")).toHaveText(ar ? "آخر إجراء: تصدير" : "Last action: Export");

		const trigger = preview.getByRole("button", { name: ar ? "خيارات تصدير إضافية" : "More export options" }).first();
		await expect(async () => {
			await trigger.focus();
			await page.keyboard.press("Enter");
			await expect(trigger).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		const pdfItem = page.getByRole("menuitem", { name: ar ? "تصدير PDF" : "Export PDF" });
		await expect(pdfItem).toBeVisible();
		await expectAccessible(page);
		await pdfItem.click();
		await expect(preview.getByRole("status")).toHaveText(ar ? "آخر إجراء: تصدير PDF" : "Last action: Export PDF");
	});

	test(`InlineEdit ${locale} keyboard edit, validation, commit and Escape cancel`, async ({ page }) => {
		await openPreview(page, { locale, direction, theme: "light" }, "/components/InlineEdit");
		const trigger = page
			.getByRole("button", {
				name: ar ? /ملاحظة التغليف/ : /Packing note/,
			})
			.first();
		await trigger.focus();
		await page.keyboard.press("Enter");
		const input = page.getByRole("textbox", { name: ar ? "ملاحظة التغليف" : "Packing note" });
		await expect(input).toBeFocused();

		// Validation error on empty input
		await input.fill("   ");
		await page.keyboard.press("Enter");
		await expect(input).toHaveAttribute("aria-invalid", "true");
		await expect(page.getByRole("alert")).toHaveText(ar ? "لا يمكن ترك الملاحظة فارغة." : "Note cannot be empty.");

		// Escape restores previous value
		await page.keyboard.press("Escape");
		await expect(trigger).toBeFocused();

		// Enter commits valid edit
		await page.keyboard.press("Enter");
		const reopened = page.getByRole("textbox", { name: ar ? "ملاحظة التغليف" : "Packing note" });
		const nextText = ar ? "إضافة بطاقة شكر" : "Add thank-you card";
		await reopened.fill(nextText);
		await page.keyboard.press("Enter");
		await expect(page.getByRole("button", { name: new RegExp(nextText) })).toBeFocused();
	});
}
