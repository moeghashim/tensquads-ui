import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

const infiniteRunning = (element: Element) =>
	element
		.getAnimations({ subtree: true })
		.filter(
			(animation) =>
				animation.playState === "running" && animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY,
		).length;

test("SiteBuildMap steps through sections from props and announces each finished section", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const region = page.getByRole("region", { name: "Interactive site build map", exact: true });
	const map = region.locator('[data-slot="site-build-map"]');
	const slots = map.locator('[data-slot="site-build-map-slot"]');
	const chips = map.getByRole("list", { name: "Site sections" }).getByRole("listitem");
	const live = map.getByRole("status");

	await expect(map).toHaveAttribute("data-state", "queued");
	await expect(slots).toHaveCount(4);
	await expect(chips).toHaveCount(4);
	await expect(map.locator('[data-slot="site-build-map-page"]')).toHaveAttribute("aria-hidden", "true");
	await expect(live).toHaveText("");
	expect(await map.evaluate(infiniteRunning)).toBe(0);

	const next = region.getByRole("button", { name: "Next step", exact: true });
	await next.click();
	await expect(slots.nth(0)).toHaveAttribute("data-state", "building");
	await expect(chips.nth(0)).toContainText("Hero: Building");
	await expect(map.locator('[data-slot="site-build-map-status"]')).toHaveText("Placing the headline");
	await expect(live).toHaveText("");

	await next.click();
	await next.click();
	await expect(slots.nth(0)).toHaveAttribute("data-state", "done");
	await expect(chips.nth(0)).toContainText("Hero: Done");
	await expect(live).toHaveText("Hero: Done");

	for (let step = 0; step < 9; step++) await next.click();
	await expect(map).toHaveAttribute("data-state", "done");
	await expect(live).toHaveText("Hours & location: Done");
	await expect(map.locator('[data-slot="site-build-map-status"]')).toHaveText("Website ready to review");
	expect(await map.evaluate(infiniteRunning)).toBe(0);
});

test("SiteBuildMap stops the drop, the light and the pulse under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const region = page.getByRole("region", { name: "Interactive site build map", exact: true });
	const map = region.locator('[data-slot="site-build-map"]');
	await region.getByRole("button", { name: "Next step", exact: true }).click();
	await expect(map.locator('[data-slot="site-build-map-slot"]').first()).toHaveAttribute("data-state", "building");

	const building = page
		.getByRole("region", { name: "Section states", exact: true })
		.getByRole("figure", { name: "Building", exact: true })
		.locator('[data-slot="site-build-map"]');
	for (const target of [map, building]) {
		const names = await target.evaluate((element) => [
			...new Set(
				element.getAnimations({ subtree: true }).map((animation) => (animation as CSSAnimation).animationName),
			),
		]);
		expect(
			names.filter((name) => ["ts-sbm-drop", "ts-sbm-light", "ts-sbm-pulse", "ts-sbm-dot"].includes(name)),
		).toEqual([]);
		expect(await target.evaluate(infiniteRunning)).toBe(0);
	}
});

test("SiteBuildMap loops only in a panel with a building section", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const states = page.getByRole("region", { name: "Section states", exact: true });
	const panel = (name: string) =>
		states.getByRole("figure", { name, exact: true }).locator('[data-slot="site-build-map"]');

	await expect(panel("Building")).toHaveAttribute("data-state", "building");
	expect(await panel("Building").evaluate(infiniteRunning)).toBeGreaterThan(0);
	await expect(panel("Waiting")).toHaveAttribute("data-state", "queued");
	expect(await panel("Waiting").evaluate(infiniteRunning)).toBe(0);
	await expect(panel("Done")).toHaveAttribute("data-state", "done");
	expect(await panel("Done").evaluate(infiniteRunning)).toBe(0);
});

test("SiteBuildMap keeps every part inside its slot in a narrow container", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const figure = page.getByRole("figure", { name: "Narrow container", exact: true });
	const map = figure.locator('[data-slot="site-build-map"]');
	await expect(map).toHaveAttribute("data-state", "building");

	for (const width of ["232px", "250px"]) {
		await figure.evaluate((element, inlineSize) => {
			(element as HTMLElement).style.inlineSize = inlineSize;
		}, width);
		await expect
			.poll(() => map.evaluate((element) => Math.round(element.getBoundingClientRect().width)))
			.toBe(Number.parseInt(width, 10));

		const escapes = await map.evaluate((root) => {
			const inside = (inner: DOMRect, outer: DOMRect) =>
				inner.left >= outer.left - 0.5 &&
				inner.right <= outer.right + 0.5 &&
				inner.top >= outer.top - 0.5 &&
				inner.bottom <= outer.bottom + 0.5;
			const page = root.querySelector('[data-slot="site-build-map-page"]');
			if (!page) return ["no page"];
			const pageBox = page.getBoundingClientRect();
			const problems: string[] = [];
			const nav = root.querySelector(".ts-sbm__nav");
			const areas = [...(nav ? [nav] : []), ...root.querySelectorAll('[data-slot="site-build-map-slot"]')];
			for (const area of areas) {
				const areaBox = area.getBoundingClientRect();
				const name = area.getAttribute("data-section-id") ?? "nav";
				if (!inside(areaBox, pageBox)) problems.push(`${name} leaves the page`);
				for (const part of area.querySelectorAll(".ts-sbm__part")) {
					if (!inside(part.getBoundingClientRect(), areaBox)) problems.push(`${name} part leaves its slot`);
				}
			}
			const sheet = root.querySelector(".ts-sbm__sheet");
			if (sheet && !inside(pageBox, sheet.getBoundingClientRect())) problems.push("page leaves the sheet");
			return problems;
		});
		expect(escapes, `at ${width}`).toEqual([]);
	}
});
