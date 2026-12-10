import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StatTile } from "../packages/ui/src/react/StatTile/StatTile";

for (const direction of ["ltr", "rtl"] as const) {
	test(`StatTile wrapped trends fill their line in ${direction}`, async ({ page }) => {
		const cases = [
			{ value: "123456789012", width: "17rem", stacked: true },
			{ value: "123456789012", unit: "SAR", width: "17rem", stacked: true },
			{ value: "42", width: "12rem", stacked: true },
			{ value: "42", width: "17rem", stacked: false },
			{ value: "123456789012", unit: "SAR", width: "30rem", stacked: false },
		];
		const tiles = cases
			.map(({ value, unit, width }) =>
				renderToStaticMarkup(
					createElement(StatTile, {
						label: "Revenue",
						value,
						unit,
						series: [3, 7, 4, 9],
						style: { inlineSize: width, boxSizing: "content-box" },
					}),
				),
			)
			.join("");
		await page.setContent(`<html dir="${direction}" data-theme="light"><body>${tiles}</body></html>`);
		await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
		await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
		await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/motion.css", "utf8") });
		for (const [index, { stacked }] of cases.entries()) {
			const tile = page.getByRole("article").nth(index);
			const main = await tile.locator(".ts-stat-tile__main").boundingBox();
			const measure = await tile.locator(".ts-stat-tile__measure").boundingBox();
			const trend = await tile.getByRole("img").boundingBox();
			if (!main || !measure || !trend) throw new Error("Missing metric layout");
			if (stacked) {
				expect(trend.y).toBeGreaterThanOrEqual(measure.y + measure.height);
				expect(trend.x).toBeCloseTo(main.x, 1);
				expect(trend.width).toBeCloseTo(main.width, 1);
			} else {
				expect(trend.y).toBeLessThan(measure.y + measure.height);
				expect(measure.y).toBeLessThan(trend.y + trend.height);
				expect(measure.x + measure.width <= trend.x || trend.x + trend.width <= measure.x).toBe(true);
			}
		}
	});
}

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
	// Task 001 requires six, three, two and one columns, with readable values and non-overlapping trends.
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
				expect(trend.x).toBeGreaterThanOrEqual(tileBox.x);
				expect(trend.x + trend.width).toBeLessThanOrEqual(tileBox.x + tileBox.width);
			}
			expect(trend.width).toBeGreaterThan(0);
			expect(trend.height).toBeGreaterThan(0);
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
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/motion.css", "utf8") });
	await page.setViewportSize({ width: 1180, height: 900 });
	const metrics = await page.locator(".ts-stat-tile").evaluateAll((elements) =>
		elements.map((tile) => {
			const label = tile.querySelector<HTMLElement>(".ts-stat-tile__label")!;
			const labelStyle = getComputedStyle(label);
			const value = tile.querySelector<HTMLElement>(".ts-stat-tile__value")!;
			const footer = tile.querySelector<HTMLElement>(".ts-stat-tile__footer")!;
			const delta = tile.querySelector<HTMLElement>(".ts-stat-tile__delta");
			return {
				height: tile.getBoundingClientRect().height,
				labelHeight: label.getBoundingClientRect().height,
				labelLineHeight: Number.parseFloat(labelStyle.lineHeight),
				valueTop: value.getBoundingClientRect().top,
				footerTop: footer.getBoundingClientRect().top,
				deltaHeight: delta ? delta.getBoundingClientRect().height : null,
				deltaLineHeight: delta ? Number.parseFloat(getComputedStyle(delta).lineHeight) : null,
			};
		}),
	);
	for (const item of metrics) {
		expect(item.height).toBeCloseTo(metrics[0]!.height, 0);
		expect(item.valueTop).toBeCloseTo(metrics[0]!.valueTop, 0);
		expect(item.footerTop).toBeCloseTo(metrics[0]!.footerTop, 0);
		expect(item.labelHeight).toBeLessThanOrEqual(item.labelLineHeight * 2 + 2);
		if (item.deltaHeight !== null && item.deltaLineHeight !== null) {
			expect(item.deltaHeight).toBeLessThanOrEqual(item.deltaLineHeight * 1.4);
		}
	}
});

