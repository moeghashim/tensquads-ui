import { expect, type Locator, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const route = "/components/LineChart";

async function expectLineStart(plot: Locator, direction: string) {
	await expect
		.poll(() =>
			plot.evaluate((element, dir) => {
				const line = element.querySelector<SVGPathElement>(".ts-line-chart__line")!;
				const start = line.getPointAtLength(0).matrixTransform(line.getScreenCTM()!);
				const bounds = element.getBoundingClientRect();
				return Math.abs(start.x - (dir === "rtl" ? bounds.right : bounds.left));
			}, direction),
		)
		.toBeLessThan(1);
}

/** The smallest space between two time labels of one chart, in pixels. */
const labelSpace = (chart: Locator) =>
	chart.locator(".ts-line-chart__times > span[data-placed]").evaluateAll((labels) => {
		if (labels.length < 2 || labels.some((label) => label.scrollWidth > label.clientWidth)) return 0;
		const boxes = labels.map((label) => label.getBoundingClientRect()).sort((a, b) => a.left - b.left);
		return Math.min(...boxes.slice(1).map((box, index) => box.left - boxes[index]!.right));
	});

test("LineChart reads out a value by pointer and keyboard", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
	const chat = page.locator(".line-chart-preview__chat");
	const plot = chat.getByRole("slider", { name: "Sales by day in SAR" });
	await plot.scrollIntoViewIfNeeded();
	const box = chat.locator(".ts-line-chart__box");
	await expect(box).toHaveCount(0);

	const area = (await plot.boundingBox())!;
	await page.mouse.move(area.x + (area.width * 24) / 30, area.y + area.height / 2);
	await expect(box).toBeVisible();
	await expect(box).toContainText("1,960");
	await expect(plot).toHaveAttribute("aria-valuetext", "25: This month 1,960, Last month 930");
	const chart = (await chat.locator('[data-slot="line-chart"]').boundingBox())!;
	for (const fraction of [0, 0.5, 1]) {
		await page.mouse.move(area.x + Math.min(area.width - 1, area.width * fraction), area.y + area.height / 2);
		const readout = (await box.boundingBox())!;
		expect(readout.x).toBeGreaterThanOrEqual(chart.x);
		expect(readout.x + readout.width).toBeLessThanOrEqual(chart.x + chart.width);
	}
	await expect(box).toContainText("No data");
	await page.mouse.move(area.x, area.y - 40);
	await expect(box).toHaveCount(0);

	await plot.focus();
	await page.keyboard.press("Home");
	await expect(plot).toHaveAttribute("aria-valuetext", "1: This month 900, Last month 960");
	await page.keyboard.press("ArrowRight");
	await expect(plot).toHaveAttribute("aria-valuenow", "1");
	await page.keyboard.press("PageUp");
	await expect(plot).toHaveAttribute("aria-valuenow", "4");
	await page.keyboard.press("End");
	await expect(plot).toHaveAttribute("aria-valuetext", "31: This month No data, Last month No data");
	await expect(box).toBeVisible();
	await expect(plot).toBeFocused();
	expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
	await page.keyboard.press("Tab");
	await expect(box).toHaveCount(0);
});

test("LineChart time labels never touch and the page never scrolls sideways", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
	const charts = page.locator('.line-chart-preview [data-slot="line-chart"]');
	await expect(charts).toHaveCount(6);
	for (const width of [1440, 390, 320]) {
		await page.setViewportSize({ width, height: 900 });
		for (const chart of await charts.all()) {
			await chart.scrollIntoViewIfNeeded();
			await expect.poll(() => labelSpace(chart), { message: `${width}px` }).toBeGreaterThan(0);
		}
		await expectNoHorizontalScroll(page);
		expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
	}
});

// أ١٠ to أ١٧ are as long as أ٢٦ in characters and narrower as drawn.
test("LineChart cuts no time label when labels of one length differ in width", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, route);
	const chart = page
		.locator('.line-chart-preview [data-slot="line-chart"]')
		.filter({ has: page.getByRole("slider", { name: "التقييم في نصف سنة" }) });
	await chart.scrollIntoViewIfNeeded();
	await page.evaluate(() => document.fonts.ready);
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await expect
			.poll(
				() =>
					chart.evaluate((element) => {
						const bounds = element.getBoundingClientRect();
						const labels = [...element.querySelectorAll(".ts-line-chart__times > span[data-placed]")];
						return {
							last: labels.at(-1)?.textContent,
							cut: labels.some((label) => label.scrollWidth > label.clientWidth),
							inside: labels.every((label) => {
								const box = label.getBoundingClientRect();
								return (
									box.left >= bounds.left - 1 &&
									box.right <= bounds.right + 1 &&
									box.top >= bounds.top - 1 &&
									box.bottom <= bounds.bottom + 1
								);
							}),
						};
					}),
				{ message: `${width}px` },
			)
			.toEqual({ last: "أ٢٦", cut: false, inside: true });
	}
	expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
});

