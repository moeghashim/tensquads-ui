import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Inspector edits fields and runs actions", async ({ page }) => {
	await openPreview(page, enLight, "/components/Inspector");
	const inspector = page.getByRole("region", { name: "Agent" });
	const name = inspector.getByRole("textbox", { name: "Name" });
	const instructions = inspector.getByRole("textbox", { name: "Instructions" });
	const reasoning = inspector.getByRole("switch", { name: "Reasoning" });
	const before = await instructions.boundingBox();
	await name.fill("Mina");
	const longLine = "Help customers with their orders and give clear next steps. ".repeat(12);
	await instructions.fill(`${longLine}\n${longLine}`);
	await expect.poll(async () => (await instructions.boundingBox())?.height ?? 0).toBeGreaterThan(before?.height ?? 0);
	await reasoning.focus();
	await page.keyboard.press("Space");
	await expect(reasoning).not.toBeChecked();
	await page.getByRole("button", { name: "Duplicate" }).focus();
	await expect(page.getByRole("tooltip")).toHaveText("Duplicate");
	for (const [label, status] of [
		["Add a suggestion", "Suggestion added"],
		["Duplicate", "Agent duplicated"],
		["Delete", "Agent deleted"],
		["More", "More options opened"],
		["Evaluate", "Evaluation started"],
	] as const) {
		await page.getByRole("button", { name: label }).click();
		await expect(page.getByRole("status")).toContainText(status);
	}
	await expect(nameFieldRow(name)).toHaveCSS("height", "28px");
	await expect(nameFieldRow(reasoning)).toHaveCSS("height", "28px");
	const labelBox = await inspector.getByText("Name", { exact: true }).boundingBox();
	const inputBox = await name.boundingBox();
	expect(labelBox).not.toBeNull();
	expect(inputBox).not.toBeNull();
	expect(labelBox!.x).toBeLessThan(inputBox!.x);
	await page.setViewportSize({ width: 360, height: 844 });
	await expectNoHorizontalScroll(page);
});

test("Inspector mirrors label-to-input alignment in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Inspector");
	const inspector = page.getByRole("region", { name: "وكيل" });
	const name = inspector.getByRole("textbox", { name: "الاسم" });
	const labelBox = await inspector.getByText("الاسم", { exact: true }).boundingBox();
	const inputBox = await name.boundingBox();
	expect(labelBox).not.toBeNull();
	expect(inputBox).not.toBeNull();
	expect(labelBox!.x).toBeGreaterThan(inputBox!.x);
});

test("Inspector chooses, connects and removes by keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/Inspector");
	const inspector = page.getByRole("region", { name: "Agent" });
	const model = inspector.getByRole("combobox", { name: "Model" });
	const connects = inspector.getByRole("combobox", { name: "Connects to" });
	const list = page.getByRole("listbox");
	for (const field of [model, connects]) await expect(nameFieldRow(field)).toHaveCSS("height", "28px");

	await model.focus();
	await page.keyboard.press("Enter");
	await expect(list).toBeVisible();
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(list).toBeHidden();
	await expect(model).toBeFocused();
	await expect(model).toHaveText("Thorough");

	// The whole row is the trigger, so a press on the label opens the list.
	const label = (await inspector.getByText("Model", { exact: true }).boundingBox())!;
	await page.mouse.click(label.x + label.width / 2, label.y + label.height / 2);
	await expect(list).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(list).toBeHidden();

	await connects.focus();
	await page.keyboard.press("Enter");
	await expect(list).toBeVisible();
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(list).toBeVisible();
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(list.getByRole("option", { selected: true })).toHaveCount(3);
	await finishAnimations(page);
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(list).toBeHidden();
	await expect(connects).toBeFocused();
	await expect(connects.locator('[aria-hidden="true"]').first()).toHaveText("Draft reply, +2");

	const chips = inspector.getByRole("list", { name: "Output schema" });
	const add = inspector.getByRole("button", { name: "Add Output schema" });
	await add.focus();
	await page.keyboard.press("Enter");
	await expect(chips.getByRole("listitem")).toHaveCount(2);
	await chips.getByRole("button").first().press("Enter");
	await expect(chips.getByRole("listitem")).toHaveCount(1);
	await expect(chips.getByRole("button")).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(add).toBeFocused();

	await page.setViewportSize({ width: 390, height: 844 });
	await connects.click();
	await expect(list).toBeVisible();
	await finishAnimations(page);
	const box = (await list.boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(0);
	expect(box.x + box.width).toBeLessThanOrEqual(390);
	await expectNoHorizontalScroll(page);
});

function nameFieldRow(input: Locator) {
	return input.locator("xpath=ancestor::*[@data-slot='field'][1]");
}

async function finishAnimations(page: Page) {
	await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
}
