import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const name of ["DataTable", "EmptyState"] as const) {
	test(`${name} renders, filters, selects, and stays contained`, async ({ page }) => {
		await openPreview(page, enLight, `/components/${name}`);
		const card = page.locator(".dashboard-component-preview > [data-slot=card]");
		const search = card.getByRole("textbox", { name: "Search companies" });
		const clear = card.getByRole("button", { name: "Clear search" });
		const count = card.getByRole("heading", { level: 2 });
		const group = card.getByRole("radiogroup", { name: "Company status" });
		const all = group.getByRole("radio", { name: "All", exact: true });
		const originalViewport = page.viewportSize();
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			const searchBounds = await search.boundingBox();
			const filterBounds = await group.boundingBox();
			expect(searchBounds).not.toBeNull();
			expect(filterBounds).not.toBeNull();
			expect(searchBounds?.height).toBe(filterBounds?.height);
		}
		if (originalViewport) await page.setViewportSize(originalViewport);
		if (name === "EmptyState") {
			await expect(count).toHaveText("All companies (0 of 2)");
			await expect(card.getByRole("table")).toHaveCount(0);
			await clear.click();
			await expect(search).toHaveValue("");
		}
		const acme = card.getByRole("row", { name: /Acme Studio/ });
		const northstar = card.getByRole("row", { name: /Northstar/ });
		await expect(acme).toHaveAttribute("aria-selected", "true");
		await expect(northstar).toHaveAttribute("aria-selected", "false");
		await northstar.click();
		await expect(northstar).toHaveAttribute("aria-selected", "true");
		await expect(acme).toHaveAttribute("aria-selected", "false");
		await acme.focus();
		await page.keyboard.press("Space");
		await expect(acme).toBeFocused();
		await expect(acme).toHaveAttribute("aria-selected", "true");
		await expect(northstar).toHaveAttribute("aria-selected", "false");
		await northstar.focus();
		await page.keyboard.press("Enter");
		await expect(northstar).toHaveAttribute("aria-selected", "true");
		await expect(acme).toHaveAttribute("aria-selected", "false");
		await expect(acme.getByText("Billed monthly")).toHaveAttribute("title", "Billed monthly");
		await expect(acme.getByText("maya@example.com")).toHaveAttribute("title", "maya@example.com");
		for (const [row, detail, price] of [
			[acme, "DS / Demo store / Reach $1M in annual sales", "$149 / mo"],
			[northstar, "Online store / 3 team members", "$79 / mo"],
		] as const) {
			await expect(row.getByText(detail, { exact: true })).toHaveAttribute("title", detail);
			await expect(row.getByText(price, { exact: true })).toBeVisible();
		}
		await search.fill("  NORTH  ");
		await expect(acme).toHaveCount(0);
		await expect(northstar).toBeVisible();
		await expect(count).toHaveText("All companies (1 of 2)");
		const active = group.getByRole("radio", { name: "Active", exact: true });
		await active.click();
		await expect(active).toHaveAttribute("aria-checked", "true");
		await expect(card.getByRole("table")).toHaveCount(0);
		await expect(card.getByRole("heading", { name: "No companies match" })).toBeVisible();
		await clear.click();
		await expect(search).toHaveValue("");
		await expect(all).toHaveAttribute("aria-checked", "true");
		for (const [label, expected] of [
			["Active", /Acme Studio/],
			["Trial", /Northstar/],
		] as const) {
			await group.getByRole("radio", { name: label, exact: true }).click();
			await expect(card.getByRole("row")).toHaveCount(2);
			await expect(card.getByRole("row", { name: expected })).toBeVisible();
			await expect(count).toHaveText("All companies (1 of 2)");
		}
		await group.getByRole("radio", { name: "Paused", exact: true }).click();
		await expect(count).toHaveText("All companies (0 of 2)");
		await clear.click();
		await search.fill("No such company");
		await expect(card.getByRole("table")).toHaveCount(0);
		await expect(count).toHaveText("All companies (0 of 2)");
		await clear.click();
		await expect(search).toHaveValue("");
		await expect(card.getByRole("row")).toHaveCount(3);
		await expect(count).toHaveText("All companies (2 of 2)");
		await expectNoHorizontalScroll(page);
		if (name === "DataTable") {
			await page.setViewportSize({ width: 390, height: 844 });
			await expectNoHorizontalScroll(page);
			const tableScroll = card.locator(".ts-data-table__scroll");
			await expect
				.poll(() => tableScroll.evaluate((element) => element.scrollWidth > element.clientWidth))
				.toBe(true);
		}
	});
}
