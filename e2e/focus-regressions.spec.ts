import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	for (const theme of ["light", "dark"] as const) {
		const ar = locale === "ar";
		const state = { locale, direction: ar ? "rtl" : "ltr", theme } as const;
		for (const route of ["/nodes", "/nodes/support"]) {
			test(`Hiding the guide restores visible focus on ${route} in ${locale}/${theme}`, async ({ page }) => {
				for (const width of [390, 800, 1440]) {
					await page.setViewportSize({ width, height: 900 });
					await openPreview(page, state, route);
					const hide = page.getByRole("button", { name: ar ? "إخفاء الدليل" : "Hide guide" });
					await hide.focus();
					await page.keyboard.press("Enter");
					await expect(hide).toHaveCount(0);
					const trigger = page.getByRole("button", {
						name: width <= 800 ? (ar ? "إجراءات مسار العمل" : "Workflow actions") : ar ? "الدليل" : "Guide",
						exact: true,
					});
					await expect(trigger).toBeVisible();
					await expect(trigger).toBeFocused();
					await page.keyboard.press("Enter");
					if (width <= 800) {
						await page.getByRole("menuitemcheckbox", { name: ar ? "الدليل" : "Guide", exact: true }).click();
					}
					await expect(hide).toBeVisible();
				}
			});
		}

		test(`Chat ancestor ring follows focus visibility in ${locale}/${theme}`, async ({ page }) => {
			await openPreview(page, state, "/components/Chat");
			const composer = page.locator(".ts-chat__composer");
			const attach = composer.getByRole("button", { name: ar ? "إرفاق ملف" : "Attach file" });
			const input = composer.getByRole("textbox");
			await attach.click();
			await expect(attach).toBeFocused();
			await expect(composer).toHaveCSS("outline-style", "none");
			await input.click();
			await page.keyboard.type("Hello");
			await expect(input).toHaveValue("Hello");
			await expect(composer).toHaveCSS("outline-width", "2px");
			await expect(composer).toHaveCSS("outline-color", theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)");
			await page.keyboard.press("Tab");
			await expect(attach).toBeFocused();
			await expect(composer).toHaveCSS("outline-style", "solid");
			await expect(composer).toHaveCSS("outline-width", "2px");
		});
	}
}
