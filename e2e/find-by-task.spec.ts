import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const enLight = { locale: "en", theme: "light", direction: "ltr" } as const;
test("task search follows the highlighted result and restores focus", async ({ page }) => {
	await openPreview(page, enLight);
	const trigger = page.getByRole("button", { name: "العربية" });
	await trigger.focus();
	await page.keyboard.press("ControlOrMeta+k");
	const dialog = page.getByRole("dialog", { name: "Search" });
	const field = dialog.getByRole("combobox");
	await field.fill("edit prices");
	await expect(dialog.getByRole("option").first()).toContainText("RecordTable");
	await expect(dialog.getByRole("status")).toHaveText(`${await dialog.getByRole("option").count()} results`);
	await expect(field).toBeFocused();
	await expect(dialog.getByRole("heading", { name: "RecordTable" })).toBeVisible();
	await expect(dialog.getByRole("link", { name: "Try it" })).toHaveAttribute("href", /example=edit-price/);
	await page.keyboard.press("ArrowDown");
	await expect(dialog.getByRole("heading", { name: "CurrencyInput" })).toBeVisible();
	await page.keyboard.press("ArrowUp");
	await expect(dialog.getByRole("heading", { name: "RecordTable" })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	await field.fill("edit prices");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/\/components\/CurrencyInput\?/);
});
test("an unknown task offers groups and a fresh search", async ({ page }) => {
	await openPreview(page, enLight);
	await page.keyboard.press("ControlOrMeta+k");
	const dialog = page.getByRole("dialog");
	const field = dialog.getByRole("combobox");
	await field.fill("editt pricess");
	await expect(dialog.getByRole("heading", { name: "Closest groups" })).toBeVisible();
	await expect(dialog.getByRole("link")).toHaveCount(3);
	await dialog.getByRole("button", { name: "Clear search" }).click();
	await expect(field).toBeFocused();
	await expect(field).toHaveValue("");
	await field.fill("edit prices");
	await expect(dialog.getByRole("heading", { name: "RecordTable" })).toBeVisible();
	await expectNoHorizontalScroll(page);
	expect((await new AxeBuilder({ page }).include('[data-slot="dialog-content"]').analyze()).violations).toEqual([]);
	await dialog.getByRole("link", { name: "Try it" }).click();
	await expect(page).toHaveURL(/RecordTable\?.*example=edit-price/);
});
for (const [area, label, route, item] of [
	["components", "Edit prices", "RecordTable", "RecordTable"],
	["templates", "Research a market", "onboarding", "Onboarding demo"],
]) {
	test(`returning from a ${area} task restores its group and link`, async ({ page }) => {
		await openPreview(page, enLight, `/${area}`);
		const sidebar = page.locator(".sl-sidebar");
		await sidebar.getByRole("navigation", { name: "Jump to a task" }).getByRole("link", { name: label }).click();
		await expect(page).toHaveURL(new RegExp(`/${route}\\?.*(example|stage)=`));
		await page.goBack();
		await expect(page).toHaveURL(/group=/);
		await expect(sidebar.getByRole("link", { name: item, exact: true })).toHaveAttribute("aria-current", "page");
	});
}
test("the component filter and builder both find the price task", async ({ page }) => {
	await openPreview(page, enLight, "/components");
	await page.getByRole("searchbox", { name: "Filter components" }).fill("edit prices");
	await expect(page.locator(".component-card").first()).toContainText("RecordTable");
	await openPreview(page, enLight, "/nodes");
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search workflow" });
	await expect(dialog.getByRole("option").first()).not.toContainText("Home");
	await dialog.getByRole("combobox").fill("edit prices");
	await expect(dialog.getByRole("option").first()).toContainText("RecordTable");
});
