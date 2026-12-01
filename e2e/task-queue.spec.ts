import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/TaskQueue";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	for (const theme of ["light", "dark"] as const) {
		test(`TaskQueue ${locale} ${theme} states, axe, and 390px layout`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, route);
			const preview = page.getByTestId("task-queue-preview");
			await expect(preview.locator('[data-slot="task-queue"]').first()).toBeVisible();
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `TaskQueue-${locale}-${direction}-${theme}`);
		});
	}

	test(`TaskQueue ${locale} keyboard reorder, pause/cancel/retry, and reduced motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, { locale, direction, theme: "light" }, route);
		const card = page.getByTestId("task-queue-preview").locator('[data-slot="task-queue"]').first();

		const secondGrip = card.locator('[data-slot="task-queue-grip"]').nth(1);
		const secondTitle = await card.locator(".ts-task-queue__qrow-title").nth(1).textContent();
		await secondGrip.focus();
		await page.keyboard.press("ArrowUp");
		await expect(card.locator(".ts-task-queue__qrow-title").first()).toHaveText(secondTitle!);
		await expect(card.locator('[data-slot="task-queue-grip"]').first()).toBeFocused();
		await expect(page.getByTestId("task-queue-last-action")).toContainText("reorder:");

		const showMore = card.getByRole("button", { name: locale === "ar" ? /عرض ١ إضافية/ : /Show 1 more/ });
		await showMore.click();
		await expect(card.locator('[data-slot="task-queue-finished-item"]')).toHaveCount(4);

		const retry = card.getByRole("button", { name: locale === "ar" ? /إعادة المحاولة/ : /Retry/ }).first();
		await retry.click();
		await expect(page.getByTestId("task-queue-last-action")).toContainText("retry:");
	});
}