test("LineChart shows a tapped value and lets a swipe scroll the page", async ({ browser, baseURL }) => {
	const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
	const page = await context.newPage();
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
	const chat = page.locator(".line-chart-preview__chat");
	const plot = chat.getByRole("slider", { name: "Sales by day in SAR" });
	await plot.evaluate((element) => element.scrollIntoView({ block: "center" }));
	const area = (await plot.boundingBox())!;
	await page.touchscreen.tap(area.x + 1, area.y + area.height / 2);
	await expect(plot).toHaveAttribute("aria-valuenow", "0");
	await expect(chat.locator(".ts-line-chart__box")).toBeVisible();
	expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
	await page.touchscreen.tap(area.x + 1, area.y - 40);
	await expect(chat.locator(".ts-line-chart__box")).toHaveCount(0);

	const top = () => plot.evaluate((element) => element.getBoundingClientRect().top);
	const before = await top();
	const session = await context.newCDPSession(page);
	const x = area.x + area.width / 2;
	const y = before + area.height / 2;
	await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
	await expect(chat.locator(".ts-line-chart__box")).toBeVisible();
	for (const distance of [50, 100, 150, 200]) {
		await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - distance }] });
	}
	await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	await expect.poll(top).toBeLessThan(before);
	await expect(chat.locator(".ts-line-chart__box")).toHaveCount(0);
	await context.close();
});

test("LineChart time runs from the right in RTL and the arrow keys follow", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, route);
	const chat = page.locator(".line-chart-preview__chat");
	const plot = chat.getByRole("slider", { name: "المبيعات اليومية بالريال" });
	await plot.scrollIntoViewIfNeeded();
	const area = (await plot.boundingBox())!;
	await page.mouse.move(area.x + area.width - 1, area.y + area.height / 2);
	await expect(plot).toHaveAttribute("aria-valuenow", "0");

	const times = chat.locator(".ts-line-chart__times > span");
	await expect.poll(async () => (await times.first().boundingBox())!.x).toBeGreaterThan(area.x + area.width / 2);
	await plot.focus();
	await page.keyboard.press("ArrowLeft");
	await expect(plot).toHaveAttribute("aria-valuenow", "1");
	await page.keyboard.press("ArrowRight");
	await expect(plot).toHaveAttribute("aria-valuenow", "0");
	const chart = chat.locator('[data-slot="line-chart"]');
	await expect(times.first()).toHaveAttribute("data-placed", "");
	for (const direction of ["ltr", "rtl"]) {
		await chart.evaluate((element, dir) => element.setAttribute("dir", dir), direction);
		await expectLineStart(plot, direction);
		await page.keyboard.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
		await expect(plot).toHaveAttribute("aria-valuenow", "1");
		await page.keyboard.press("Home");
	}
	expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
});

test("LineChart keeps day one at inline start when dir changes", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
	const chat = page.locator(".line-chart-preview__chat");
	const plot = chat.getByRole("slider", { name: "Sales by day in SAR" });
	await plot.scrollIntoViewIfNeeded();
	const first = chat.locator(".ts-line-chart__times > span[data-placed]").first();
	await expect(first).toHaveText("1");
	const cursor = plot.locator('.ts-line-chart__dot[data-kind="cursor"][data-series="0"]');
	for (const direction of ["ltr", "rtl", "ltr"]) {
		await chat.locator('[data-slot="line-chart"]').evaluate((element: HTMLElement, dir) => {
			element.dir = dir;
		}, direction);
		await expectLineStart(plot, direction);
		const area = (await plot.boundingBox())!;
		const start = direction === "rtl" ? area.x + area.width : area.x;
		const label = (await first.boundingBox())!;
		expect(Math.abs(label.x + label.width / 2 - start)).toBeLessThan(1);
		await page.mouse.move(start + (direction === "rtl" ? -1 : 1), area.y + area.height / 2);
		await expect(plot).toHaveAttribute("aria-valuetext", "1: This month 900, Last month 960");
		const dot = (await cursor.boundingBox())!;
		expect(Math.abs(dot.x + dot.width / 2 - start)).toBeLessThan(1);
	}
	expect((await axeBuilder(page).include("main").analyze()).violations).toEqual([]);
});
