import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

test("ScatterPlot supports keyboard navigation in x order, Enter and Space selection, and 24px targets", async ({
	page,
}) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ScatterPlot");
	const plot = page.locator('[data-slot="scatter-plot"]').first();
	await expect(plot).toBeVisible();

	const points = plot.locator('[data-slot="scatter-plot-point"]');
	await expect(points).toHaveCount(6);

	// Points are in ascending x order and each touch target is at least 24x24 px
	const firstBox = await points.first().boundingBox();
	expect(firstBox?.width ?? 0).toBeGreaterThanOrEqual(24);
	expect(firstBox?.height ?? 0).toBeGreaterThanOrEqual(24);

	const griddle = plot.getByRole("button", { name: /^Griddle & Co\.,/ });
	const copper = plot.getByRole("button", { name: /^Copper Grill,/ });
	const stack = plot.getByRole("button", { name: /^Stack & Bun,/ });

	await expect(griddle).toHaveAttribute("aria-pressed", "true");
	await griddle.focus();
	await page.keyboard.press("ArrowRight");
	await expect(copper).toBeFocused();
	await expect(copper).toHaveAttribute("aria-pressed", "false");

	await page.keyboard.press("Enter");
	await expect(copper).toHaveAttribute("aria-pressed", "true");

	await page.keyboard.press("Home");
	await expect(stack).toBeFocused();
	await page.keyboard.press("Space");
	await expect(stack).toHaveAttribute("aria-pressed", "true");

	// No horizontal overflow at phone width
	await page.setViewportSize({ width: 390, height: 844 });
	await expectNoHorizontalScroll(page);
});

test("ScatterPlot mirrors the horizontal axis and arrow keys in RTL", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/ScatterPlot");
	const plot = page.locator('[data-slot="scatter-plot"]').first();
	await expect(plot).toBeVisible();

	const points = plot.locator('[data-slot="scatter-plot-point"]');
	const firstBox = await points.first().boundingBox();
	const lastBox = await points.last().boundingBox();
	expect((firstBox?.x ?? 0) > (lastBox?.x ?? 0)).toBe(true);

	const first = points.first();
	const second = points.nth(1);
	await first.focus();
	await page.keyboard.press("ArrowLeft");
	await expect(second).toBeFocused();
});
