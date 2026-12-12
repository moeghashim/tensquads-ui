import { expect, type Page, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FilterChipsBar } from "../packages/ui/src/react/RecordTable/filters.js";

async function openRecordTable(page: Page, query = "locale=en&dir=ltr&theme=light") {
	await page.goto(`/components/RecordTable?${query}`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

test.describe("RecordTable", () => {
	test("native date Enter commits and moves down after pointer interaction", async ({ page }) => {
		await openRecordTable(page);
		const grid = page.getByTestId("record-table-products-card").getByRole("grid", { name: "Products", exact: true });
		const cell = grid.locator("tbody tr[data-row-id]").first().locator('[data-col="updated"]');
		const nextCell = grid.locator("tbody tr[data-row-id]").nth(1).locator('[data-col="updated"]');
		await cell.click();
		const input = cell.getByLabel(/Updated for/);
		await input.fill("2026-12-08");
		await input.click();
		await expect(input).toBeFocused();
		await input.press("Enter");
		await expect(cell).toContainText("Dec 8, 2026");
		await expect(input).toHaveCount(0);
		await expect(nextCell).toBeFocused();
	});

	test("typing on a native date cell opens its editor", async ({ page }) => {
		await openRecordTable(page);
		const grid = page.getByTestId("record-table-products-card").getByRole("grid", { name: "Products", exact: true });
		const cell = grid.locator("tbody tr[data-row-id]").first().locator('[data-col="updated"]');
		const oldDate = await cell.textContent();
		await cell.focus();
		await page.keyboard.press("2");
		const input = cell.getByLabel(/Updated for/);
		await expect(input).toHaveAttribute("type", "date");
		await expect(input).toBeFocused();
		await input.press("Escape");
		await expect(input).toHaveCount(0);
		await expect(cell).toHaveText(oldDate);
		await expect(cell).toBeFocused();
	});

	test("keyboard navigation, sorting, selection, row menu, and virtualization", async ({ page }) => {
		await openRecordTable(page);
		await expect(page.getByRole("heading", { name: "RecordTable", level: 1, exact: true })).toBeVisible();

		const productsGrid = page.getByRole("grid", { name: "Products", exact: true }).first();
		await expect(productsGrid).toBeVisible();

		// Sorting via column menu (starts desc on Price in preview).
		const priceHeader = productsGrid.getByRole("columnheader", { name: "Price" });
		await expect(priceHeader).toHaveAttribute("aria-sort", "descending");
		await priceHeader.getByRole("button", { name: "Price" }).click();
		await page.getByRole("menuitem", { name: "Sort ascending" }).click();
		await expect(priceHeader).toHaveAttribute("aria-sort", "ascending");
		await priceHeader.getByRole("button", { name: "Price" }).click();
		await page.getByRole("menuitem", { name: "Sort descending" }).click();
		await expect(priceHeader).toHaveAttribute("aria-sort", "descending");

		// Keyboard navigation with one Tab stop.
		const cell00 = productsGrid.locator('[data-cell="0:0"]');
		const cell01 = productsGrid.locator('[data-cell="0:1"]');
		const cell11 = productsGrid.locator('[data-cell="1:1"]');
		await cell00.focus();
		await expect(cell00).toHaveAttribute("data-active", "");

		await page.keyboard.press("ArrowRight");
		await expect(cell01).toHaveAttribute("data-active", "");
		await expect(cell01).toBeFocused();

		await page.keyboard.press("ArrowDown");
		await expect(cell11).toHaveAttribute("data-active", "");
		await expect(cell11).toBeFocused();

		// Selection: Space toggles row, header checkbox enters mixed state, Shift+click extends range.
		const selectAll = productsGrid.getByRole("checkbox", { name: "Select all rows" });
		await page.keyboard.press(" ");
		await expect(selectAll).toHaveAttribute("aria-checked", "mixed");

		const row0Check = productsGrid.locator('tbody tr[data-ri="0"] [role="checkbox"]').first();
		const row2Check = productsGrid.locator('tbody tr[data-ri="2"] [role="checkbox"]').first();
		await row0Check.click();
		await row2Check.click({ modifiers: ["Shift"] });
		await expect(row0Check).toHaveAttribute("aria-checked", "true");
		await expect(row2Check).toHaveAttribute("aria-checked", "true");

		// Row menu via Shift+F10 preserves data-agent-confirm.
		await cell00.focus();
		await page.keyboard.press("Shift+F10");
		const deleteItem = page.getByRole("menuitem", { name: /Delete/ });
		await expect(deleteItem).toBeVisible();
		await expect(deleteItem).toHaveAttribute("data-agent-confirm", /Delete/);
		await page.keyboard.press("Escape");
		await expect(deleteItem).toHaveCount(0);

		// Quiet totals cell: empty column has accessible name, stays quiet until hovered or focused.
		const statusTotalBtn = productsGrid.getByRole("button", { name: "Calculate total for Status" });
		const statusTotalCell = statusTotalBtn.locator("..");
		await expect(statusTotalBtn).toHaveAttribute("data-empty", "");
		await expect(statusTotalBtn).not.toHaveAttribute("data-revealed", "");
		await statusTotalCell.hover();
		await expect(statusTotalBtn).toHaveAttribute("data-revealed", "");
		await cell00.hover();
		await expect(statusTotalBtn).not.toHaveAttribute("data-revealed", "");
		await statusTotalCell.focus();
		await expect(statusTotalBtn).toHaveAttribute("data-revealed", "");
		await cell00.focus();
		await expect(statusTotalBtn).not.toHaveAttribute("data-revealed", "");

		// Virtualization: 1,000 rows render fewer than 60 body rows, scrolling to bottom shows row 1000.
		const bulkGrid = page.getByRole("grid", { name: "Full catalog", exact: true });
		await expect(bulkGrid).toBeVisible();
		const initialRowCount = await bulkGrid.locator("tbody tr[data-row-id]").count();
		expect(initialRowCount).toBeGreaterThan(0);
		expect(initialRowCount).toBeLessThan(60);

		const scrollContainer = bulkGrid.locator("..");
		const fullHeight = await scrollContainer.evaluate((el) => el.scrollHeight);
		expect(await bulkGrid.locator('[tabindex="0"]').count()).toBe(1);
		await scrollContainer.evaluate((el) => {
			el.scrollTop = el.scrollHeight;
		});
		await expect(bulkGrid.locator('tbody tr[data-row-id="row-1000"]')).toBeVisible();
		const scrolledRowCount = await bulkGrid.locator("tbody tr[data-row-id]").count();
		expect(scrolledRowCount).toBeLessThan(60);
		await expect(bulkGrid.locator('[tabindex="0"]')).toHaveCount(1);
		expect(await scrollContainer.evaluate((el) => el.scrollHeight)).toBe(fullHeight);
		await bulkGrid.locator('[data-cell="0:0"]').focus();
		await scrollContainer.evaluate((el) => {
			el.scrollTop = el.scrollHeight;
		});
		await expect(bulkGrid.locator('tbody tr[data-row-id="row-1000"]')).toBeVisible();
		expect(await scrollContainer.evaluate((el) => el.scrollHeight)).toBe(fullHeight);
	});

	test("added product IDs remain unique after deleting an original product", async ({ page }) => {
		await openRecordTable(page);
		const preview = page.getByTestId("record-table-preview");
		const grid = page.getByRole("grid", { name: "Products", exact: true }).first();
		const add = preview.getByRole("button", { name: "+ Add product", exact: true });
		await add.click();
		await expect(grid.locator('[data-row-id="p-new-11"]')).toHaveCount(1);
		await grid.locator('[data-row-id="p-01"] [data-cell]').first().focus();
		await page.keyboard.press("Shift+F10");
		await page.getByRole("menuitem", { name: "Delete product", exact: true }).click();
		await expect(grid.locator('[data-row-id="p-01"]')).toHaveCount(0);
		await add.click();
		await expect(grid.locator('[data-row-id="p-new-11"]')).toHaveCount(1);
		await expect(grid.locator('[data-row-id="p-new-12"]')).toHaveCount(1);
	});

	test("RTL arrow keys follow screen direction in Arabic", async ({ page }) => {
		await openRecordTable(page, "locale=ar&dir=rtl&theme=light");
		await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

		const productsGrid = page.getByRole("grid", { name: "المنتجات", exact: true }).first();
		await expect(productsGrid).toBeVisible();

		const cell00 = productsGrid.locator('[data-cell="0:0"]');
		const cell01 = productsGrid.locator('[data-cell="0:1"]');
		await cell00.focus();
		await expect(cell00).toHaveAttribute("data-active", "");

		// In RTL, column 0 is on the right and column 1 is to its left.
		await page.keyboard.press("ArrowLeft");
		await expect(cell01).toHaveAttribute("data-active", "");
		await expect(cell01).toBeFocused();

		await page.keyboard.press("ArrowRight");
		await expect(cell00).toHaveAttribute("data-active", "");
		await expect(cell00).toBeFocused();

		// Arabic 1,000-row example uses Arabic-Indic digits.
		const bulkGrid = page.getByRole("grid", { name: "الكتالوج الكامل", exact: true });
		await expect(bulkGrid.locator('[data-cell="0:0"]')).toContainText("عود رقم ١");
	});

	test("inline editing by keyboard and pointer, Escape, tag picker, save marks, and selection bar", async ({
		page,
	}) => {
		await openRecordTable(page);
		const productsCard = page.getByTestId("record-table-products-card");
		const grid = productsCard.getByRole("grid", { name: "Products", exact: true });
		await expect(grid).toBeVisible();

		// Click price cell to edit: shows raw number, rejects invalid input, commits valid number with Enter and moves down.
		const priceCell0 = grid.locator('[data-row-id="p-01"] [data-col="price"]');
		await priceCell0.click();
		const priceInput = grid.getByRole("textbox", { name: /Price for Royal Cambodian Oud/ });
		await expect(priceInput).toBeVisible();
		await expect(priceInput).toHaveValue("890");

		// Invalid number shows Field invalid state and does not commit.
		await priceInput.fill("abc");
		await page.keyboard.press("Enter");
		await expect(priceInput).toHaveAttribute("aria-invalid", "true");
		await expect(grid.getByText("Enter a valid number")).toBeVisible();

		// Escape cancels and keeps old value.
		await page.keyboard.press("Escape");
		await expect(priceCell0).toContainText("890.00");

		// Edit by keyboard (Enter), commit new value with Enter, verify saved mark.
		await priceCell0.focus();
		await page.keyboard.press("Enter");
		const priceInput2 = grid.getByRole("textbox", { name: /Price for Royal Cambodian Oud/ });
		await priceInput2.fill("910");
		await page.keyboard.press("Enter");
		await expect(priceCell0).toContainText("910.00");
		await expect(priceCell0.locator('[data-save-status="saved"]')).toHaveAttribute("data-ts-play", "");

		// Tag picker: click Status cell, verify current option is selected, filter and pick Draft.
		const statusCell0 = grid.locator('[data-row-id="p-01"] [data-col="status"]');
		await statusCell0.click();
		const statusCombo = grid.getByRole("combobox", { name: "Status" });
		await expect(statusCombo).toBeVisible();
		await expect(page.getByRole("option", { name: "Live" })).toHaveAttribute("aria-selected", "true");
		await statusCombo.fill("Draft");
		await page.getByRole("option", { name: "Draft" }).click();
		await expect(statusCell0).toContainText("Draft");
		await expect(statusCell0.locator('[data-save-status="saved"]')).toHaveAttribute("data-ts-play", "");

		// Selection bar: select 2 rows, verify count, Delete data-agent-confirm, and Clear.
		const row0Check = grid.locator('tr[data-row-id="p-01"] [role="checkbox"]').first();
		const row1Check = grid.locator('tr[data-row-id="p-02"] [role="checkbox"]').first();
		await row0Check.click();
		await row1Check.click();

		const bar = productsCard.locator('[data-slot="record-table-selection-bar"]');
		await expect(bar).toBeVisible();
		await expect(bar).toContainText("2 selected");
		const deleteBtn = bar.getByRole("button", { name: "Delete" });
		await expect(deleteBtn).toHaveAttribute("data-agent-confirm", "Delete 2 products");

		await bar.getByRole("button", { name: "Clear" }).click();
		await expect(bar).toHaveCount(0);
	});

	test("Tab after editing reveals a destination column that starts outside a narrow viewport", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openRecordTable(page);
		const grid = page.getByTestId("record-table-products-card").getByRole("grid", { name: "Products", exact: true });
		await expect(grid).toBeVisible();

		const row = grid.locator('tbody tr[data-row-id="p-01"]');
		const priceCell = row.locator('[data-col="price"]');
		const stockCell = row.locator('[data-col="stock"]');
		await expect(stockCell).not.toBeInViewport({ ratio: 1 });

		await priceCell.click();
		const priceInput = grid.getByRole("textbox", { name: /Price for Royal Cambodian Oud/ });
		await expect(priceInput).toBeFocused();
		await priceInput.press("Tab");

		await expect(stockCell).toBeFocused();
		await expect(stockCell).toBeInViewport({ ratio: 1 });
	});

	test("column menu, typed filters, Clear, empty slot, hiding, and keyboard column reorder", async ({ page }) => {
		await openRecordTable(page);
		const card = page.getByTestId("record-table-products-card");
		const grid = card.getByRole("grid", { name: "Products", exact: true });
		await expect(grid).toBeVisible();

		// 1. Column menu: first column cannot be hidden; Stock Totals submenu updates totals row.
		await grid.getByRole("columnheader", { name: "Product" }).getByRole("button", { name: "Product" }).click();
		await expect(
			page.getByRole("menu", { name: "Product" }).getByRole("menuitem", { name: "Hide column" }),
		).toHaveAttribute("aria-disabled", "true");
		await page.keyboard.press("Escape");

		await grid.getByRole("columnheader", { name: "Stock" }).getByRole("button", { name: "Stock" }).click();
		await page.getByRole("menu", { name: "Stock" }).getByRole("menuitem", { name: "Totals" }).hover();
		const maxOption = page.getByRole("menuitemradio", { name: "Max" });
		await expect(maxOption).toBeVisible();
		await maxOption.click();
		await expect(grid.locator("tfoot")).toContainText("Max 64");

		// 2. Filters: add text filter from Filter button in Card head.
		const filterBtn = card.getByRole("button", { name: /^Filter/ });
		await filterBtn.click();
		await page.getByLabel("Value for Product").fill("Oud");
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(filterBtn.locator('[data-slot="record-table-filter-count"]')).toHaveText("1");
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(1);

		// Clear removes all filters and restores all 10 rows.
		await card.getByRole("button", { name: "Clear" }).click();
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(10);
		await expect(filterBtn.locator('[data-slot="record-table-filter-count"]')).toHaveCount(0);

		// Tag filter via Status column menu.
		await grid.getByRole("columnheader", { name: "Status" }).getByRole("button", { name: "Status" }).click();
		await page.getByRole("menu", { name: "Status" }).getByRole("menuitem", { name: "Filter" }).click();
		await page.getByRole("combobox", { name: "Value for Status" }).click();
		await page.getByRole("option", { name: "Live" }).click();
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(card.locator('[data-slot="record-table-filter-chip"]')).toHaveCount(1);

		// Number filter via Stock column menu (less than 10).
		await grid.getByRole("columnheader", { name: "Stock" }).getByRole("button", { name: "Stock" }).click();
		await page.getByRole("menu", { name: "Stock" }).getByRole("menuitem", { name: "Filter" }).click();
		await page.getByRole("combobox", { name: "Operator for Stock" }).click();
		await page.getByRole("option", { name: "less than" }).click();
		await page.getByLabel("Value for Stock").fill("10");
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(filterBtn.locator('[data-slot="record-table-filter-count"]')).toHaveText("2");
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(2);

		// Clear and test boolean filter (Featured is true) + date filter (Updated after 2026-12-05).
		await card.getByRole("button", { name: "Clear" }).click();
		await grid.getByRole("columnheader", { name: "Featured" }).getByRole("button", { name: "Featured" }).click();
		await page.getByRole("menu", { name: "Featured" }).getByRole("menuitem", { name: "Filter" }).click();
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(6);

		await grid.getByRole("columnheader", { name: "Updated" }).getByRole("button", { name: "Updated" }).click();
		await page.getByRole("menu", { name: "Updated" }).getByRole("menuitem", { name: "Filter" }).click();
		await page.getByRole("combobox", { name: "Operator for Updated" }).click();
		await page.getByRole("option", { name: "after" }).click();
		await page.getByLabel("Value for Updated").fill("2026-12-05");
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(1);

		// 3. Empty slot: impossible currency filter shows EmptyState while header and filter bar stay.
		await grid.getByRole("columnheader", { name: "Price" }).getByRole("button", { name: "Price" }).click();
		await page.getByRole("menu", { name: "Price" }).getByRole("menuitem", { name: "Filter" }).click();
		await page.getByRole("combobox", { name: "Operator for Price" }).click();
		await page.getByRole("option", { name: "greater than" }).click();
		await page.getByLabel("Value for Price").fill("9999");
		await page.getByRole("button", { name: "Apply filter" }).click();
		await expect(card.getByText("No products match these filters")).toBeVisible();
		await expect(grid.getByRole("columnheader", { name: "Product" })).toBeVisible();
		await expect(card.locator('[data-slot="record-table-filter-bar"]')).toBeVisible();
		await card.getByRole("button", { name: "Clear filters" }).click();
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(10);

		// 4. Columns panel: hide Category via Switch, reorder Status with Alt+ArrowUp/Down.
		const columnsBtn = card.getByRole("button", { name: "Columns" });
		await columnsBtn.click();
		const panel = page.getByRole("dialog", { name: "Columns" });
		await expect(panel).toBeVisible();
		await expect(panel.getByRole("switch", { name: "Product" })).toBeDisabled();

		await panel.getByRole("switch", { name: "Category" }).click();
		await expect(grid.getByRole("columnheader", { name: "Category" })).toHaveCount(0);
		await panel.getByRole("switch", { name: "Category" }).click();
		await expect(grid.getByRole("columnheader", { name: "Category" })).toBeVisible();

		const statusHandle = panel.getByRole("button", { name: "Reorder column Status" });
		await statusHandle.focus();
		await page.keyboard.press("Alt+ArrowUp");
		const headersAfterUp = await grid
			.locator("thead th[data-th]")
			.evaluateAll((els) => els.map((e) => e.getAttribute("data-th")));
		expect(headersAfterUp.slice(0, 4)).toEqual(["product", "price", "status", "stock"]);
		await expect(page.locator('[data-ui-sdk-announcer="assertive"]')).toHaveText(
			/Status moved to position 4 of \d+\./,
		);

		await page.keyboard.press("Alt+ArrowDown");
		const headersAfterDown = await grid
			.locator("thead th[data-th]")
			.evaluateAll((els) => els.map((e) => e.getAttribute("data-th")));
		expect(headersAfterDown.slice(0, 4)).toEqual(["product", "price", "stock", "status"]);
		await page.keyboard.press("Escape");
	});

	test("RTL pointer drag on a movable column header mirrors toward the inline end", async ({ page }) => {
		await openRecordTable(page, "locale=ar&dir=rtl&theme=light");
		await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

		const card = page.getByTestId("record-table-products-card");
		const grid = card.getByRole("grid", { name: "المنتجات", exact: true });
		await expect(grid).toBeVisible();

		const initialHeaders = await grid
			.locator("thead th[data-th]")
			.evaluateAll((els) => els.map((e) => e.getAttribute("data-th")));
		expect(initialHeaders.slice(0, 4)).toEqual(["product", "price", "stock", "status"]);

		const priceBtn = grid.locator('thead th[data-th="price"] button');
		const statusTh = grid.locator('thead th[data-th="status"]');
		await priceBtn.scrollIntoViewIfNeeded();
		await expect(priceBtn).toBeInViewport();
		const priceBox = await priceBtn.boundingBox();
		const statusBox = await statusTh.boundingBox();
		expect(priceBox).not.toBeNull();
		expect(statusBox).not.toBeNull();
		// In RTL, inline end is to the left: Status sits to the left of Price.
		expect(statusBox!.x).toBeLessThan(priceBox!.x);

		const startX = priceBox!.x + priceBox!.width / 2;
		const startY = priceBox!.y + priceBox!.height / 2;
		const targetX = statusBox!.x + statusBox!.width * 0.25;

		await page.mouse.move(startX, startY);
		await page.mouse.down();
		await page.mouse.move(targetX, startY, { steps: 12 });
		await page.mouse.up();

		const reorderedHeaders = await grid
			.locator("thead th[data-th]")
			.evaluateAll((els) => els.map((e) => e.getAttribute("data-th")));
		expect(reorderedHeaders.slice(0, 4)).toEqual(["product", "stock", "status", "price"]);
	});

	test("long filter chip labels stay clear of removal in both directions", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		const header = "Recommended retail price including value added tax";
		for (const dir of ["ltr", "rtl"]) {
			for (const operator of ["notContains", "notEmpty"] as const) {
				await page.setContent(
					`<html dir="${dir}"><body>${renderToStaticMarkup(
						createElement(FilterChipsBar, {
							columns: [{ id: "product", header, type: "text", accessor: () => "" }],
							filters: [
								{
									id: "long",
									columnId: "product",
									operator,
									value: "royal-cambodian-oud-reserve-limited-edition-collection-2026-sa",
								},
							],
							locale: "en",
							onEdit: () => {},
							onAdd: () => {},
							onRemove: () => {},
							onClear: () => {},
						}),
					)}</body></html>`,
				);
				await page.addStyleTag({ path: "packages/ui/src/tokens/tokens.css" });
				await page.addStyleTag({ path: "packages/ui/src/styles/record-table.css" });
				const bar = page.getByRole("region", { name: "Active filters" });
				expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
				const chip = bar.locator('[data-slot="record-table-filter-chip"]');
				const edit = chip.getByRole("button").first();
				const editBox = (await edit.boundingBox())!;
				for (const label of await edit.locator(":scope > *").all()) {
					const box = (await label.boundingBox())!;
					expect(box.x).toBeGreaterThanOrEqual(editBox.x - 1);
					expect(box.x + box.width).toBeLessThanOrEqual(editBox.x + editBox.width + 1);
				}
				const remove = chip.getByRole("button", { name: `Remove filter ${header}` });
				await expect(remove).toBeInViewport({ ratio: 1 });
				const removeBox = (await remove.boundingBox())!;
				expect(
					dir === "ltr" ? removeBox.x - (editBox.x + editBox.width) : editBox.x - (removeBox.x + removeBox.width),
				).toBeGreaterThanOrEqual(0);
			}
		}
	});

	test("long filter chip stays inside the filter bar at mobile width with remove button visible", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openRecordTable(page);
		const card = page.getByTestId("record-table-products-card");
		await expect(card.getByRole("grid", { name: "Products", exact: true })).toBeVisible();

		const longValue = "royal-cambodian-oud-reserve-limited-edition-collection-2026-sa";
		await card.getByRole("button", { name: /^Filter/ }).click();
		await page.getByLabel("Value for Product").fill(longValue);
		await page.getByRole("button", { name: "Apply filter" }).click();

		const filterBar = card.locator('[data-slot="record-table-filter-bar"]');
		const chips = card.locator('[data-slot="record-table-filter-chip"]');
		await expect(chips).toHaveCount(1);
		await expect(filterBar).toBeVisible();

		const overflow = await filterBar.evaluate((el) => el.scrollWidth - el.clientWidth);
		expect(overflow).toBeLessThanOrEqual(0);

		const removeBtn = chips.first().getByRole("button", { name: "Remove filter Product" });
		await expect(removeBtn).toBeInViewport({ ratio: 1 });
		await removeBtn.click();
		await expect(chips).toHaveCount(0);
	});

	test("shows no active-cell ring at rest, activates after a click, and switches density in Columns menu", async ({
		page,
	}) => {
		await openRecordTable(page);
		const card = page.getByTestId("record-table-products-card");
		const grid = card.getByRole("grid", { name: "Products", exact: true });
		await expect(grid).toBeVisible();

		// Calm defaults: comfortable density, currency in header, no active-cell ring at rest.
		await expect(grid).toHaveAttribute("data-density", "comfortable");
		await expect(grid.getByRole("columnheader", { name: /Price · SAR/ })).toBeVisible();
		await expect(grid.locator("[data-active]")).toHaveCount(0);

		// Ring activates after clicking a cell.
		const productCell = grid.locator('[data-cell="0:0"]');
		await productCell.click();
		await expect(productCell).toHaveAttribute("data-active", "");

		// Columns menu switches density and reflects on/off column switches accurately.
		await card.getByRole("button", { name: "Columns" }).click();
		const panel = page.getByRole("dialog", { name: "Columns" });
		await expect(panel).toBeVisible();
		await expect(panel.getByRole("switch", { name: "SKU" })).toHaveAttribute("aria-checked", "false");
		await expect(panel.getByRole("switch", { name: "Price" })).toHaveAttribute("aria-checked", "true");

		const densityGroup = panel.getByRole("radiogroup", { name: "Row density" });
		await expect(densityGroup).toBeVisible();
		const comfortableRadio = densityGroup.getByRole("radio", { name: "Comfortable" });
		const compactRadio = densityGroup.getByRole("radio", { name: "Compact" });
		await expect(comfortableRadio).toHaveAttribute("aria-checked", "true");
		await expect(comfortableRadio).toHaveAttribute("tabindex", "0");
		await expect(compactRadio).toHaveAttribute("aria-checked", "false");
		await expect(compactRadio).toHaveAttribute("tabindex", "-1");

		// Keyboard arrow navigation switches density and updates the table state.
		await comfortableRadio.focus();
		await page.keyboard.press("ArrowRight");
		await expect(compactRadio).toBeFocused();
		await expect(compactRadio).toHaveAttribute("aria-checked", "true");
		await expect(comfortableRadio).toHaveAttribute("aria-checked", "false");
		await expect(grid).toHaveAttribute("data-density", "compact");

		await comfortableRadio.click();
		await expect(comfortableRadio).toHaveAttribute("aria-checked", "true");
		await expect(compactRadio).toHaveAttribute("aria-checked", "false");
		await expect(grid).toHaveAttribute("data-density", "comfortable");
		await page.keyboard.press("Escape");
	});

	test("caps pinned columns to the 224px Calm narrow budget at 390px while keeping desktop widths, titles and scroll edge", async ({
		page,
	}) => {
		// Desktop keeps the full configured width (244px) on /components/RecordTable.
		await page.setViewportSize({ width: 1440, height: 900 });
		await openRecordTable(page);
		const card = page.getByTestId("record-table-products-card");
		const grid = card.getByRole("grid", { name: "Products", exact: true });
		await expect(grid).toBeVisible();
		const desktopFirstWidth = (await grid.locator("th.ts-rt-pin-first").boundingBox())?.width ?? 0;
		expect(Math.round(desktopFirstWidth)).toBe(244);

		// At 390px, checkbox (40px) + pinned first column (<= 184px) stay within 224px (+2px border tolerance).
		await page.setViewportSize({ width: 390, height: 844 });
		const narrowCheck = (await grid.locator("th.ts-rt-pin-check").boundingBox())?.width ?? 0;
		const narrowFirst = (await grid.locator("th.ts-rt-pin-first").boundingBox())?.width ?? 0;
		expect(Math.round(narrowCheck)).toBe(40);
		expect(Math.round(narrowFirst)).toBeLessThanOrEqual(184);
		expect(Math.round(narrowCheck + narrowFirst)).toBeLessThanOrEqual(226);

		// Long product names keep full text reachable via title.
		const firstName = grid.locator('tbody tr[data-row-id="p-01"] [data-col="product"] .ts-rt-trunc');
		await expect(firstName).toHaveAttribute("title", "Royal Cambodian Oud 100ml");

		// Scrolling the body inline reveals the pinned edge line.
		const scroll = grid.locator("..");
		await scroll.evaluate((el) => {
			el.scrollLeft = 80;
		});
		await expect(grid).toHaveAttribute("data-scrolled-inline", "");

		// Products template at 390px also stays within the 224px pinned budget.
		await page.goto("/templates/products?locale=en&dir=ltr&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		const templateGrid = page.getByRole("grid", { name: "Products", exact: true });
		const tplCheck = (await templateGrid.locator("th.ts-rt-pin-check").boundingBox())?.width ?? 0;
		const tplFirst = (await templateGrid.locator("th.ts-rt-pin-first").boundingBox())?.width ?? 0;
		expect(Math.round(tplCheck)).toBe(40);
		expect(Math.round(tplCheck + tplFirst)).toBeLessThanOrEqual(226);
	});

	test("RTL pinned columns at 390px stay within the 224px narrow budget and show the scroll edge", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openRecordTable(page, "locale=ar&dir=rtl&theme=light");
		const grid = page.getByTestId("record-table-products-card").getByRole("grid", { name: "المنتجات", exact: true });
		await expect(grid).toBeVisible();
		const checkWidth = (await grid.locator("th.ts-rt-pin-check").boundingBox())?.width ?? 0;
		const firstWidth = (await grid.locator("th.ts-rt-pin-first").boundingBox())?.width ?? 0;
		expect(Math.round(checkWidth)).toBe(40);
		expect(Math.round(firstWidth)).toBeLessThanOrEqual(184);
		expect(Math.round(checkWidth + firstWidth)).toBeLessThanOrEqual(226);

		const scroll = grid.locator("..");
		await scroll.evaluate((el) => {
			el.scrollLeft = -80;
		});
		await expect(grid).toHaveAttribute("data-scrolled-inline", "");
	});
});
