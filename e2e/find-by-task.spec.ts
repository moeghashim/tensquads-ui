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
	await page.keyboard.press("ArrowDown");
	await expect(dialog.getByRole("heading", { name: "CurrencyInput" })).toBeVisible();
	await expect(dialog.getByRole("link", { name: "Try it" })).toHaveCount(0);
	await page.keyboard.press("ArrowUp");
	await expect(dialog.getByRole("heading", { name: "RecordTable" })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	await field.fill("edit prices");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/\/components\/CurrencyInput\?/);
	await page.keyboard.press("ControlOrMeta+k");
	await field.fill("edit prices");
	await expect(dialog.getByRole("heading", { name: "RecordTable", exact: true })).toBeVisible();
	await dialog.getByRole("link", { name: "Try it" }).click();
	await expect(page).toHaveURL(/RecordTable\?.*example=edit-price/);
	await expect(page.getByRole("region", { name: "Edit a price", exact: true })).toBeVisible();
});
test("closing header search returns focus to its button", async ({ page }) => {
	await openPreview(page, enLight, "/components");
	await page.getByRole("searchbox", { name: "Filter components" }).focus();
	const button = page.getByRole("button", { name: "Search ⌘K" });
	await button.evaluate((element) =>
		element.addEventListener("mousedown", (event) => event.preventDefault(), { once: true }),
	);
	await button.click();
	await page.getByRole("dialog").getByRole("combobox").press("Escape");
	await expect(button).toBeFocused();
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
	// Only the dialog is audited. Home examples can pause offscreen during the resize.
	await expect(dialog).not.toHaveAttribute("data-starting-style");
	await expect
		.poll(() =>
			dialog.evaluate((element) =>
				element
					.getAnimations({ subtree: true })
					.some(
						(animation) =>
							animation.playState === "running" && animation.effect?.getTiming().iterations !== Infinity,
					),
			),
		)
		.toBe(false);
	expect((await new AxeBuilder({ page }).include('[data-slot="dialog-content"]').analyze()).violations).toEqual([]);
});
test("the component filter and builder both find the price task", async ({ page }) => {
	await openPreview(page, enLight, "/components");
	await page.getByRole("searchbox", { name: "Filter components" }).fill("edit prices");
	await expect(page.locator(".component-card").first()).toContainText("RecordTable");
	const filter = page.getByRole("searchbox", { name: "Filter components" });
	await filter.fill("recorrdtable");
	await expect(page.getByRole("button", { name: "Clear search" })).toHaveCount(1);
	await expect(page.getByRole("heading", { name: "Closest groups" })).toHaveCount(1);
	await page.getByRole("main").getByRole("link", { name: "Data and charts", exact: true }).click();
	await expect(filter).toHaveValue("");
	await expect(page.locator(".component-card").filter({ hasText: "RecordTable" })).toBeVisible();
	await filter.fill("edit prices");
	await expect(page.getByRole("status")).toHaveText("4 results");
	await openPreview(page, enLight, "/nodes");
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search workflow" });
	await expect(dialog.getByRole("option").first()).not.toContainText("Home");
	await dialog.getByRole("combobox").fill("theme");
	await expect(dialog.getByRole("option").first()).toContainText("Toggle theme");
	await expect(dialog.getByRole("button", { name: "Run Toggle theme" })).toBeVisible();
	await dialog.getByRole("combobox").fill("edit prices");
	await expect(dialog.getByRole("option").first()).toContainText("RecordTable");
	await dialog.getByRole("combobox").fill("editt pricess");
	await expect(dialog.getByRole("heading", { name: "Closest groups" })).toBeVisible();
	await dialog.getByRole("button", { name: "Clear search" }).click();
	await expect(dialog.getByRole("combobox")).toHaveValue("");
});

test("the phone drawer recovers a mistyped task and preserves the selected type", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, enLight, "/components");
	const openUI = page.getByRole("radio", { name: "OpenUI", exact: true });
	const url = page.url();
	await openUI.click();
	await page.getByRole("button", { name: "Menu", exact: true }).click();
	const drawer = page.getByRole("dialog", { name: "Components" });
	const filter = drawer.getByRole("searchbox");
	await expect(drawer.getByRole("status")).toHaveText("");
	await filter.fill("recorrdtable");
	await expect(drawer.getByRole("status")).toHaveText("0 results");
	await expect(page).toHaveURL(url);
	await drawer.getByRole("button", { name: "Clear search" }).press("Enter");
	await expect(filter).toBeFocused();
	await expect(filter).toHaveValue("");
	await filter.fill("recorrdtable");
	await drawer.getByRole("button", { name: "Close", exact: true }).click();
	await page.getByRole("main").getByRole("button", { name: "Clear search" }).press("Enter");
	await expect(filter).toBeFocused();
	await expect(filter).toHaveValue("");
	await filter.fill("recorrdtable");
	await drawer.getByRole("link", { name: "Data and charts", exact: true }).click();
	await expect(drawer).toBeHidden();
	await expect(openUI).toBeChecked();
	await expect(page).toHaveURL(/group=data/);
	await expect(page.locator(".component-card").getByText("RecordTable", { exact: true })).toBeVisible();
});

