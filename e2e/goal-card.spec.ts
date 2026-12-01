import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	const ar = locale === "ar";
	const direction = ar ? "rtl" : "ltr";
	for (const theme of ["light", "dark"] as const) {
		test(`GoalCard renders states, keyboard actions, and folds blockers in ${locale} ${theme}`, async ({
			page,
			request,
		}) => {
			await openPreview(page, { locale, direction, theme }, "/components/GoalCard");
			const grid = page.locator(".goal-card-preview__grid");
			const cards = grid.getByRole("article");
			await expect(cards).toHaveCount(3);

			const first = cards.first();
			const last = cards.last();

			const meterFirst = first.getByRole("meter", { name: ar ? "تقدم الهدف" : "Goal progress" });
			await expect(meterFirst).toHaveAttribute("aria-valuenow", "61");
			await expect(meterFirst).toHaveAttribute("data-complete", "false");

			const meterDone = last.getByRole("meter", { name: ar ? "تقدم الهدف" : "Goal progress" });
			await expect(meterDone).toHaveAttribute("aria-valuenow", "100");
			await expect(meterDone).toHaveAttribute("data-complete", "true");

			// Ring uses primary ink in progress and switches to success at 100%.
			const inProgressStroke = await first
				.locator(".ts-goal-card__ring-fill")
				.evaluate((el) => getComputedStyle(el).stroke);
			const completeStroke = await last
				.locator(".ts-goal-card__ring-fill")
				.evaluate((el) => getComputedStyle(el).stroke);
			expect(inProgressStroke).not.toBe(completeStroke);

			await expectAccessible(page);
			await capturePreviewScreenshots(page, test.info(), `GoalCard-${locale}-${theme}`);

			const reviewButton = first.getByRole("button", { name: ar ? "مراجعة" : "Review" });
			await reviewButton.focus();
			await expect(reviewButton).toHaveCSS("outline-width", "2px");
			await expect(reviewButton).toHaveCSS("outline-offset", "2px");
			await expect(reviewButton).toHaveCSS(
				"outline-color",
				theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)",
			);
			await page.keyboard.press("Enter");
			await expect(first.locator("[data-slot='goal-card-blocker']")).toHaveCount(0);

			const runButton = first.getByRole("button", { name: ar ? "تشغيل الآن" : "Run now" });
			await runButton.focus();
			await page.keyboard.press("Enter");
			await expect(meterFirst).toHaveAttribute("aria-valuenow", "75");

			await expectNoHorizontalScroll(page);

			const markdown = await request.get(`/components/GoalCard.md?locale=${locale}`);
			expect(markdown.ok()).toBe(true);
			expect(markdown.headers()["content-type"]).toContain("text/markdown");
		});
	}
}

test("GoalCard respects prefers-reduced-motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/GoalCard");
	const first = page.locator(".goal-card-preview__grid").getByRole("article").first();
	const barTransition = await first
		.locator(".ts-goal-card__bar-fill")
		.evaluate((el) => getComputedStyle(el).transitionProperty);
	expect(barTransition).toBe("none");

	await first.getByRole("button", { name: "Review" }).click();
	await expect(first.locator("[data-slot='goal-card-blocker']")).toHaveCount(0);
	await expectNoHorizontalScroll(page);
});
