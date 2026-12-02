import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Menu shows open and closed states", async ({ page }) => {
	await openPreview(page, enLight, "/components/Menu");
	await expect(page.getByRole("heading", { name: "Menu", level: 1, exact: true })).toBeVisible();
	await expect(page.locator('[data-slot="menu-trigger"]')).toHaveCount(4);
	await expect(page.locator('[data-slot="menu-content"][data-open]')).toHaveCount(1);
	await expect(page.locator('[data-slot="menu-item"][data-destructive]')).toHaveCount(1);
	await expect(page.locator('[data-slot="menu-item"][data-disabled]')).toHaveCount(1);
});

test("Menu settings show checked, focused and disabled states", async ({ page }) => {
	await openPreview(page, enLight, "/components/Menu");
	await expect(page.locator('[data-slot="menu-content"][data-open]:popover-open')).toBeVisible();
	const softTrigger = page.locator('[data-slot="menu-trigger"].ts-button--soft');
	await softTrigger.click();
	await expect(softTrigger).toHaveAttribute("aria-expanded", "false");
	const trigger = page.getByRole("button", { name: "View options" });
	await trigger.press("ArrowDown");

	const guides = page.getByRole("menuitemcheckbox", { name: "Show guides" });
	const grid = page.getByRole("menuitemcheckbox", { name: "Show grid" });
	const compact = page.getByRole("menuitemradio", { name: "Compact" });
	const comfortable = page.getByRole("menuitemradio", { name: "Comfortable" });
	const indicator = (item: typeof guides) => item.locator('[data-slot="menu-item-indicator"]');
	await expect(guides).toBeFocused();
	await expect(indicator(guides)).toHaveAttribute("data-checked", "");
	await expect(indicator(compact)).toHaveAttribute("data-checked", "");
	await expect(indicator(comfortable)).toHaveAttribute("data-unchecked", "");
	await expectAccessible(page);

	await page.keyboard.press("Space");
	await expect(guides).toHaveAttribute("aria-checked", "false");
	await expect(indicator(guides)).toHaveAttribute("data-unchecked", "");
	await page.keyboard.press("ArrowDown");
	await expect(grid).toBeFocused();
	await expect(grid).toHaveAttribute("aria-disabled", "true");
	await page.keyboard.press("Space");
	await expect(grid).toHaveAttribute("aria-checked", "false");
	await page.keyboard.press("ArrowDown");
	await expect(compact).toBeFocused();
	await page.keyboard.press("ArrowDown");
	await expect(comfortable).toBeFocused();
	await page.keyboard.press("Space");
	await expect(comfortable).toHaveAttribute("aria-checked", "true");
	await expect(compact).toHaveAttribute("aria-checked", "false");
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();
});

test("Menu opens with Enter, Space, and ArrowDown, aligns with direction, and returns focus on Escape", async ({
	page,
}) => {
	await openPreview(page, enLight, "/components/Menu");
	const trigger = page.locator('[data-slot="menu-trigger"]').first();
	for (const key of ["Enter", " ", "ArrowDown"]) {
		await trigger.focus();
		await page.keyboard.press(key);
		const first = page.getByRole("menuitem", { name: "Open project" }).first();
		await expect(first).toBeFocused();
		const content = page.locator('[data-slot="menu-content"][data-open]').first();
		await expect(content).toHaveAttribute("data-align", "start");
		const [triggerBounds, contentBounds] = await Promise.all([trigger.boundingBox(), content.boundingBox()]);
		expect(triggerBounds).not.toBeNull();
		expect(contentBounds).not.toBeNull();
		if (triggerBounds && contentBounds) {
			const triggerEdge = triggerBounds.x;
			const contentEdge = contentBounds.x;
			expect(contentEdge).toBeCloseTo(triggerEdge, 0);
		}
		await page.keyboard.press("ArrowDown");
		await expect(page.getByRole("menuitem", { name: "Duplicate" }).first()).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(trigger).toBeFocused();
	}
});

test("Menu start alignment follows RTL", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/Menu");
	const trigger = page.locator('[data-slot="menu-trigger"]').first();
	await trigger.press("Enter");
	const content = page.locator('[data-slot="menu-content"][data-open]').first();
	await expect
		.poll(async () => {
			const anchor = await trigger.boundingBox();
			const popup = await content.boundingBox();
			return anchor && popup ? Math.abs(anchor.x + anchor.width - popup.x - popup.width) : Infinity;
		})
		.toBeLessThanOrEqual(1);
});
