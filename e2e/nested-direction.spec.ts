import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewDirection } from "./helpers/preview";

// The preview page has one direction. The example block gets the other one.
async function openNested(page: Page, component: string, outer: PreviewDirection, inner: PreviewDirection) {
	await openPreview(page, { locale: "en", direction: outer, theme: "light" }, `/components/${component}`);
	const block = page.locator(".comp-stage-fit");
	await block.evaluate((element, dir) => element.setAttribute("dir", dir), inner);
	return block;
}

async function center(locator: Locator) {
	const box = await locator.boundingBox();
	if (!box) throw new Error("The element has no box");
	return box.x + box.width / 2;
}

// The distance between the two centres. A tab indicator is inset by the same space on both sides.
function onItem(indicator: Locator, item: Locator) {
	return async () => Math.abs((await center(indicator)) - (await center(item)));
}

for (const [outer, inner] of [
	["rtl", "ltr"],
	["ltr", "rtl"],
] as const) {
	test(`a ${inner} chart in a ${outer} page draws each value above its own place`, async ({ page }) => {
		const line = await openNested(page, "LineChart", outer, inner);
		// The marked day has a dot, placed from the inline start. The line must pass through it.
		const chart = line.locator('[data-slot="line-chart"]').first();
		const mark = chart.locator('.ts-line-chart__dot[data-series="0"][data-kind="mark"]').first();
		await expect
			.poll(async () => {
				const x = await chart.locator('[data-series="0"] .ts-line-chart__line').evaluate((path: SVGPathElement) => {
					const dot = path.closest(".ts-line-chart")!.querySelector<HTMLElement>('[data-kind="mark"]')!;
					const share = Number.parseFloat(dot.style.insetInlineStart) / 100;
					const points = path
						.getAttribute("d")!
						.slice(1)
						.split("L")
						.map((point) => point.split(" ").map(Number));
					const at = share * path.ownerSVGElement!.viewBox.baseVal.width;
					const [left, top] = points.reduce((best, next) =>
						Math.abs(next[0]! - at) < Math.abs(best[0]! - at) ? next : best,
					);
					return new DOMPoint(left, top).matrixTransform(path.getScreenCTM()!).x;
				});
				return Math.abs(x - (await center(mark)));
			})
			.toBeLessThan(1);
		await expectAccessible(page);

		const scatter = await openNested(page, "ScatterPlot", outer, inner);
		const points = scatter.locator(".ts-scatter-plot__point");
		await expect(points.first()).toBeVisible();
		await expect
			.poll(() =>
				points.evaluateAll(
					(elements, dir) =>
						Math.max(
							...elements.map((element) => {
								const point = element as HTMLElement;
								const plot = point.offsetParent!.getBoundingClientRect();
								const share = Number.parseFloat(point.style.getPropertyValue("--ts-scatter-x")) / 100;
								const place = dir === "rtl" ? plot.right - share * plot.width : plot.left + share * plot.width;
								const box = point.getBoundingClientRect();
								return Math.abs(box.left + box.width / 2 - place);
							}),
						),
					inner,
				),
			)
			.toBeLessThan(1);
		await expectAccessible(page);
	});

	test(`a ${inner} block in a ${outer} page keeps its own switch and launcher sides`, async ({ page }) => {
		const block = await openNested(page, "Switch", outer, inner);
		const track = block.getByRole("switch").first();
		await expect(track).toHaveAttribute("aria-checked", "true");
		const thumb = track.locator('[data-slot="switch-thumb"]');
		const side = async () => Math.sign((await center(thumb)) - (await center(track)));
		await expect.poll(side).toBe(inner === "ltr" ? 1 : -1);
		await track.click();
		await expect(track).toHaveAttribute("aria-checked", "false");
		await expect.poll(side).toBe(inner === "ltr" ? -1 : 1);

		await openNested(page, "ChatLauncher", outer, inner);
		const launcher = page.locator(".ts-chat-launcher").first();
		const half = (page.viewportSize()?.width ?? 0) / 2;
		await expect.poll(async () => Math.sign((await center(launcher)) - half)).toBe(inner === "ltr" ? 1 : -1);
	});

	test(`RunWaterfall keeps its last tick inside the ${inner} axis on a ${outer} page`, async ({ page }) => {
		const block = await openNested(page, "RunWaterfall", outer, inner);
		const axis = block.locator(".ts-wf-axis__ticks").first();
		const tick = axis.locator(".ts-wf-tick.is-last");
		await expect(tick).toBeVisible();
		const bounds = await axis.boundingBox();
		if (!bounds) throw new Error("The axis has no box");
		const x = await center(tick);
		expect(x).toBeGreaterThan(bounds.x);
		expect(x).toBeLessThan(bounds.x + bounds.width);
		expect(x > (await center(axis))).toBe(inner === "ltr");
	});

	test(`Rating fills the ${inner} start half of a star on a ${outer} page`, async ({ page }) => {
		const block = await openNested(page, "Rating", outer, inner);
		const fill = block.locator(".ts-rating__star-fill").first();
		await fill.scrollIntoViewIfNeeded();
		const hits = await fill.evaluate((star) => {
			star.closest("[inert]")?.removeAttribute("inert");
			const { x, y, width, height } = star.getBoundingClientRect();
			return [0.35, 0.65].map((fraction) =>
				document.elementsFromPoint(x + width * fraction, y + height / 2).some((node) => star.contains(node)),
			);
		});
		expect(hits).toEqual(inner === "ltr" ? [true, false] : [false, true]);
	});

	for (const { component, group, item, indicator } of [
		{ component: "SegmentedControl", group: "radiogroup", item: "radio", indicator: "segmented-control-indicator" },
		{ component: "Tabs", group: "tablist", item: "tab", indicator: "tabs-indicator" },
	] as const) {
		test(`${component} indicator follows a change from ${outer} to ${inner} in one block`, async ({ page }) => {
			await openPreview(page, { locale: "en", direction: outer, theme: "light" }, `/components/${component}`);
			const list = page.locator(".comp-stage-fit").getByRole(group).first();
			const first = list.getByRole(item).first();
			await first.click();
			const mark = list.locator(`[data-slot="${indicator}"]`);
			const rename = (label: string, dir: PreviewDirection) =>
				list.evaluate(
					(element, change) => {
						element.closest(".comp-stage-fit")?.setAttribute("dir", change.dir);
						for (const node of element.querySelectorAll(`[role="${change.item}"]`))
							node.textContent = change.label;
					},
					{ dir, label, item },
				);
			await rename("A long label", outer);
			await expect.poll(onItem(mark, first)).toBeLessThan(1);

			// As in a language switch: the direction and the label widths change at the same time.
			await rename("ab", inner);
			await expect.poll(onItem(mark, first)).toBeLessThan(1);
		});
	}
}