test("a palette suggestion clears the index query in the current group", async ({ page }) => {
	await openPreview(page, enLight, "/components");
	await page
		.locator(".sl-sidebar")
		.getByRole("link", { name: /^Data and charts/ })
		.click();
	await expect(page).toHaveURL(/group=data/);
	const openUI = page.getByRole("radio", { name: "OpenUI", exact: true });
	await openUI.click();
	const filter = page.getByRole("searchbox", { name: "Filter components" });
	await filter.fill("currency headers");
	await expect(page.locator(".component-card").first()).toContainText("RecordTable");
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search" });
	await dialog.getByRole("combobox").fill("currency headers");
	await expect(dialog.getByRole("option").first()).toHaveAccessibleName(/^RecordTable/);
	await dialog.getByRole("combobox").fill("recorrdtable");
	await dialog.getByRole("link", { name: "Data and charts", exact: true }).click();
	await expect(filter).toHaveValue("");
	await expect(openUI).toBeChecked();
	await expect(page).toHaveURL(/group=data/);
});

test("recovery links lead to components of the selected type", async ({ page }) => {
	await openPreview(page, enLight, "/components");
	const reactOnly = page.getByRole("radio", { name: "React only" });
	await reactOnly.click();
	await page.getByRole("searchbox", { name: "Filter components" }).fill("recorrdtable");
	const body = page.getByRole("main").locator(".task-search__empty");
	await expect(body.getByRole("link").first()).toBeVisible();
	await expect(body.getByRole("link", { name: "Data and charts" })).toHaveCount(0);
	const suggestions = await body.getByRole("link").allTextContents();
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search" });
	await dialog.getByRole("combobox").fill("recorrdtable");
	const links = dialog.getByRole("link");
	await expect(links).toHaveText(suggestions);
	await links.first().click();
	await expect(reactOnly).toBeChecked();
	await expect(page.locator(".component-card").first()).toBeVisible();
});

test("builder previews retain the site groups", async ({ page }) => {
	await openPreview(page, enLight, "/nodes");
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search workflow" });
	for (const group of ["Pages", "Components", "Templates"]) {
		await expect(dialog.getByRole("group", { name: group, exact: true })).toBeVisible();
	}
	await dialog.getByRole("combobox").fill("currency headers");
	await expect(dialog.getByRole("region", { name: "Preview" })).toContainText("Components");
});

test("palette recovery closes the open drawer and type-only emptiness keeps its selector", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, enLight, "/components");
	await page.getByRole("button", { name: "Menu", exact: true }).click();
	const drawer = page.getByRole("dialog", { name: "Components" });
	await expect(drawer).toBeVisible();
	await page.keyboard.press("ControlOrMeta+k");
	const dialog = page.getByRole("dialog", { name: "Search", exact: true });
	await dialog.getByRole("combobox").fill("recorrdtable");
	await dialog.getByRole("link", { name: "Data and charts", exact: true }).click();
	await expect(drawer).toBeHidden();
	await expect(dialog).toBeHidden();
	await expect(page).toHaveURL(/group=data/);
	await page.getByRole("radio", { name: "React only" }).click();
	await expect(page.getByRole("main").getByRole("status")).toHaveText("No components match your search.");
	await expect(page.getByRole("button", { name: "Clear search" })).toHaveCount(0);
	await page.getByRole("radio", { name: "OpenUI", exact: true }).click();
	await expect(page.locator(".component-card").first()).toBeVisible();
});

test("Escape returns to the drawer and selecting a task reveals its destination", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, enLight, "/components/Button");
	await page.getByRole("button", { name: "Menu", exact: true }).click();
	const drawer = page.getByRole("dialog", { name: "Components", exact: true });
	const filter = drawer.getByRole("searchbox");
	await filter.fill("edit prices");
	await expect(drawer.getByRole("status")).toHaveText("4 results");
	await page.keyboard.press("ControlOrMeta+k");
	const palette = page.getByRole("dialog", { name: "Search", exact: true });
	await palette.getByRole("combobox").press("Escape");
	await expect(filter).toBeFocused();
	await page.keyboard.press("ControlOrMeta+k");
	await palette.getByRole("combobox").fill("edit prices");
	await palette.getByRole("combobox").press("Enter");
	await expect(page).toHaveURL(/\/components\/RecordTable\?/);
	await expect(palette).toBeHidden();
	await expect(drawer).toBeHidden();
});
