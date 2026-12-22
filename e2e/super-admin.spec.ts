import { expect, type Page, test } from "@playwright/test";
import { isRouteSelected } from "./helpers/e2e-filters";
import { expectAccessible } from "./helpers/preview";

const route = "/templates/super-admin";

async function openAdmin(page: Page) {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	await page.goto(`${route}?frame=true&locale=en&theme=light`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

const firstRow = (page: Page) => page.locator(".super-admin__table tbody tr").first();
const title = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 1, name });

test("the five views change the columns and the first sort, and keep the search", async ({ page }) => {
	await openAdmin(page);
	const table = page.getByRole("table");
	await expect(table.getByRole("columnheader", { name: "Health" })).toHaveAttribute("aria-sort", "ascending");
	await expect(firstRow(page)).toContainText("Harbor Grill");
	await expectAccessible(page);

	await page.getByRole("radio", { name: "Sales" }).click();
	await expect(table.getByRole("columnheader", { name: "Sales to date" })).toHaveAttribute("aria-sort", "descending");
	await expect(firstRow(page)).toContainText("Olive & Thyme");

	await table.getByRole("button", { name: "Store" }).click();
	await expect(table.getByRole("columnheader", { name: "Store" })).toHaveAttribute("aria-sort", "ascending");
	await expect(firstRow(page)).toContainText("Casa Verde");

	const search = page.getByRole("searchbox", { name: "Search stores" });
	await search.fill("boston");
	await expect(table.getByRole("row")).toHaveCount(2);
	await page.getByRole("radio", { name: "Cost" }).click();
	await expect(search).toHaveValue("boston");
	await expect(table.getByRole("columnheader", { name: "We keep" })).toHaveAttribute("aria-sort", "ascending");
	await expect(table.getByRole("row")).toHaveCount(2);

	await search.fill("zzz");
	await page.getByRole("button", { name: "Clear search" }).click();
	await expect(table.getByRole("row")).toHaveCount(10);

	await page.getByRole("radio", { name: "Servers" }).click();
	await expect(firstRow(page)).toContainText("Harbor Grill");
	await page.getByRole("radio", { name: "Errors" }).click();
	await expect(firstRow(page)).toContainText("Order intake timed out");
});

test("a row opens the store, and Fix and See cost focus their section", async ({ page }) => {
	await openAdmin(page);
	await page.getByRole("button", { name: "See cost: Saffron House" }).click();
	await expect(title(page, /Saffron House/)).toBeVisible();
	await expect(page.locator('[data-focus-target="cost"]')).toBeFocused();

	await page.getByRole("button", { name: "Stores", exact: true }).click();
	await expect(title(page, "Stores")).toBeFocused();
	await page.getByRole("row", { name: /Marrow & Rye/ }).click();
	await expect(title(page, /Marrow & Rye/)).toBeFocused();
	await expect(page.getByText("Off while the store is paused")).toHaveCount(3);
	await expect(page.getByText("No sales while paused")).toBeVisible();
});

test("a restart changes the store, the totals, the list and the sidebar count", async ({ page }) => {
	await openAdmin(page);
	await page.getByRole("button", { name: "Fix: Harbor Grill" }).click();
	await expect(page.locator('[data-focus-target="problem"]')).toBeFocused();
	await page.getByRole("button", { name: "Restart squad server", exact: true }).click();
	await expect(page.getByText("The squad server is running. 6 orders were picked up.").first()).toBeVisible();
	await expect(page.getByText("Stopped by the restart", { exact: false })).toBeVisible();
	await expect(page.locator('[data-focus-target="problem"]')).toBeFocused();

	await page.getByRole("button", { name: /^Stores\s*2$/ }).click();
	await expect(page.getByText("24 of 24")).toBeVisible();
	await expect(page.getByRole("button", { name: "Fix: Harbor Grill" })).toHaveCount(0);
});

test("view as owner starts view only, and changes need a reason", async ({ page }) => {
	await openAdmin(page);
	await page.getByRole("button", { name: "View as owner: Harbor Grill" }).click();
	const bar = page.getByRole("region", { name: "Viewing as owner" });
	await expect(bar).toContainText("Viewing Harbor Grill as its owner, Daniel Reyes");
	await expect(bar).toContainText("View only");
	await expect(page.getByText("You are viewing only. Allow changes to approve.")).toBeVisible();
	await expect(page.getByRole("button", { name: "Approve" }).first()).toBeDisabled();
	await expect(page.getByText(/We pay|Plan pays/)).toHaveCount(0);
	await expectAccessible(page);

	await bar.getByRole("button", { name: "Allow changes" }).click();
	const dialog = page.getByRole("dialog", { name: "Allow changes in Harbor Grill?" });
	await dialog.getByRole("button", { name: "Allow changes" }).click();
	await expect(dialog.getByText("Write a short reason first.")).toBeVisible();
	await dialog.getByRole("textbox").fill("Refund a missing dish");
	await dialog.getByRole("button", { name: "Allow changes" }).click();
	await expect(dialog).toBeHidden();
	await expect(bar).toContainText("Changes are on");
	await expect(bar.locator(".ts-access-bar__who")).toBeFocused();

	await page.getByRole("button", { name: "Approve" }).first().click();
	await expect(page.getByText("Approved", { exact: true })).toBeVisible();

	await bar.getByRole("button", { name: "Leave" }).click();
	await expect(title(page, /Harbor Grill/)).toBeFocused();
	await page.getByRole("button", { name: "Access log" }).click();
	const visit = page.getByRole("table").getByRole("row").nth(1);
	await expect(visit).toContainText("Moe Ghashim");
	await expect(visit).toContainText("Made changes");
	await expect(visit).toContainText("Refund a missing dish");
});

test("the end of the hour leaves the owner view and says so", async ({ page }) => {
	await page.clock.install({ time: new Date("2026-12-22T14:20:00Z") });
	await openAdmin(page);
	await page.getByRole("button", { name: "View as owner: Cedar Coffee" }).click();
	const bar = page.getByRole("region", { name: "Viewing as owner" });
	await expect(bar).toContainText("View only");
	await page.clock.fastForward("01:00:00");
	await expect(title(page, /Cedar Coffee/)).toBeFocused();
	await expect(bar).toHaveCount(0);
	await expect(page.getByText("Your hour ended. You left the owner view of Cedar Coffee.").first()).toBeVisible();
	await expect(page.getByRole("table").getByRole("row").nth(1)).toContainText("60 min");
});
