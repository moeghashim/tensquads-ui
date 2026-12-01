import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";

	for (const theme of ["light", "dark"] as const) {
		test(`Avatar and AvatarStack ${locale} ${theme}`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/Avatar");
			await expect(page.locator('[data-slot="avatar"]').first()).toBeVisible();
			await expect(page.locator(".ts-avatar__presence").first()).toBeVisible();
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `Avatar-${locale}-${direction}-${theme}`, [1440, 390]);

			await openPreview(page, { locale, direction, theme }, "/components/AvatarStack");
			const firstStack = page.locator('[data-slot="avatar-stack"]').first();
			await expect(firstStack).toBeVisible();
			await expect(firstStack.locator(".ts-avatar__presence")).toHaveCount(4);
			await expect(firstStack.locator('[data-slot="avatar-stack-overflow"]')).toContainText(
				locale === "ar" ? "+٢" : "+2",
			);
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `AvatarStack-${locale}-${direction}-${theme}`, [1440, 390]);
		});

		test(`Progress ${locale} ${theme}`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/Progress");
			const determinate = page.getByRole("progressbar", {
				name: locale === "ar" ? "تجهيز الشحن السريع" : "Prepare express dispatch",
			});
			await expect(determinate.first()).toHaveAttribute("aria-valuenow", "60");
			await expect(async () => {
				await page.getByRole("button", { name: locale === "ar" ? "تقدم ٢٠٪" : "Advance 20%" }).click();
				await expect(determinate.first()).toHaveAttribute("aria-valuenow", "80");
			}).toPass({ timeout: 10_000 });
			const indeterminate = page.getByRole("progressbar", {
				name: locale === "ar" ? "جارٍ الاتصال بالخادم" : "Connecting to server",
			});
			await expect(indeterminate).toHaveAttribute("data-indeterminate");
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `Progress-${locale}-${direction}-${theme}`, [1440, 390]);
		});

		test(`Timeline ${locale} ${theme} keyboard and mobile sheet`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/Timeline");
			const list = page.getByRole("list", { name: locale === "ar" ? "الخط الزمني للمهمة" : "Run timeline" }).first();
			const items = list.getByRole("listitem");
			await expect(items).toHaveCount(4);
			await expect(items.nth(0)).toHaveAttribute("data-first", "");
			await items.nth(3).focus();
			await expect(items.nth(3)).toBeFocused();
			await page.keyboard.press("Home");
			await expect(items.nth(0)).toBeFocused();
			await page.keyboard.press("ArrowDown");
			await expect(items.nth(1)).toBeFocused();
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `Timeline-${locale}-${direction}-${theme}`, [1440, 390]);

			await page.setViewportSize({ width: 390, height: 844 });
			await page.getByRole("button", { name: locale === "ar" ? "فتح في لوحة سفلية" : "Open in sheet" }).click();
			const dialog = page.getByRole("dialog", { name: locale === "ar" ? "الخط الزمني للمهمة" : "Run timeline" });
			await expect(dialog).toBeVisible();
			await expect(dialog.getByRole("listitem")).toHaveCount(4);
			await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
			await expectAccessible(page);
			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);
		});

		test(`Toast ${locale} ${theme} action, keyboard and dismissal`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, "/components/Toast");
			const region = page.getByRole("region", { name: locale === "ar" ? "الإشعارات" : "Notifications" });
			await expect(async () => {
				await page.getByRole("button", { name: locale === "ar" ? "نجاح" : "Success" }).click();
				await expect(region).toBeVisible({ timeout: 2_000 });
			}).toPass({ timeout: 10_000 });
			await expect(region.getByText(locale === "ar" ? "تم إرسال التأكيد" : "Confirmation shipped")).toBeVisible();
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `Toast-${locale}-${direction}-${theme}`, [1440, 390]);

			await region.getByRole("button", { name: locale === "ar" ? "تراجع" : "Undo" }).click();
			await expect(page.getByText(locale === "ar" ? "تم التراجع عن الإرسال." : "Shipment undone.")).toBeVisible();
		});
	}
}

test("status component prop tables keep union types in one cell on mobile", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const component of ["Avatar", "AvatarStack", "Progress", "Timeline", "Toast"]) {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${component}`);
		const table = page.locator(".markdown-document table");
		await expect(table.getByRole("columnheader")).toHaveCount(3);
		for (const row of await table.locator("tbody tr").all()) {
			await expect(row.getByRole("cell")).toHaveCount(3);
		}
		if (component === "AvatarStack") {
			await expect(table.getByRole("cell", { name: '"sm" | "md" | "lg"', exact: true })).toBeVisible();
		}
		await expectNoHorizontalScroll(page);
	}
});
