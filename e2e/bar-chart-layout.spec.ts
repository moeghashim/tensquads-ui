import { readFileSync } from "node:fs";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BarChart } from "../packages/ui/src/react/BarChart/BarChart";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

// Each label is centred under its column, and no label passes the edge of the plot.
async function expectCentredLabels(chart: Locator) {
	await expect
		.poll(() =>
			chart.evaluate((element) => {
				const canvas = element.querySelector(".ts-bar-chart__canvas")!.getBoundingClientRect();
				const columns = Array.from(element.querySelectorAll(".ts-bar-chart__column"), (item) =>
					item.getBoundingClientRect(),
				);
				return Array.from(element.querySelectorAll(".ts-bar-chart__tick > span"), (label, index) => {
					const box = label.getBoundingClientRect();
					const column = columns[index]!;
					const offCentre = Math.abs((box.left + box.right) / 2 - (column.left + column.right) / 2);
					return offCentre > 1 || box.left < canvas.left - 0.5 || box.right > canvas.right + 0.5;
				}).filter(Boolean).length;
			}),
		)
		.toBe(0);
}

const scrollState = (region: Locator) =>
	region.evaluate((element) => ({
		at: element.scrollLeft,
		hidden: element.scrollWidth - element.clientWidth,
		page: window.scrollY,
	}));

