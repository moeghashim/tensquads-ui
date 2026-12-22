import { expect, type Locator, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

const box = async (locator: Locator) =>
	(await locator.boundingBox()) as NonNullable<Awaited<ReturnType<Locator["boundingBox"]>>>;

function stores(page: import("@playwright/test").Page, name: string) {
	return page.locator(".comp-stage-fit").getByRole("table", { name, exact: true });
}

test("DataTable sorts from its header and a row control does not select the row", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/DataTable");
	const table = stores(page, "Stores");
	const orders = table.getByRole("columnheader", { name: "Orders this month" });
	await expect(orders).toHaveAttribute("aria-sort", "none");
	const button = orders.getByRole("button");
	await button.focus();
	await page.keyboard.press("Enter");
	await expect(orders).toHaveAttribute("aria-sort", "ascending");
	await expect(table.locator("tbody tr").first()).toContainText("Cedar Bakery");
	await page.keyboard.press("Enter");
	await expect(orders).toHaveAttribute("aria-sort", "descending");
	await expect(table.locator("tbody tr").first()).toContainText("Amber Perfumes");

	await table.getByRole("button", { name: "Open Cedar Bakery" }).click();
	await expect(table.getByRole("row", { name: /Cedar Bakery/ })).toHaveAttribute("aria-selected", "false");
	await table.getByRole("button", { name: "Open Cedar Bakery" }).press("Enter");
	await expect(table.getByRole("row", { name: /Cedar Bakery/ })).toHaveAttribute("aria-selected", "false");
});

// The inline end is a different side in each direction.
for (const [locale, direction, name, last] of [
	["en", "ltr", "Stores", "5 minutes ago"],
	["ar", "rtl", "المتاجر", "قبل ٥ دقائق"],
] as const) {
	test(`DataTable keeps the pinned column at the inline end in ${direction}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale, direction, theme: "light" }, "/components/DataTable");
		const table = stores(page, name);
		const scroll = table.locator("..");
		await expect(scroll).toHaveAttribute("data-overflow", "");
		const pinned = table.locator("tbody tr").first().locator("td.is-pinned");
		const data = table.locator("tbody tr").first().getByRole("cell", { name: last });
		const atEnd = async () => {
			const [cell, frame] = [await box(pinned), await box(scroll)];
			return direction === "ltr" ? frame.x + frame.width - (cell.x + cell.width) : cell.x - frame.x;
		};
		await expect.poll(async () => Math.abs(await atEnd())).toBeLessThan(1);

		const gapBeforePinned = async (target: Locator) => {
			const [cell, previous] = [await box(pinned), await box(target)];
			return direction === "ltr" ? cell.x - (previous.x + previous.width) : previous.x - (cell.x + cell.width);
		};
		const headers = table.locator("thead").getByRole("button");
		await headers.first().focus();
		await page.keyboard.press("Tab");
		await expect(headers.nth(1)).toBeFocused();
		await expect.poll(() => gapBeforePinned(headers.nth(1))).toBeGreaterThan(-1);

		await scroll.evaluate((element) => {
			element.scrollLeft = (getComputedStyle(element).direction === "rtl" ? -1 : 1) * element.scrollWidth;
		});
		await expect.poll(async () => Math.abs(await atEnd())).toBeLessThan(1);
		// At the end of the scroll the last data column is clear of the pinned one.
		expect(await gapBeforePinned(data)).toBeGreaterThan(-1);
	});
}
