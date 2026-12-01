import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/BulkGeneration";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	const ar = locale === "ar";

	for (const theme of ["light", "dark"] as const) {
		test(`BulkGeneration ${locale} ${theme} layout, accessibility, and screenshots`, async ({ page }, testInfo) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await openPreview(page, { locale, direction, theme }, route);

			const firstCard = page.locator('[data-slot="bulk-generation"]').first();
			await expect(firstCard).toBeVisible();
			await expect(firstCard).toHaveAttribute("data-status", "review");

			const applyBtn = firstCard.getByRole("button", { name: ar ? "تطبيق ١" : "Apply 1" });
			await expect(applyBtn).toBeVisible();
			await expect(applyBtn).toHaveAttribute("data-agent-confirm", ar ? /تطبيق ١ تعديلًا/ : /Apply 1 change/);

			if (ar) {
				await expect(firstCard.locator(".ts-bulk-generation__cost-value")).toContainText("٠٫٤٤");
			}

			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `BulkGeneration-${locale}-${direction}-${theme}`, [1440]);

			await page.setViewportSize({ width: 390, height: 900 });
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `BulkGeneration-${locale}-${direction}-${theme}`, [390]);
		});
	}

	test(`BulkGeneration ${locale} keyboard toggle, retry, apply, undo, and reduced motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale, direction, theme: "light" }, route);

		const card = page.locator('[data-slot="bulk-generation"]').first();
		const runnerCheckbox = card.getByRole("checkbox", {
			name: ar ? "تضمين مفرش طاولة كتان" : "Include Linen table runner",
		});

		await runnerCheckbox.focus();
		await page.keyboard.press("Shift+Tab");
		await page.keyboard.press("Tab");
		await expect(runnerCheckbox).toBeFocused();
		const ring = await runnerCheckbox.evaluate((el) => {
			const style = getComputedStyle(el);
			return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor };
		});
		expect(ring).toEqual({ width: "2px", offset: "2px", color: "rgb(1, 105, 204)" });
		await expect(runnerCheckbox).toHaveAttribute("aria-checked", "false");

		await page.keyboard.press("Space");
		await expect(runnerCheckbox).toHaveAttribute("aria-checked", "true");

		const applyTwo = card.getByRole("button", { name: ar ? "تطبيق ٢" : "Apply 2" });
		await expect(applyTwo).toBeVisible();

		const retryBtn = card.getByRole("button", { name: ar ? "إعادة ١ فاشلة" : "Retry 1 failed" });
		await retryBtn.focus();
		await page.keyboard.press("Enter");

		const applyThree = card.getByRole("button", { name: ar ? "تطبيق ٣" : "Apply 3" });
		await expect(applyThree).toBeVisible();
		await applyThree.focus();
		await page.keyboard.press("Enter");

		const undoBtn = card.getByRole("button", { name: ar ? "تراجع" : "Undo" });
		await expect(undoBtn).toBeVisible();
		await expect(card).toHaveAttribute("data-status", "applied");

		await undoBtn.focus();
		await page.keyboard.press("Enter");
		await expect(card).toHaveAttribute("data-status", "review");
		await expect(applyThree).toBeVisible();
	});
}