test("Arabic StatTile values fit inside their tiles at desktop widths", async ({ page }) => {
	const tiles = [
		{ label: "الإيرادات", value: "\u200f٢٤٬٦٨٠\u00a0US$", foot: "هذا الشهر", series: [4, 5, 5, 6, 7, 6, 8, 9] },
		{ label: "الطلبات", value: "١٬٢٨٤", foot: "هذا الشهر", series: [4, 5, 4, 6, 7, 8, 7, 9] },
		{ label: "متوسط الطلب", value: "\u200f١٩٫٢٢\u00a0US$", foot: "لكل الطلبات", series: [5, 4, 6, 6, 7, 5, 8, 9] },
		{ label: "هامش الربح", value: "٣٢٫٨٪\u061c", foot: "بعد تكاليف التشغيل", series: [5, 6, 5, 7, 6, 8, 7, 9] },
		{ label: "المهام المنجزة", value: "١٨٦", foot: "على مستوى الفرق", series: [3, 5, 4, 6, 7, 6, 8, 9] },
		{
			label: "الساعات الموفرة",
			value: "٤٢٫٥",
			unit: "ساعة",
			foot: "تقديري هذا الأسبوع",
			series: [2, 4, 4, 5, 7, 6, 8, 9],
		},
	]
		.map((props) => renderToStaticMarkup(createElement(StatTile, props)))
		.join("");
	await page.setContent(
		`<html lang="ar" dir="rtl" data-theme="light"><body style="margin:0"><main style="padding:24px"><div class="ts-stat-grid">${tiles}</div></main></body></html>`,
	);
	await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/motion.css", "utf8") });
	// Check both full-width grids and sidebar-constrained dashboard widths (1280, 1440, 1600 minus 248px sidebar).
	for (const width of [1032, 1192, 1280, 1352, 1440, 1600]) {
		await page.setViewportSize({ width, height: 900 });
		const overflows = await page.locator(".ts-stat-tile__value").evaluateAll((elements) =>
			elements
				.filter((el) => el.scrollWidth > el.clientWidth)
				.map((el) => ({
					text: el.textContent?.trim() ?? "",
					scrollWidth: el.scrollWidth,
					clientWidth: el.clientWidth,
				})),
		);
		expect(overflows, `Arabic StatTile values overflow at ${width}px`).toEqual([]);
	}
});

test("Arabic StatTile rolled values match static Intl visual digit order in RTL", async ({ page }) => {
	const ar = "ar-EG-u-nu-arab";
	const timeFmt = new Intl.DateTimeFormat(ar, {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
		timeZone: "UTC",
	});
	const numberFmt = new Intl.NumberFormat(ar) as Intl.NumberFormat & {
		formatRange(start: number, end: number): string;
	};
	const samples = [
		{ kind: "time", value: `بعد ${timeFmt.format(new Date("2026-01-01T01:00:00Z"))}` },
		{
			kind: "time-range",
			value: `${timeFmt.format(new Date("2026-01-01T06:00:00Z"))} – ${timeFmt.format(new Date("2026-01-01T08:00:00Z"))}`,
		},
		{ kind: "number-range", value: numberFmt.formatRange(100, 250) },
		{ kind: "currency", value: new Intl.NumberFormat(ar, { style: "currency", currency: "SAR" }).format(14820.5) },
		{ kind: "percent", value: new Intl.NumberFormat(ar, { style: "percent" }).format(0.43) },
		{ kind: "grouped", value: numberFmt.format(14820.5) },
	];

	const markup = samples
		.map(
			({ kind, value }) =>
				`<section data-sample="${kind}"><span class="static-ref">${value}</span>${renderToStaticMarkup(createElement(StatTile, { label: kind, value }))}</section>`,
		)
		.join("");

	await page.setContent(
		`<html lang="ar" dir="rtl" data-theme="light"><body style="margin:0"><main style="padding:24px">${markup}</main></body></html>`,
	);
	await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
	await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/motion.css", "utf8") });

	const results = await page.locator("section[data-sample]").evaluateAll((sections) => {
		function visualOrder(root: Element): string {
			const range = document.createRange();
			const items: Array<{ ch: string; x: number }> = [];
			function walk(node: Node) {
				if (node.nodeType === Node.TEXT_NODE) {
					const text = node.nodeValue ?? "";
					for (let i = 0; i < text.length; i++) {
						const ch = text[i] ?? "";
						if (/[\u200E\u200F\u061C]/.test(ch)) continue;
						range.setStart(node, i);
						range.setEnd(node, i + 1);
						const rect = range.getBoundingClientRect();
						items.push({ ch, x: Math.round(rect.left * 10) / 10 });
					}
					return;
				}
				if (!(node instanceof HTMLElement)) return;
				if (node.classList.contains("ts-motion-wheel")) {
					const reel = node.firstElementChild as HTMLElement | null;
					const index = Number(reel?.style.getPropertyValue("--motion-digit"));
					const glyph = reel?.children[index]?.textContent ?? "";
					const rect = node.getBoundingClientRect();
					items.push({ ch: glyph, x: Math.round(rect.left * 10) / 10 });
					return;
				}
				for (const child of node.childNodes) walk(child);
			}
			walk(root);
			items.sort((a, b) => a.x - b.x);
			return items.map((item) => item.ch).join("");
		}

		return sections.map((section) => {
			const kind = section.getAttribute("data-sample") ?? "";
			const staticRef = section.querySelector(".static-ref")!;
			const wheels = section.querySelector(".ts-motion-wheels")!;
			return {
				kind,
				expected: visualOrder(staticRef),
				actual: visualOrder(wheels),
			};
		});
	});

	for (const { kind, expected, actual } of results) {
		expect(actual, `RTL visual order for ${kind}`).toBe(expected);
	}
});
