import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StatTile } from "../packages/ui/src/react/StatTile/StatTile";

for (const locale of ["en", "ar"] as const) {
	for (const theme of ["light", "dark"] as const) {
		test(`StatTile values and trends stay separate in ${locale} ${theme}`, async ({ page }) => {
			const tiles = Array.from({ length: 6 }, (_, index) =>
				renderToStaticMarkup(
					createElement(StatTile, {
						label: locale === "ar" ? "الإيرادات" : "Revenue",
						value: locale === "ar" ? "٢٤٬٨٦٠" : "$14,568",
						unit: index % 2 === 0 ? (locale === "ar" ? "ر.س" : "SAR") : undefined,
						series: [3, 7, 4, 9],
					}),
				),
			).join("");
			await page.setContent(
				`<html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-theme="${theme}"><body><div class="ts-stat-grid">${tiles}</div></body></html>`,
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
				expect(
					await grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length),
				).toBe(columns);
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
	}
}

for (const locale of ["en", "ar"] as const) {
	for (const theme of ["light", "dark"] as const) {
		test(`StatTile row keeps equal heights, two-line label clamp, and unwrapped delta in ${locale} ${theme}`, async ({
			page,
		}) => {
			const tiles = [
				{
					label: locale === "ar" ? "الإيرادات" : "Revenue",
					value: locale === "ar" ? "٨٬٤٢٠" : "$8,420",
					delta: { text: locale === "ar" ? "+١٢٪" : "+12%", tone: "positive" as const },
					foot: locale === "ar" ? "مقارنة بالأسبوع الماضي" : "vs last week",
					series: [1, 3, 2, 5],
				},
				{
					label:
						locale === "ar"
							? "المهام المنجزة بواسطة الفرق خلال الأسبوع الحالي مع تفصيل طويل جدًا يتجاوز سطرين"
							: "Tasks completed by autonomous squads across all storefronts this week with an extra long label",
					value: locale === "ar" ? "١٨٦" : "186",
					delta: { text: locale === "ar" ? "-١ نقطة" : "-1 pt", tone: "negative" as const },
					foot: locale === "ar" ? "مقارنة بالأسبوع الماضي" : "vs last week",
					series: [5, 4, 3, 2],
				},
				{
					label: locale === "ar" ? "الساعات الموفرة" : "Hours saved",
					value: locale === "ar" ? "٣٤" : "34",
					unit: locale === "ar" ? "ساعة" : "hr",
					foot: locale === "ar" ? "تقديري هذا الأسبوع" : "Estimated this week",
					series: [2, 3, 4, 6],
				},
			]
				.map((props) => renderToStaticMarkup(createElement(StatTile, props)))
				.join("");
			await page.setContent(
				`<html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-theme="${theme}"><body><div class="ts-stat-grid">${tiles}</div></body></html>`,
			);
			await page.addStyleTag({ content: readFileSync("packages/ui/src/tokens/tokens.css", "utf8") });
			await page.addStyleTag({ content: readFileSync("packages/ui/src/styles/stat-tile.css", "utf8") });
			await page.setViewportSize({ width: 1180, height: 900 });
			const metrics = await page.locator(".ts-stat-tile").evaluateAll((elements) =>
				elements.map((tile) => {
					const label = tile.querySelector<HTMLElement>(".ts-stat-tile__label")!;
					const labelStyle = getComputedStyle(label);
					const delta = tile.querySelector<HTMLElement>(".ts-stat-tile__delta");
					const spark = tile.querySelector<SVGElement>(".ts-stat-tile__sparkline");
					return {
						height: tile.getBoundingClientRect().height,
						labelHeight: label.getBoundingClientRect().height,
						labelLineHeight: Number.parseFloat(labelStyle.lineHeight),
						deltaHeight: delta ? delta.getBoundingClientRect().height : null,
						deltaLineHeight: delta ? Number.parseFloat(getComputedStyle(delta).lineHeight) : null,
						sparkColor: spark ? getComputedStyle(spark).color : null,
					};
				}),
			);
			const expectedAccent = theme === "dark" ? "rgb(173, 123, 249)" : "rgb(128, 70, 217)";
			for (const item of metrics) {
				expect(item.height).toBeCloseTo(metrics[0]!.height, 0);
				expect(item.labelHeight).toBeLessThanOrEqual(item.labelLineHeight * 2 + 2);
				if (item.deltaHeight !== null && item.deltaLineHeight !== null) {
					expect(item.deltaHeight).toBeLessThanOrEqual(item.deltaLineHeight * 1.4);
				}
				expect(item.sparkColor).toBe(expectedAccent);
			}
		});
	}
}
