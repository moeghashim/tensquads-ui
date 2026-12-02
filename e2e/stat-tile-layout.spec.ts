import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StatTile } from "../packages/ui/src/react/StatTile/StatTile";

test("StatTile values and trends stay separate across responsive column counts", async ({ page }) => {
	const tiles = Array.from({ length: 6 }, (_, index) =>
		renderToStaticMarkup(
			createElement(StatTile, {
				label: "Revenue",
				value: "$14,568",
				unit: index % 2 === 0 ? "SAR" : undefined,
				series: [3, 7, 4, 9],
			}),
		),
	).join("");
	await page.setContent(
		`<html lang="en" dir="ltr" data-theme="light"><body><div class="ts-stat-grid">${tiles}</div></body></html>`,
	);
	await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/motion.css", "utf8") });
	// Task 001 requires six, three, two and one columns, with readable values and 112×32 trends.
	for (const [width, columns] of [
		[1440, 6],
		[1180, 3],
		[760, 2],
		[480, 2],
		[390, 2],
		[339, 1],
	] as const) {
		await page.setViewportSize({ width, height: 900 });
		const grid = page.locator(".ts-stat-grid");
		expect(await grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length)).toBe(
			columns,
		);
		for (const tile of await grid.getByRole("article").all()) {
			const value = await tile.locator(".ts-stat-tile__value").boundingBox();
			const trend = await tile.getByRole("img").boundingBox();
			expect(value).not.toBeNull();
			expect(trend).not.toBeNull();
			if (!value || !trend) throw new Error("Missing value or trend");
			const tileBox = await tile.boundingBox();
			expect(tileBox).not.toBeNull();
			if (tileBox) {
				expect(value.x).toBeGreaterThanOrEqual(tileBox.x);
				expect(value.x + value.width).toBeLessThanOrEqual(tileBox.x + tileBox.width);
			}
			expect(trend.width).toBe(112);
			expect(trend.height).toBe(32);
			expect(
				value.x + value.width <= trend.x ||
					trend.x + trend.width <= value.x ||
					value.y + value.height <= trend.y ||
					trend.y + trend.height <= value.y,
				`Value and trend overlap at ${width}px`,
			).toBe(true);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	}
});

test("StatTile row keeps equal heights, two-line label clamp, and unwrapped delta", async ({ page }) => {
	const tiles = [
		{
			label: "Revenue",
			value: "$8,420",
			delta: { text: "+12%", tone: "positive" as const },
			foot: "vs last week",
			series: [1, 3, 2, 5],
		},
		{
			label: "Tasks completed by autonomous squads across all storefronts this week with an extra long label",
			value: "186",
			delta: { text: "-1 pt", tone: "negative" as const },
			foot: "vs last week",
			series: [5, 4, 3, 2],
		},
		{
			label: "Hours saved",
			value: "34",
			unit: "hr",
			foot: "Estimated this week",
			series: [2, 3, 4, 6],
		},
	]
		.map((props) => renderToStaticMarkup(createElement(StatTile, props)))
		.join("");
	await page.setContent(
		`<html lang="en" dir="ltr" data-theme="light"><body><div class="ts-stat-grid">${tiles}</div></body></html>`,
	);
	await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
	await page.setViewportSize({ width: 1180, height: 900 });
	const metrics = await page.locator(".ts-stat-tile").evaluateAll((elements) =>
		elements.map((tile) => {
			const label = tile.querySelector<HTMLElement>(".ts-stat-tile__label")!;
			const labelStyle = getComputedStyle(label);
			const delta = tile.querySelector<HTMLElement>(".ts-stat-tile__delta");
			return {
				height: tile.getBoundingClientRect().height,
				labelHeight: label.getBoundingClientRect().height,
				labelLineHeight: Number.parseFloat(labelStyle.lineHeight),
				deltaHeight: delta ? delta.getBoundingClientRect().height : null,
				deltaLineHeight: delta ? Number.parseFloat(getComputedStyle(delta).lineHeight) : null,
			};
		}),
	);
	for (const item of metrics) {
		expect(item.height).toBeCloseTo(metrics[0]!.height, 0);
		expect(item.labelHeight).toBeLessThanOrEqual(item.labelLineHeight * 2 + 2);
		if (item.deltaHeight !== null && item.deltaLineHeight !== null) {
			expect(item.deltaHeight).toBeLessThanOrEqual(item.deltaLineHeight * 1.4);
		}
	}
});