// Narrow the chart until it must scroll, then read where the plot is.
async function narrow(page: Page, chart: Locator, width: number) {
	await chart.evaluate((element, width) => {
		(element as HTMLElement).style.maxInlineSize = `${width}px`;
	}, width);
	await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

for (const { locale, direction, region, sign } of [
	{ locale: "en", direction: "ltr", region: "OpenUI fixture", sign: 1 },
	{ locale: "ar", direction: "rtl", region: "عينة OpenUI", sign: -1 },
] as const) {
	test(`BarChart that scrolls starts at the newest point in ${direction}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 900 });
		await openPreview(page, { locale, direction, theme: "light" }, "/components/BarChart");
		const chart = page.getByRole("region", { name: region }).locator(".ts-bar-chart");
		const scrollRegion = chart.locator(".ts-bar-chart__scroll");
		await expect(chart.locator(".ts-bar-chart__column")).toHaveCount(14);
		const before = await page.evaluate(() => window.scrollY);
		await narrow(page, chart, 220);
		await expect
			.poll(async () => {
				const { at, hidden } = await scrollState(scrollRegion);
				return hidden > 0 && Math.abs(at - sign * hidden) <= 1;
			})
			.toBe(true);
		expect((await scrollState(scrollRegion)).page).toBe(before);
		await expectCentredLabels(chart);
		// A reader who scrolls away keeps that place when the chart changes size.
		await scrollRegion.evaluate((element) => {
			element.scrollLeft = 0;
		});
		await narrow(page, chart, 200);
		expect((await scrollState(scrollRegion)).at).toBe(0);
	});
}

for (const direction of ["ltr", "rtl"] as const) {
	test(`BarChart reserves formatted axis space in ${direction}`, async ({ page }) => {
		const chart = renderToStaticMarkup(
			createElement(BarChart, {
				points: [
					{ label: "A", value: 6000 },
					{ label: "B", value: 10000 },
				],
				formatValue: (value) =>
					new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value),
			}),
		);
		await page.setContent(`<html dir="${direction}"><body>${chart}</body></html>`);
		await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
		await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/data-charts.css", "utf8") });
		await expect(page.locator(".ts-bar-chart__gridline").first()).toHaveText("$10,000.00");
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			const layout = await page.locator(".ts-bar-chart").evaluate((element) => {
				const bounds = (selector: string) =>
					Array.from(element.querySelectorAll(selector), (item) => {
						const { left, right } = item.getBoundingClientRect();
						return { left, right };
					});
				return {
					viewport: bounds(".ts-bar-chart__viewport")[0]!,
					labels: bounds(".ts-bar-chart__gridline > span"),
					columns: bounds(".ts-bar-chart__column"),
					ticks: bounds(".ts-bar-chart__tick"),
				};
			});
			for (const label of layout.labels) {
				expect(label.left).toBeGreaterThanOrEqual(layout.viewport.left);
				expect(label.right).toBeLessThanOrEqual(layout.viewport.right);
				for (const column of layout.columns) {
					expect(label.right <= column.left || label.left >= column.right).toBe(true);
				}
			}
			for (const [index, column] of layout.columns.entries()) {
				expect(column.left).toBeCloseTo(layout.ticks[index]!.left, 1);
				expect(column.right).toBeCloseTo(layout.ticks[index]!.right, 1);
			}
		}
	});
}

test("BarChart fixture keeps date labels readable and sticky axis in en", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BarChart");
	const chart = page.getByRole("region", { name: "OpenUI fixture" }).locator(".ts-bar-chart");
	await expect(chart.locator(".ts-bar-chart__column")).toHaveCount(14);
	await expect(chart.locator(".ts-bar-chart__month")).toHaveText("Oct");
	const scrollRegion = chart.locator(".ts-bar-chart__scroll");
	await expect(scrollRegion).toHaveRole("region");
	await expect(scrollRegion).toHaveAttribute("tabindex", "0");
	await expect(scrollRegion).toHaveAccessibleName(/.+/);
	for (const width of [390, 1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await expect(chart.locator(".ts-bar-chart__tick > span")).toHaveCount(14);
		await expect
			.poll(() =>
				chart.locator(".ts-bar-chart__tick > span").evaluateAll((labels) => {
					const bounds = labels
						.map((label) => ({ text: label.textContent?.trim() ?? "", box: label.getBoundingClientRect() }))
						.sort((a, b) => a.box.left - b.box.left);
					return (
						bounds.length === 14 &&
						bounds.every((item) => item.text.length > 0) &&
						bounds.every((item, index) => index === 0 || bounds[index - 1]!.box.right <= item.box.left)
					);
				}),
			)
			.toBe(true);
		await expectCentredLabels(chart);
		if (width === 390) await expectNoHorizontalScroll(page);
	}
	const first = chart.getByRole("button").first();
	await expect(first).toHaveAccessibleName("Oct 15: 12");
	await scrollRegion.focus();
	await expect(scrollRegion).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(first).toBeFocused();
	const tooltipId = await first.getAttribute("aria-describedby");
	expect(tooltipId).toBeTruthy();
	const linkedTooltip = page.locator(`[id="${tooltipId}"]`);
	await expect(linkedTooltip).toBeVisible();
	await expect(linkedTooltip).toContainText("Oct 15: 12");
	// Narrow the chart card so compact labels require horizontal scrolling inside the plot viewport.
	await chart.evaluate((element) => {
		(element as HTMLElement).style.maxInlineSize = "220px";
	});
	await expect.poll(() => scrollRegion.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
	await expect(chart.locator(".ts-bar-chart__tick > span")).toHaveCount(14);
	await expect
		.poll(() =>
			chart.locator(".ts-bar-chart__tick > span").evaluateAll((labels) => {
				const bounds = labels.map((label) => label.getBoundingClientRect()).sort((a, b) => a.left - b.left);
				return (
					bounds.length === 14 && bounds.every((box, index) => index === 0 || bounds[index - 1]!.right <= box.left)
				);
			}),
		)
		.toBe(true);
	await expectNoHorizontalScroll(page);
	const axisBefore = await chart.locator(".ts-bar-chart__gridline > span").first().boundingBox();
	await scrollRegion.evaluate((element) => {
		element.scrollLeft = 40;
	});
	const axisAfter = await chart.locator(".ts-bar-chart__gridline > span").first().boundingBox();
	expect(axisBefore).not.toBeNull();
	expect(axisAfter).not.toBeNull();
	expect(axisAfter!.x).toBeCloseTo(axisBefore!.x, 1);
});

test("BarChart fixture keeps Arabic date labels readable and sticky axis in rtl", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/BarChart");
	const chart = page.getByRole("region", { name: "عينة OpenUI" }).locator(".ts-bar-chart");
	await expect(chart.locator(".ts-bar-chart__column")).toHaveCount(14);
	await expect(chart.locator(".ts-bar-chart__month")).toHaveText("أكتوبر");
	const scrollRegion = chart.locator(".ts-bar-chart__scroll");
	for (const width of [390, 1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await expect(chart.locator(".ts-bar-chart__tick > span")).toHaveCount(14);
		await expect
			.poll(() =>
				chart.locator(".ts-bar-chart__tick > span").evaluateAll((labels) => {
					const bounds = labels
						.map((label) => ({ text: label.textContent?.trim() ?? "", box: label.getBoundingClientRect() }))
						.sort((a, b) => a.box.left - b.box.left);
					return (
						bounds.length === 14 &&
						bounds.every((item) => item.text.length > 0) &&
						bounds.every((item, index) => index === 0 || bounds[index - 1]!.box.right <= item.box.left)
					);
				}),
			)
			.toBe(true);
		await expectCentredLabels(chart);
		if (width === 390) await expectNoHorizontalScroll(page);
	}
	// Narrow the chart card so compact Arabic labels require horizontal scrolling inside the plot viewport.
	await chart.evaluate((element) => {
		(element as HTMLElement).style.maxInlineSize = "220px";
	});
	await expect.poll(() => scrollRegion.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
	await expect(chart.locator(".ts-bar-chart__tick > span")).toHaveCount(14);
	await expect
		.poll(() =>
			chart.locator(".ts-bar-chart__tick > span").evaluateAll((labels) => {
				const bounds = labels.map((label) => label.getBoundingClientRect()).sort((a, b) => a.left - b.left);
				return (
					bounds.length === 14 && bounds.every((box, index) => index === 0 || bounds[index - 1]!.right <= box.left)
				);
			}),
		)
		.toBe(true);
	await expectNoHorizontalScroll(page);
	const axisBefore = await chart.locator(".ts-bar-chart__gridline > span").first().boundingBox();
	await scrollRegion.evaluate((element) => {
		element.scrollLeft = -40;
	});
	const axisAfter = await chart.locator(".ts-bar-chart__gridline > span").first().boundingBox();
	expect(axisBefore).not.toBeNull();
	expect(axisAfter).not.toBeNull();
	expect(axisAfter!.x).toBeCloseTo(axisBefore!.x, 1);
});
