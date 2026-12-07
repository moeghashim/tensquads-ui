import { expect, test } from "@playwright/test";

test.describe("Products template", () => {
	test("edits a price, adds a filter, uses the selection bar, and runs the scripted agent fill", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/templates/products?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

		const grid = page.getByRole("grid", { name: "Products" });
		await expect(grid).toBeVisible();

		// Agent column header shows full name, coverage, and Run
		const agentHeader = grid.getByRole("columnheader", { name: /Arabic description/ });
		await expect(agentHeader).toBeVisible();
		await expect(agentHeader.locator(".ts-rt-th__agent-name")).toHaveAttribute("title", "Arabic description");
		await expect(agentHeader.locator('[data-slot="record-table-agent-coverage"]')).toHaveText("28 of 40");
		const runBtn = agentHeader.getByRole("button", { name: "Run Arabic description" });
		await expect(runBtn).toBeVisible();

		// 1. Edit a price inline
		const firstRow = grid.locator('tbody tr[data-row-id="p-01"]');
		const priceCell = firstRow.locator('td[data-col="price"]');
		await priceCell.click();
		const priceInput = priceCell.getByRole("textbox");
		await expect(priceInput).toBeVisible();
		await priceInput.fill("950");
		await priceInput.press("Enter");
		await expect(priceCell).toContainText("SAR 950.00");

		// 2. Add a filter and verify filtered rows, then clear
		await page.getByRole("button", { name: "Filter" }).click();
		const filterForm = page.locator('[data-slot="record-table-filter-editor"]');
		await expect(filterForm).toBeVisible();
		await filterForm.getByRole("textbox").fill("Taif");
		await filterForm.getByRole("button", { name: "Apply filter" }).click();
		await expect(page.locator('[data-slot="record-table-filter-chip"]')).toHaveCount(1);
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(1);
		await page.getByRole("button", { name: "Clear", exact: true }).click();
		await expect(page.locator('[data-slot="record-table-filter-chip"]')).toHaveCount(0);

		// 3. Selection bar
		const check1 = grid.locator('tbody tr[data-row-id="p-01"] [role="checkbox"]').first();
		const check2 = grid.locator('tbody tr[data-row-id="p-02"] [role="checkbox"]').first();
		await check1.click();
		await check2.click();
		const bar = page.locator('[data-slot="record-table-selection-bar"]');
		await expect(bar).toBeVisible();
		await expect(bar).toContainText("2 selected");
		await expect(bar.getByRole("button", { name: "Ask Alexandria to write descriptions" })).toBeVisible();
		await expect(bar.getByRole("button", { name: "Delete" })).toHaveAttribute(
			"data-agent-confirm",
			"Delete 2 selected products from the catalog",
		);
		await bar.getByRole("button", { name: "Clear" }).click();
		await expect(bar).toHaveCount(0);

		// 4. Scripted agent run: start, see a running cell and a done cell, then Pause
		await runBtn.click();
		const pauseBtn = agentHeader.getByRole("button", { name: "Pause Arabic description" });
		await expect(pauseBtn).toBeVisible();
		await expect(grid.locator('[data-agent-state="running"]').first()).toBeVisible();
		await expect(grid.locator('[data-agent-state="running"]').first()).toContainText("Running");

		// Wait for the first queued row (p-04) to finish into done
		const p04AgentCell = grid.locator('tbody tr[data-row-id="p-04"] td[data-col="arabicDesc"]');
		await expect(p04AgentCell.locator('[data-agent-state="done"]')).toBeVisible();

		// Pause stops the run and reverts any running cell back to queued
		await pauseBtn.click();
		await expect(agentHeader.getByRole("button", { name: "Run Arabic description" })).toBeVisible();
		await expect(grid.locator('[data-agent-state="running"]')).toHaveCount(0);
	});
});
