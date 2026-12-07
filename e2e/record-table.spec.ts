import { expect, test } from "@playwright/test";

test.describe("RecordTable", () => {
	test("keyboard navigation, sorting, selection, row menu, and virtualization", async ({ page }) => {
		await page.goto("/components/RecordTable?locale=en&dir=ltr&theme=light");
		await expect(page.getByRole("heading", { name: "RecordTable", level: 1, exact: true })).toBeVisible();

		const productsGrid = page.getByRole("grid", { name: "Products", exact: true }).first();
		await expect(productsGrid).toBeVisible();

		// Sorting cycles ascending -> descending -> none (starts desc on Price in preview).
		const priceHeader = productsGrid.getByRole("columnheader", { name: "Price" });
		await expect(priceHeader).toHaveAttribute("aria-sort", "descending");
		await priceHeader.getByRole("button", { name: "Price" }).click();
		await expect(priceHeader).toHaveAttribute("aria-sort", "none");
		await priceHeader.getByRole("button", { name: "Price" }).click();
		await expect(priceHeader).toHaveAttribute("aria-sort", "ascending");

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
		await page.goto("/components/RecordTable?locale=en&dir=ltr&theme=light");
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
		await page.goto("/components/RecordTable?locale=ar&dir=rtl&theme=light");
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
});
