import { expect, test } from "@playwright/test";
import { expectAccessible } from "./helpers/preview";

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
		await expect(agentHeader.locator('[data-slot="record-table-agent-coverage"]')).toHaveText("28/40");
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
		await expect(priceCell).toContainText("950.00");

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
		await expect(bar.getByRole("button", { name: "Set status" })).toHaveAttribute(
			"data-agent-confirm",
			"Set status of 2 selected products to Live",
		);
		await expect(bar.getByRole("button", { name: "Change price" })).toHaveAttribute(
			"data-agent-confirm",
			"Add SAR 10 to the price of 2 selected products",
		);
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

	for (const action of ["Run", "Pause"] as const) {
		test(`finishes a cell save when ${action} cancels agent work`, async ({ page }) => {
			await page.goto("/templates/products?locale=en&theme=light&frame=true");
			await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
			await page.clock.install();
			await page.clock.pauseAt(new Date(Date.now() + 1000));
			const grid = page.getByRole("grid", { name: "Products" });
			if (action === "Pause") await grid.getByRole("button", { name: "Run Arabic description" }).click();
			const priceCell = grid.locator('[data-row-id="p-01"] td[data-col="price"]');
			await priceCell.click();
			await priceCell.getByRole("textbox").fill("950");
			await priceCell.getByRole("textbox").press("Enter");
			await grid.getByRole("button", { name: `${action} Arabic description` }).click();
			await page.clock.runFor(200);
			await expect(priceCell).toContainText("950.00");
			await expect(priceCell.getByRole("status", { name: "Saved", exact: true })).toBeAttached();
		});
	}

	for (const reducedMotion of [false, true]) {
		test(`requeues canceled rows when replacing a run with reduced motion ${reducedMotion}`, async ({ page }) => {
			await page.goto("/templates/products?locale=en&theme=light&frame=true");
			await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
			await page.clock.install();
			await page.clock.pauseAt(new Date(Date.now() + 1000));
			const grid = page.getByRole("grid", { name: "Products" });
			await grid.getByRole("checkbox", { name: "Select Royal Cambodian Oud 100ml", exact: true }).click();
			await grid.getByRole("button", { name: "Run Arabic description" }).click();
			await expect(grid.locator('[data-row-id="p-04"] [data-agent-state="running"]')).toBeAttached();
			if (reducedMotion) await page.emulateMedia({ reducedMotion: "reduce" });
			await page.getByRole("button", { name: "Ask Alexandria to write descriptions" }).click();
			await expect(grid.locator('[data-row-id="p-04"] [data-agent-state="queued"]')).toBeAttached();
			await page.clock.runFor(420);
			await expect(grid.locator('[data-row-id="p-01"] [data-agent-state="done"]')).toBeAttached();
			await expect(grid.locator('[data-agent-state="running"]')).toHaveCount(0);
			await expect(grid.getByRole("button", { name: "Run Arabic description" })).toBeVisible();
		});
	}

	test("keeps every selection action inside the bar on a phone", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/templates/products?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await page.getByRole("checkbox", { name: "Select Royal Cambodian Oud 100ml", exact: true }).click();
		const bar = page.locator('[data-slot="record-table-selection-bar"]');
		await expect(bar.getByRole("button", { name: "Delete" })).toBeVisible();
		// No button leaves the bar or spills its own text.
		const spilled = await bar.evaluate((element) => {
			const edge = element.getBoundingClientRect();
			return Array.from(element.querySelectorAll("button"))
				.filter((button) => {
					const box = button.getBoundingClientRect();
					return box.left < edge.left || box.right > edge.right || button.scrollWidth > button.clientWidth;
				})
				.map((button) => button.textContent);
		});
		expect(spilled).toEqual([]);
		await expectAccessible(page);
	});

	test("keeps retries owned through bulk completion and replacement", async ({ page }) => {
		await page.goto("/templates/products?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await page.clock.install();
		await page.clock.pauseAt(new Date(Date.now() + 1000));
		const grid = page.getByRole("grid", { name: "Products" });
		const bar = page.locator('[data-slot="record-table-selection-bar"]');
		const p07 = grid.locator('[data-row-id="p-07"]');
		const search = page.getByRole("searchbox", { name: "Search products" });
		await search.fill("COF-0402");
		await p07.getByRole("checkbox", { name: "Select Khawlani Arabica Whole Bean", exact: true }).click();
		await bar.getByRole("button", { name: "Ask Alexandria to write descriptions" }).click();
		await page.clock.runFor(420);
		await expect(p07.locator('[data-agent-state="failed"]')).toBeAttached();
		await bar.getByRole("button", { name: "Clear", exact: true }).click();
		await search.fill("");
		await grid.getByRole("checkbox", { name: "Select Royal Cambodian Oud 100ml", exact: true }).click();
		await bar.getByRole("button", { name: "Ask Alexandria to write descriptions" }).click();
		await page.clock.runFor(100);
		await search.fill("COF-0402");
		await p07.getByRole("button", { name: /Retry/ }).click();
		await page.clock.runFor(320);
		await expect(grid.getByRole("button", { name: "Pause Arabic description" })).toBeVisible();
		await expect(p07.locator('[data-agent-state="running"]')).toBeAttached();
		await search.fill("");
		await bar.getByRole("button", { name: "Ask Alexandria to write descriptions" }).click();
		await search.fill("COF-0402");
		await expect(p07.locator('[data-agent-state="queued"]')).toBeAttached();
		await page.clock.runFor(420);
		await expect(grid.getByRole("button", { name: "Run Arabic description" })).toBeVisible();
	});

	test("duplicates a running row as queued work", async ({ page }) => {
		await page.goto("/templates/products?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await page.clock.install();
		await page.clock.pauseAt(new Date(Date.now() + 1000));
		const grid = page.getByRole("grid", { name: "Products" });
		await grid.getByRole("button", { name: "Run Arabic description" }).click();
		await grid.locator('[data-row-id="p-04"] td[data-col="product"]').click({ button: "right" });
		await page.getByRole("menuitem", { name: "Duplicate", exact: true }).click();
		await page.getByRole("searchbox", { name: /Search products/ }).fill("ABY-0214");
		await expect(grid.locator('[data-row-id="p-41"] [data-agent-state="queued"]')).toBeAttached();
	});

	test("uses the Calm defaults, filters by view picker, and adds a product from the PageHeader", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/templates/products?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

		const grid = page.getByRole("grid", { name: "Products" });
		await expect(grid).toBeVisible();

		// Calm defaults: comfortable density, currency in header, SKU hidden, totals off, no active cell at rest.
		await expect(grid).toHaveAttribute("data-density", "comfortable");
		await expect(grid.getByRole("columnheader", { name: /Price · SAR/ })).toBeVisible();
		await expect(grid.getByRole("columnheader", { name: "SKU" })).toHaveCount(0);
		await expect(grid.locator("tfoot")).toHaveCount(0);
		await expect(grid.locator("[data-active]")).toHaveCount(0);
		const firstRow = grid.locator('tbody tr[data-row-id="p-01"]');
		await expect(firstRow.locator('td[data-col="status"] [data-slot="badge"]')).toHaveCount(1);
		await expect(firstRow.locator('td[data-col="category"] [data-slot="badge"]')).toHaveCount(0);

		// View picker switches between All, Draft, Out of stock, and Live.
		const viewTrigger = page.locator("button[data-view]");
		await expect(viewTrigger).toHaveAttribute("data-view", "all");
		await expect(viewTrigger).toHaveAccessibleName("All 40");
		await viewTrigger.click();
		await expect(page.getByRole("menuitemradio", { name: /^All/ })).toHaveAttribute("aria-checked", "true");
		await page.getByRole("menuitemradio", { name: /^Draft/ }).click();
		await expect(page.getByRole("menu")).toHaveCount(0);
		await expect(viewTrigger).toHaveAttribute("data-view", "draft");
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(3);

		await viewTrigger.click();
		await page.getByRole("menuitemradio", { name: /^Out of stock/ }).click();
		await expect(page.getByRole("menu")).toHaveCount(0);
		await expect(viewTrigger).toHaveAttribute("data-view", "oos");
		await expect(grid.locator("tbody tr[data-row-id]")).toHaveCount(3);

		await viewTrigger.click();
		await page.getByRole("menuitemradio", { name: /^Live/ }).click();
		await expect(page.getByRole("menu")).toHaveCount(0);
		await expect(viewTrigger).toHaveAttribute("data-view", "live");
		await expect(grid.locator('tbody tr[data-row-id="p-04"]')).toHaveCount(0);

		// Add product sits in the PageHeader and inserts a new row (switching back to All so it is visible).
		const pageHeaderActions = page.locator('[data-slot="page-header-actions"]');
		const addBtn = pageHeaderActions.getByRole("button", { name: "Add product", exact: true });
		await expect(addBtn).toBeVisible();
		await addBtn.click();
		await expect(viewTrigger).toHaveAttribute("data-view", "all");
		await expect(viewTrigger).toContainText("41");
		await page.getByRole("searchbox", { name: "Search products" }).fill("NEW-0041");
		await expect(grid.locator('tbody tr[data-row-id="p-41"]')).toHaveCount(1);
	});
});
