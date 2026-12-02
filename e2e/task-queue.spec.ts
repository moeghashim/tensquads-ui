import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/TaskQueue";

for (const locale of ["en", "ar"] as const) {
	const direction = locale === "ar" ? "rtl" : "ltr";
	const unknownTaskTitle = locale === "ar" ? "مزامنة المخزون عبر القنوات" : "Sync stock across channels";
	for (const theme of ["light", "dark"] as const) {
		test(`TaskQueue ${locale} ${theme} states, axe, and 390px layout`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, route);
			const preview = page.getByTestId("task-queue-preview");
			const card = preview.locator('[data-slot="task-queue"]').first();
			await expect(card).toBeVisible();

			const indeterminate = card.getByRole("progressbar", { name: unknownTaskTitle });
			await expect(indeterminate).toHaveAttribute("data-indeterminate", "");
			await expect(indeterminate).not.toHaveAttribute("aria-valuenow");
			const indicator = indeterminate.locator(".ts-progress__indicator[data-indeterminate]");
			await expect(indicator).toBeVisible();
			const motion = await indeterminate.evaluate((root) => {
				const track = root.querySelector('[data-slot="progress-track"]')!;
				const bar = root.querySelector('[data-slot="progress-indicator"]')!;
				const style = getComputedStyle(bar);
				return {
					animationName: style.animationName,
					trackWidth: track.getBoundingClientRect().width,
					indicatorWidth: bar.getBoundingClientRect().width,
				};
			});
			expect(motion.animationName).toBe("ts-progress-slide");
			expect(motion.indicatorWidth).toBeGreaterThan(0);
			expect(motion.indicatorWidth).toBeLessThan(motion.trackWidth);

			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
			await capturePreviewScreenshots(page, testInfo, `TaskQueue-${locale}-${direction}-${theme}`);
		});
	}

	test(`TaskQueue ${locale} keyboard reorder, pause/cancel/retry, and reduced motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, { locale, direction, theme: "light" }, route);
		const card = page.getByTestId("task-queue-preview").locator('[data-slot="task-queue"]').first();

		const indeterminate = card.getByRole("progressbar", { name: unknownTaskTitle });
		await expect(indeterminate).toHaveAttribute("data-indeterminate", "");
		await expect(indeterminate).not.toHaveAttribute("aria-valuenow");
		const reduced = await indeterminate.evaluate((root) => {
			const track = root.querySelector('[data-slot="progress-track"]')!;
			const bar = root.querySelector('[data-slot="progress-indicator"]')!;
			const style = getComputedStyle(bar);
			return {
				animationName: style.animationName,
				opacity: Number(style.opacity),
				trackWidth: track.getBoundingClientRect().width,
				indicatorWidth: bar.getBoundingClientRect().width,
			};
		});
		expect(reduced.animationName).toBe("none");
		expect(reduced.opacity).toBeCloseTo(0.65, 2);
		expect(reduced.indicatorWidth).toBeGreaterThan(0);
		expect(reduced.indicatorWidth).toBeLessThan(reduced.trackWidth);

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
