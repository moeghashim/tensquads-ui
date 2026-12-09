import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "./helpers/preview";

test("InsightCard toggles aria-pressed while keeping its accessible name and showing the applied badge", async ({
	page,
}) => {
	await page.goto("/components/InsightCard?frame=true&locale=en&dir=ltr&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.evaluate(() => document.fonts.ready);

	const card = page.locator('[data-slot="insight-card"]').first();
	const button = card.getByRole("button", { name: "Use this" });
	const appliedBadge = card.locator('[data-slot="insight-card-applied"]');
	await expect(button).toHaveAttribute("aria-pressed", "false");
	await expect(appliedBadge).toHaveCount(0);
	await expect(card).toHaveAttribute("data-applied", "false");

	await button.click();
	await expect(card.getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "true");
	await expect(appliedBadge).toBeVisible();
	await expect(appliedBadge).toHaveText("Used");
	await expect(card).toHaveAttribute("data-applied", "true");

	await button.click();
	await expect(card.getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "false");
	await expect(appliedBadge).toHaveCount(0);
	await expect(card).toHaveAttribute("data-applied", "false");
});

test("Bars target marker mirrors in RTL and neither component overflows at 360px", async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 844 });

	await page.goto("/components/Bars?frame=true&locale=en&dir=ltr&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.evaluate(() => document.fonts.ready);
	await expectNoHorizontalScroll(page);

	const ltrRatio = await page
		.locator('[data-slot="bars-target"]')
		.first()
		.evaluate((marker) => {
			const track = marker.parentElement?.getBoundingClientRect();
			const rect = marker.getBoundingClientRect();
			if (!track || track.width === 0) return -1;
			return (rect.left + rect.width / 2 - track.left) / track.width;
		});
	expect(ltrRatio).toBeGreaterThan(0.7);

	await page.goto("/components/Bars?frame=true&locale=ar&dir=rtl&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.evaluate(() => document.fonts.ready);
	await expectNoHorizontalScroll(page);

	const rtlRatio = await page
		.locator('[data-slot="bars-target"]')
		.first()
		.evaluate((marker) => {
			const track = marker.parentElement?.getBoundingClientRect();
			const rect = marker.getBoundingClientRect();
			if (!track || track.width === 0) return -1;
			return (rect.left + rect.width / 2 - track.left) / track.width;
		});
	expect(rtlRatio).toBeLessThan(0.3);

	await page.goto("/components/InsightCard?frame=true&locale=en&dir=ltr&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.evaluate(() => document.fonts.ready);
	await expectNoHorizontalScroll(page);

	await page.goto("/components/InsightCard?frame=true&locale=ar&dir=rtl&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.evaluate(() => document.fonts.ready);
	await expectNoHorizontalScroll(page);
});
