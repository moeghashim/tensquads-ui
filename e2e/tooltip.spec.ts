import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Tooltip placement, focus and descriptions in LTR", async ({ page }) => {
	await openPreview(page, enLight, "/components/Tooltip");
	await expect(page.getByRole("heading", { name: "Tooltip", level: 1 })).toBeVisible();
	const preview = page.getByRole("region", {
		name: "Tooltip placements",
	});
	const triggerName = "Add item";
	const hint = "Create a new item";
	const sides = ["top", "right", "bottom", "left"] as const;

	await page.keyboard.press("Tab");
	for (const [index, side] of sides.entries()) {
		const trigger = preview.getByRole("button", { name: triggerName }).nth(index);
		await trigger.focus();
		await expect(trigger).toBeFocused();
		const tooltip = page.locator('[data-slot="tooltip-content"][data-open]');
		await expect(tooltip).toHaveCount(1);
		await expect(tooltip).toBeVisible();
		const expectedSide = side;
		await expect(tooltip).toHaveAttribute("data-side", expectedSide);
		// UI SDK start/end placements mirror across the reading direction.
		await expect
			.poll(async () => {
				const anchor = await trigger.boundingBox();
				const content = await tooltip.boundingBox();
				if (!anchor || !content) return false;
				switch (expectedSide) {
					case "top":
						return content.y + content.height <= anchor.y;
					case "right":
						return content.x >= anchor.x + anchor.width;
					case "bottom":
						return content.y >= anchor.y + anchor.height;
					case "left":
						return content.x + content.width <= anchor.x;
				}
			})
			.toBe(true);
		await expect(tooltip).toContainText(hint);
		await expect(trigger).toHaveAttribute("aria-describedby", /.+/);
		await expect(tooltip.locator('[data-slot="tooltip-shortcut"]')).toContainText("K");
		await expect(page.locator('[data-slot="tooltip-content"][data-open]')).toHaveCount(1);
	}
});

test("Tooltip horizontal placements mirror in RTL", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/Tooltip");
	const triggers = page.getByRole("region", { name: "مواضع التلميح" }).getByRole("button", { name: "إضافة عنصر" });
	await page.keyboard.press("Tab");
	for (const [index, side] of [
		[1, "left"],
		[3, "right"],
	] as const) {
		await triggers.nth(index).focus();
		await expect(page.locator('[data-slot="tooltip-content"][data-open]')).toHaveAttribute("data-side", side);
	}
});
