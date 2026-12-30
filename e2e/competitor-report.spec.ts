import { expect, type Page, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { expectNoHorizontalScroll } from "./helpers/preview";

const ROUTE = "/templates/competitor-report?locale=en&dir=ltr&theme=light&frame=true";

/** Answers the map requests from a small local fixture: a TileJSON document, and empty tiles and glyphs. */
async function streetFixture(page: Page) {
	await page.context().route("https://tiles.openfreemap.org/**", async (route) => {
		const headers = { "access-control-allow-origin": "*" };
		if (new URL(route.request().url()).pathname === "/planet") {
			const tiles = ["https://tiles.openfreemap.org/fixture/{z}/{x}/{y}.pbf"];
			await route.fulfill({ json: { tilejson: "3.0.0", tiles, minzoom: 0, maxzoom: 14 }, headers });
			return;
		}
		await route.fulfill({ body: "", contentType: "application/x-protobuf", headers });
	});
}

async function openReport(page: Page) {
	await streetFixture(page);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto(ROUTE);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.getByRole("button", { name: "Open full report: Burger places near you" }).click();
	await expect(page.getByRole("heading", { level: 1, name: "Burger places near you" })).toBeVisible();
}

const scan = async (page: Page) => expect((await axeBuilder(page).analyze()).violations).toEqual([]);

test("the report opens from the chat, selects a place, applies an action and takes a question back", async ({
	page,
}) => {
	await openReport(page);
	await expectNoHorizontalScroll(page);
	const map = page.locator('[data-slot="area-map"]');
	await map.scrollIntoViewIfNeeded();
	await expect(map).toHaveAttribute("data-streets", "ready");
	await scan(page);

	const table = page.getByRole("region", { name: "All places" });
	const row = table.getByRole("row", { name: /Olaya Smash House/ });
	const pin = map.getByRole("button", { name: "2, Olaya Smash House", exact: true });
	await expect(pin).toHaveAttribute("aria-pressed", "false");
	await row.click();
	await expect(row).toHaveAttribute("aria-selected", "true");
	await expect(pin).toHaveAttribute("aria-pressed", "true");

	const todo = page.getByRole("region", { name: "What to do" });
	await todo.getByRole("button", { name: "Plan it with Petra" }).click();
	await expect(todo.getByRole("button", { name: "Plan it with Petra" })).toHaveAttribute("aria-pressed", "true");

	await page.getByRole("button", { name: "Back to chat" }).click();
	const open = page.getByRole("button", { name: "Open full report: Burger places near you" });
	await expect(open).toBeFocused();
	await scan(page);

	await open.click();
	const field = page.getByRole("textbox", { name: "Ask Petra about this report" });
	await field.fill("Who is open late?");
	await field.press("Enter");
	await expect(page.getByRole("log")).toContainText("Who is open late?");
});

test("the report prints on at most four A4 pages with no control and no cut text", async ({ page }) => {
	const release = Promise.withResolvers<void>();
	await page.route("https://tiles.openfreemap.org/planet", async (route) => {
		await release.promise;
		await route.fallback();
	});
	await openReport(page);
	const map = page.locator('[data-slot="area-map"]');
	const streets = map.locator(".ts-area-map__streets");
	try {
		await expect(streets.locator("canvas")).toBeAttached();
		await expect(map).toHaveAttribute("data-streets", "loading");
		await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
		await expect(streets).toBeHidden();
		await expect(map.locator('[data-slot="area-map-pin"]').first()).toBeVisible();
		await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
	} finally {
		release.resolve();
	}
	await expect(map).toHaveAttribute("data-streets", "ready");
	await expect(streets).toBeVisible();

	const tooltip = page.getByRole("tooltip", { includeHidden: true }).filter({ hasText: "Delivery took 45 minutes" });
	await page.getByRole("region", { name: "What guests complain about" }).getByRole("button").first().hover();
	await expect(tooltip).toBeVisible();
	await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
	await expect(tooltip).toBeHidden();
	await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });

	const findings = page.getByRole("region", { name: "Also found" });
	await findings.getByRole("button", { name: "Source 3" }).click();
	const panel = page.getByRole("dialog", { name: "Public reviews of places in Olaya" });
	await expect(panel.getByRole("link", { name: "Open record" })).toBeVisible();

	const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
	const pages = pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [];
	expect(pages.length).toBeGreaterThan(0);
	expect(pages.length).toBeLessThanOrEqual(4);

	// The page as it prints, at the width of A4 inside its margins.
	await page.setViewportSize({ width: 688, height: 1000 });
	await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
	await expect(panel).toBeHidden();
	await expect(findings.getByText("[3]", { exact: true })).toBeVisible();
	await scan(page);
	const report = page.locator('[data-slot="competitor-report"]');
	await expect(report.getByRole("button", { name: /Back to chat|Save as PDF|Plan it|Zoom/ })).toHaveCount(0);
	await expect(report.getByRole("textbox")).toHaveCount(0);
	await expect(report.getByRole("link", { name: "Public reviews of places in Olaya" })).toBeVisible();
	await expect(report.getByText("https://example.com/olaya/reviews")).toBeVisible();
	const branch = report.getByRole("rowheader", { name: "Olaya Smash House" });
	const labelLines = await branch.evaluate((cell) => {
		cell.textContent = "The Original Burger Kitchen – North";
		const range = document.createRange();
		range.selectNodeContents(cell);
		return new Set([...range.getClientRects()].map((rect) => rect.top)).size;
	});
	expect(labelLines).toBeGreaterThan(1);
	const table = report.getByRole("table", { name: "All places" });
	await expect(table.getByRole("columnheader", { name: "Hours, Thursday" })).toBeVisible();
	const numbers = table.locator("td.is-end");
	await expect(numbers).toHaveCount(30);
	const wrappedNumbers = () =>
		numbers.evaluateAll((cells) =>
			cells
				.filter((cell) => {
					const range = document.createRange();
					range.selectNodeContents(cell);
					const rects = [...range.getClientRects()];
					return rects.some((rect) => rect.top >= rects[0]!.bottom);
				})
				.map((cell) => cell.textContent),
		);
	expect(await wrappedNumbers()).toEqual([]);
	const note = table.getByText("Slow delivery on Thursday nights", { exact: true });
	const url = `https://example.com/menu/${"a".repeat(240)}`;
	await note.evaluate((element, value) => {
		element.textContent = value;
	}, url);
	const lines = await table.getByText(url, { exact: true }).evaluate((element) => {
		const range = document.createRange();
		range.selectNodeContents(element);
		return range.getClientRects().length;
	});
	expect(lines).toBeGreaterThan(1);
	const name = table.getByText("Olaya Smash House", { exact: true });
	const layout = await name.evaluate((element) => {
		element.textContent = "Central Pharmacy";
		const range = document.createRange();
		range.selectNodeContents(element);
		const nameLines = range.getClientRects().length;
		range.setStart(element.firstChild!, "Central ".length);
		return { nameLines, wordLines: range.getClientRects().length };
	});
	expect(layout.wordLines).toBe(1);
	expect(layout.nameLines).toBeLessThanOrEqual(2);
	expect(await wrappedNumbers()).toEqual([]);
	const cut = await report.evaluate((root) =>
		[...root.querySelectorAll<HTMLElement>("*")]
			.filter((node) => {
				const style = getComputedStyle(node);
				if (style.overflowX === "visible" || node.clientWidth <= 1) return false;
				// The map draws a world that is larger than its stage.
				if (node.closest('[data-slot="area-map"]')) return false;
				return node.scrollWidth > node.clientWidth + 1;
			})
			.map((node) => node.className),
	);
	expect(cut).toEqual([]);
	await expectNoHorizontalScroll(page);
});
