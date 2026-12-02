import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Dialog covers closed and open states, axe, and viewport bounds", async ({ page }) => {
	await openPreview(page, enLight, "/components/Dialog");
	const examples = [
		{ id: "simple", trigger: "Open dialog", title: "Review request" },
		{ id: "form", trigger: "Edit project", title: "Edit project" },
		{ id: "destructive", trigger: "Delete project", title: "Delete project?" },
	];
	const trigger = page.getByRole("button", { name: "Open dialog" });
	const fixtureTrigger = page.getByRole("region", { name: "OpenUI fixture" }).getByRole("button", { name: "Review" });
	await expect(trigger).toBeVisible();
	await expect(fixtureTrigger).toBeVisible();
	await expect(page.getByRole("dialog")).toHaveCount(0);
	for (const example of examples) {
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await page.getByRole("button", { name: example.trigger, exact: true }).click();
			const dialog = page.getByRole("dialog", { name: example.title, exact: true });
			await expect(dialog).toBeVisible();
			await expect(dialog).toHaveAttribute("data-open");
			await expect(dialog).not.toHaveAttribute("data-starting-style");
			await page.evaluate(async () => {
				await document.fonts.ready;
				await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
			});
			if (example.id === "form") {
				await expect(dialog.getByRole("textbox", { name: "Project name" })).toBeVisible();
			}
			const axe = await new AxeBuilder({ page }).analyze();
			expect(axe.violations).toEqual([]);
			const bounds = await dialog.boundingBox();
			expect(bounds).not.toBeNull();
			if (!bounds) throw new Error("Dialog has no visible bounds");
			expect(bounds.x).toBeGreaterThanOrEqual(0);
			expect(bounds.y).toBeGreaterThanOrEqual(0);
			expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
			expect(bounds.y + bounds.height).toBeLessThanOrEqual(900);
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);
		}
	}
});

test("every Dialog example stays within the viewport", async ({ page }) => {
	await openPreview(page, enLight, "/components/Dialog");
	const labels = ["Open dialog", "Edit project", "Delete project", "Review"];
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		for (const name of labels) {
			await page.getByRole("button", { name, exact: true }).click();
			const dialog = page.getByRole("dialog");
			await expect(dialog).toBeVisible();
			await expect(dialog).not.toHaveAttribute("data-starting-style");
			const bounds = await dialog.boundingBox();
			expect(bounds).not.toBeNull();
			if (!bounds) throw new Error("Dialog has no visible bounds");
			expect(bounds.x).toBeGreaterThanOrEqual(0);
			expect(bounds.y).toBeGreaterThanOrEqual(0);
			expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
			expect(bounds.y + bounds.height).toBeLessThanOrEqual(900);
			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);
		}
	}
});

test("Dialog traps Tab, opens from the keyboard, and returns focus after Escape", async ({ page }) => {
	await openPreview(page, enLight, "/components/Dialog");
	const trigger = page.getByRole("button", { name: "Open dialog" });
	await trigger.focus();
	await page.keyboard.press("Enter");
	const dialog = page.getByRole("dialog", { name: "Review request" });
	await expect(dialog).toBeVisible();
	await expect(dialog).toContainText("Review their profile before adding them to the squad.");
	await expect
		.poll(() => page.evaluate(() => document.activeElement?.closest('[data-slot="dialog-content"]') !== null))
		.toBe(true);
	const controls = dialog.getByRole("button");
	await controls.last().focus();
	await page.keyboard.press("Tab");
	await expect(controls.first()).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
});
