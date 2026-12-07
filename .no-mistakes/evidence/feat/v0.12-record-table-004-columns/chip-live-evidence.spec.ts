import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FilterChipsBar } from "../packages/ui/src/react/RecordTable/filters.js";

import { writeFileSync } from "node:fs";
test.describe("Filter chip live evidence", () => {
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
				await page.screenshot({ path: `~/.no-mistakes/evidence/01M98BJMCXE7YJ8W3PFR1AHHTB/long-label-${dir}-${operator}.png` });
                const removeBox = (await remove.boundingBox())!;
                const visibleAtCenter = await remove.evaluate(el => { const b=el.getBoundingClientRect(); return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)); });
                expect(visibleAtCenter).toBe(true);
                writeFileSync(`~/.no-mistakes/evidence/01M98BJMCXE7YJ8W3PFR1AHHTB/long-label-${dir}-${operator}.json`, JSON.stringify({viewport:390, dir, operator, editBox, removeBox, visibleAtCenter, overflow: await bar.evaluate(el=>el.scrollWidth-el.clientWidth)}, null, 2));
				expect(
					dir === "ltr" ? removeBox.x - (editBox.x + editBox.width) : editBox.x - (removeBox.x + removeBox.width),
				).toBeGreaterThanOrEqual(0);
			}
		}
	});

	test("long filter chip stays inside the filter bar at mobile width with remove button visible", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/components/RecordTable?locale=en&dir=ltr&theme=light");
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
		await page.screenshot({ path: "~/.no-mistakes/evidence/01M98BJMCXE7YJ8W3PFR1AHHTB/long-value-mobile.png", fullPage: true });
        await removeBtn.click();
		await expect(chips).toHaveCount(0);
        await page.screenshot({ path: "~/.no-mistakes/evidence/01M98BJMCXE7YJ8W3PFR1AHHTB/removed-mobile.png", fullPage: true });
	});
});
