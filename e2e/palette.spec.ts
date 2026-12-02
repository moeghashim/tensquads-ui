import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Palette inserts by pointer and keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/Palette");
	const palette = page.getByRole("toolbar", { name: "Workflow nodes" });
	const button = palette.getByRole("button", { name: "Agent" });
	await expect(palette).toHaveCSS("width", "200px");
	await expect(button).toHaveCSS("height", "40px");
	await button.click();
	await expect(page.getByRole("status")).toHaveText("Added: Agent");
	await expect(page.locator(".palette-preview")).toHaveAttribute("data-last-source", "mouse");
	await button.focus();
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("Added: End");
	await expect(page.locator(".palette-preview")).toHaveAttribute("data-last-source", "keyboard");
	await page.keyboard.press("Space");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Space");
	await expect(page.getByRole("status")).toHaveText("Added: Note");
});

test("Palette drops on Canvas in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Palette");
	const palette = page.getByRole("toolbar", { name: "Workflow nodes" });
	const row = palette.getByRole("button", { name: "Agent" });
	const canvas = page.getByRole("region", { name: "Workflow builder" });
	const ghost = page.locator(".ts-palette__ghost");
	const nodes = canvas.locator("[data-node-id]");
	await canvas.scrollIntoViewIfNeeded();
	const canvasBox = (await canvas.boundingBox())!;
	const paletteBox = (await palette.boundingBox())!;
	expect(paletteBox.height).toBeLessThan(canvasBox.height);
	const rowBox = (await row.boundingBox())!;
	const press = { x: rowBox.x + rowBox.width / 2, y: rowBox.y + rowBox.height / 2 };
	const place = {
		x: canvasBox.x + canvasBox.width * 0.7,
		y: canvasBox.y + canvasBox.height * 0.75,
	};
	const dragTo = async (to: { x: number; y: number }) => {
		await page.mouse.move(press.x, press.y);
		await page.mouse.down();
		await page.mouse.move(to.x, to.y, { steps: 12 });
		await expect(ghost).toBeVisible();
	};
	const expectAtPlace = async (index: number) => {
		const box = (await nodes.nth(index).boundingBox())!;
		const start = box.x;
		expect(Math.abs(start - place.x)).toBeLessThanOrEqual(2);
		expect(Math.abs(box.y - place.y)).toBeLessThanOrEqual(2);
	};

	await dragTo(place);
	// The ghost keeps the place under the pointer where the row was pressed.
	await expect
		.poll(async () => {
			const box = (await ghost.boundingBox())!;
			return Math.hypot(box.x + press.x - rowBox.x - place.x, box.y + press.y - rowBox.y - place.y);
		})
		.toBeLessThanOrEqual(1);
	await page.mouse.up();
	await expect(nodes).toHaveCount(2);
	await expect(ghost).toHaveCount(0);
	await expect(page.locator(".palette-preview")).toHaveAttribute("data-last-source", "mouse");
	await expectAtPlace(1);

	await page.mouse.move(place.x, canvasBox.y + canvasBox.height * 0.3);
	await page.keyboard.down("Control");
	await page.mouse.wheel(0, -120);
	await page.keyboard.up("Control");
	await expect.poll(async () => (await nodes.nth(0).boundingBox())!.width).toBeGreaterThan(90);
	await dragTo(place);
	await page.mouse.up();
	await expect(nodes).toHaveCount(3);
	await expectAtPlace(2);

	await dragTo(place);
	await page.mouse.move(press.x, press.y + 60, { steps: 8 });
	await page.mouse.up();
	await expect(ghost).toHaveCount(0);
	await expect(nodes).toHaveCount(3);

	await dragTo(place);
	await page.keyboard.press("Escape");
	await expect(ghost).toHaveCount(0);
	await page.mouse.up();
	await expect(nodes).toHaveCount(3);

	await row.press("Enter");
	await expect(nodes).toHaveCount(4);
});

test("Palette drop uses the right node edge in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Palette");
	const row = page.getByRole("toolbar", { name: "عُقد سير العمل" }).getByRole("button", { name: "وكيل" });
	const canvas = page.getByRole("region", { name: "منشئ سير العمل" });
	await canvas.scrollIntoViewIfNeeded();
	const bounds = (await canvas.boundingBox())!;
	const rowBox = (await row.boundingBox())!;
	const x = bounds.x + bounds.width * 0.3;
	const y = bounds.y + bounds.height * 0.75;
	await page.mouse.move(rowBox.x + rowBox.width / 2, rowBox.y + rowBox.height / 2);
	await page.mouse.down();
	await page.mouse.move(x, y, { steps: 12 });
	await page.mouse.up();
	const added = canvas.locator("[data-node-id]").nth(1);
	await expect(added).toBeVisible();
	const box = (await added.boundingBox())!;
	expect(Math.abs(box.x + box.width - x)).toBeLessThanOrEqual(2);
});
