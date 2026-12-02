import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("GoalCard renders states, keyboard actions, and folds blockers", async ({ page, request }) => {
	await openPreview(page, enLight, "/components/GoalCard");
	const grid = page.locator(".goal-card-preview__grid");
	const cards = grid.getByRole("article");
	await expect(cards).toHaveCount(3);

	const first = cards.first();
	const last = cards.last();

	const meterFirst = first.getByRole("meter", { name: "Goal progress" });
	await expect(meterFirst).toHaveAttribute("aria-valuenow", "61");
	await expect(meterFirst).toHaveAttribute("data-complete", "false");

	const meterDone = last.getByRole("meter", { name: "Goal progress" });
	await expect(meterDone).toHaveAttribute("aria-valuenow", "100");
	await expect(meterDone).toHaveAttribute("data-complete", "true");

	const reviewButton = first.getByRole("button", { name: "Review" });
	await reviewButton.focus();
	await expect(reviewButton).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(first.locator("[data-slot='goal-card-blocker']")).toHaveCount(0);

	const runButton = first.getByRole("button", { name: "Run now" });
	await runButton.focus();
	await page.keyboard.press("Enter");
	await expect(meterFirst).toHaveAttribute("aria-valuenow", "75");

	const markdown = await request.get("/components/GoalCard.md?locale=en");
	expect(markdown.ok()).toBe(true);
	expect(markdown.headers()["content-type"]).toContain("text/markdown");
});

test("GoalCard respects prefers-reduced-motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enLight, "/components/GoalCard");
	const first = page.locator(".goal-card-preview__grid").getByRole("article").first();
	const barTransition = await first
		.locator(".ts-goal-card__bar-fill")
		.evaluate((el) => getComputedStyle(el).transitionProperty);
	expect(barTransition).toBe("none");

	await first.getByRole("button", { name: "Review" }).click();
	await expect(first.locator("[data-slot='goal-card-blocker']")).toHaveCount(0);
	await expectNoHorizontalScroll(page);
});
