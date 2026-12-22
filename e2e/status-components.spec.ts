import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Avatar and AvatarStack render presence and overflow count", async ({ page }) => {
	await openPreview(page, enLight, "/components/Avatar");
	await expect(page.locator('[data-slot="avatar"]').first()).toBeVisible();
	await expect(page.locator(".ts-avatar__presence").first()).toBeVisible();

	await openPreview(page, enLight, "/components/AvatarStack");
	const firstStack = page.locator('[data-slot="avatar-stack"]').first();
	await expect(firstStack).toBeVisible();
	await expect(firstStack.locator(".ts-avatar__presence")).toHaveCount(4);
	await expect(firstStack.locator('[data-slot="avatar-stack-overflow"]')).toContainText("+2");
});

test("Progress advances determinate value and renders indeterminate state", async ({ page }) => {
	await openPreview(page, enLight, "/components/Progress");
	const determinate = page.getByRole("progressbar", { name: "Prepare express dispatch" });
	await expect(determinate.first()).toHaveAttribute("aria-valuenow", "60");
	await expect(async () => {
		await page.getByRole("button", { name: "Advance 20%" }).click();
		await expect(determinate.first()).toHaveAttribute("aria-valuenow", "80");
	}).toPass({ timeout: 10_000 });
	const indeterminate = page.getByRole("progressbar", { name: "Connecting to server" });
	await expect(indeterminate).toHaveAttribute("data-indeterminate");
});

test("Timeline keyboard navigation and mobile sheet", async ({ page }) => {
	await openPreview(page, enLight, "/components/Timeline");
	const list = page.getByRole("list", { name: "Run timeline" }).first();
	const items = list.getByRole("listitem");
	await expect(items).toHaveCount(4);
	await expect(items.nth(0)).toHaveAttribute("data-first", "");
	await items.nth(3).focus();
	await expect(items.nth(3)).toBeFocused();
	await page.keyboard.press("Home");
	await expect(items.nth(0)).toBeFocused();
	await page.keyboard.press("ArrowDown");
	await expect(items.nth(1)).toBeFocused();

	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole("button", { name: "Open in sheet" }).click();
	const dialog = page.getByRole("dialog", { name: "Run timeline" });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole("listitem")).toHaveCount(4);
	await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(390);
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
});

test("Toast action, keyboard and dismissal", async ({ page }) => {
	await openPreview(page, enLight, "/components/Toast");
	const region = page.getByRole("region", { name: "Notifications" });
	await expect(async () => {
		await page.getByRole("button", { name: "Success" }).click();
		await expect(region).toBeVisible({ timeout: 2_000 });
	}).toPass({ timeout: 10_000 });
	await expect(region.getByText("Confirmation shipped")).toBeVisible();
	await expectAccessible(page);

	await region.getByRole("button", { name: "Undo" }).click();
	await expect(page.getByText("Shipment undone.")).toBeVisible();
});

test("status component prop tables keep union types in one cell on mobile", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const component of ["Avatar", "AvatarStack", "Progress", "Timeline", "Toast"]) {
		await openPreview(page, enLight, `/components/${component}`);
		const tables = page.locator(".markdown-document table");
		await expect(tables.first()).toBeVisible();
		// A union type written with "|" must not split its row into more cells.
		for (const table of await tables.all()) {
			const columns = await table.getByRole("columnheader").count();
			for (const row of await table.locator("tbody tr").all()) {
				await expect(row.getByRole("cell")).toHaveCount(columns);
			}
		}
		// No cell may spill into the next column.
		const spilled = await tables
			.locator("th, td")
			.evaluateAll((cells) => cells.filter((cell) => cell.scrollWidth > cell.clientWidth + 1).length);
		expect(spilled).toBe(0);
		if (component === "AvatarStack") {
			await expect(tables.getByRole("cell", { name: '"sm" | "md" | "lg"', exact: true }).first()).toBeVisible();
		}
		await expectNoHorizontalScroll(page);
	}
});
