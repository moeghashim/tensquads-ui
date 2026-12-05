import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Popover covers open/closed states, overflow, and axe", async ({ page }) => {
	await openPreview(page, enLight, "/components/Popover");
	const trigger = page
		.getByRole("region", { name: "Popover examples" })
		.getByRole("button", { name: "Assign courier" });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Assign courier" });
	await expect(trigger).toBeVisible();
	await expect(fixtureTrigger).toBeVisible();
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await trigger.click();
		const popover = page.getByRole("dialog", { name: "Dispatch settings" });
		await expect(popover).toBeVisible();
		await expect(popover).not.toHaveAttribute("data-starting-style");
		await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		const dimensions = await page.evaluate(() => ({
			viewport: document.documentElement.clientWidth,
			content: document.documentElement.scrollWidth,
		}));
		expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
		await page.keyboard.press("Escape");
		await expect(popover).toHaveCount(0);
		await expect(trigger).toBeFocused();
	}
});

test("HoverCard opens on hover/focus, passes axe, and avoids overflow", async ({ page }) => {
	await openPreview(page, enLight, "/components/HoverCard");
	const trigger = page.getByRole("region", { name: "HoverCard examples" }).getByRole("link", { name: /Pisa/ });
	const fixtureLink = page.getByRole("region", { name: "OpenUI fixture" }).getByRole("link", { name: "Pisa" });
	await expect(trigger).toBeVisible();
	await expect(fixtureLink).toBeVisible();
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await page.mouse.move(0, 0);
		await trigger.hover();
		const card = page.locator('[data-slot="hover-card-content"]');
		await expect(card).toBeVisible();
		await expect(card).not.toHaveAttribute("data-starting-style");
		await card.evaluate((el) => Promise.allSettled(el.getAnimations().map((animation) => animation.finished)));
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		const dimensions = await page.evaluate(() => ({
			viewport: document.documentElement.clientWidth,
			content: document.documentElement.scrollWidth,
		}));
		expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
		await page.keyboard.press("Escape");
		await expect(card).toHaveCount(0);
	}
});

test("Drawer opens inline-end on desktop and as a bottom sheet on phones", async ({ page }) => {
	await openPreview(page, enLight, "/components/Drawer");

	const trigger = page.getByRole("button", { name: "View order details", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Order details" });
	await expect(trigger).toBeVisible();
	await expect(fixtureTrigger).toBeVisible();
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await trigger.click();
		const drawer = page.getByRole("dialog", { name: "Order #1044" });
		await expect(drawer).toBeVisible();
		if (width === 1440) {
			await expect(drawer).toHaveAttribute("data-side", "right");
		} else {
			await expect(drawer).toHaveAttribute("data-side", "bottom");
		}
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		const dimensions = await page.evaluate(() => ({
			viewport: document.documentElement.clientWidth,
			content: document.documentElement.scrollWidth,
		}));
		expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
		await page.keyboard.press("Escape");
		await expect(drawer).toHaveCount(0);
		await expect(trigger).toBeFocused();
	}
});

test("AlertDialog focuses safe action, carries data-agent-confirm, and passes axe", async ({ page }) => {
	await openPreview(page, enLight, "/components/AlertDialog");
	const trigger = page.getByRole("button", { name: "Refund order #1044", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Refund order" });
	await expect(trigger).toBeVisible();
	await expect(fixtureTrigger).toBeVisible();
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await trigger.click();
		const dialog = page.getByRole("alertdialog", { name: "Refund order #1044?" });
		await expect(dialog).toBeVisible();
		await expect(dialog).not.toHaveAttribute("data-starting-style");
		await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
		const safeButton = dialog.getByRole("button", { name: "Keep order" });
		const confirmButton = dialog.getByRole("button", { name: "Confirm refund" });
		await expect(safeButton).toBeFocused();
		await expect(confirmButton).toHaveAttribute("data-agent-confirm", /.+/);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		const dimensions = await page.evaluate(() => ({
			viewport: document.documentElement.clientWidth,
			content: document.documentElement.scrollWidth,
		}));
		expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
		await page.keyboard.press("Escape");
		await expect(dialog).toHaveCount(0);
		await expect(trigger).toBeFocused();
	}
});

test("AlertDialog traps Tab inside and returns focus on Escape", async ({ page }) => {
	await openPreview(page, enLight, "/components/AlertDialog");
	const trigger = page.getByRole("button", { name: "Refund order #1044", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Refund order" });
	await expect(fixtureTrigger).toBeVisible();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const dialog = page.getByRole("alertdialog", { name: "Refund order #1044?" });
	await expect(dialog).toBeVisible();
	const safeButton = dialog.getByRole("button", { name: "Keep order" });
	const confirmButton = dialog.getByRole("button", { name: "Confirm refund" });
	await expect(safeButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(confirmButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(safeButton).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test("Drawer traps Tab inside and returns focus on Escape", async ({ page }) => {
	await openPreview(page, enLight, "/components/Drawer");
	const trigger = page.getByRole("button", { name: "View order details", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Order details" });
	await expect(fixtureTrigger).toBeVisible();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const drawer = page.getByRole("dialog", { name: "Order #1044" });
	await expect(drawer).toBeVisible();
	const closeButton = drawer.getByRole("button", { name: "Close" });
	const contactButton = drawer.getByRole("button", { name: "Contact customer" });
	await expect(closeButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(contactButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(closeButton).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(drawer).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test("Drawer opens on the left in RTL", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, arLight, "/components/Drawer");
	await page.getByRole("button", { name: "عرض تفاصيل الطلب", exact: true }).click();
	await expect(page.getByRole("dialog", { name: "الطلب #1044" })).toHaveAttribute("data-side", "left");
});
