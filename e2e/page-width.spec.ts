import { expect, test } from "@playwright/test";
import { filterRoutes, isAnyRouteSelected, isRoutePrefixSelected, isRouteSelected } from "./helpers/e2e-filters";
import { expectSharedInlineEdges, type InlineEdges, inlineEdges, openPreview } from "./helpers/preview";

const widths = [1440, 1024, 390] as const;

const state = { locale: "en", direction: "ltr", theme: "light" } as const;

for (const [group, matches] of [
	["component docs", (path: string) => path.startsWith("/components/")],
	["foundations and references", (path: string) => /^\/(foundations|reference)\//.test(path)],
	["top-level pages and demos", (path: string) => !/^\/(components|foundations|reference)\//.test(path)],
] as const) {
	test(`${group} use the shared inline edges in ltr`, async ({ page, request }) => {
		test.setTimeout(120_000);
		const index = await (await request.get("/llms.txt")).text();
		const paths = Array.from(index.matchAll(/^- \[[^\]]+\]\((https:\/\/[^)]+\.md)\): .+$/gm), ([, url]) => {
			const path = new URL(url).pathname;
			return path === "/index.md" ? "/" : path.slice(0, -3);
		}).filter(matches);
		expect(paths.length).toBeGreaterThan(0);
		const selectedPaths = filterRoutes(paths, (path) => path);
		test.skip(selectedPaths.length === 0, `No ${group} routes in E2E_ROUTES`);

		const height = 900;
		const expected = new Map<number, InlineEdges>();
		await openPreview(page, state, "/components");
		for (const width of widths) {
			await page.setViewportSize({ width, height });
			const catalog = page.getByRole("main");
			await expect(catalog).toBeVisible();
			await expect
				.poll(async () => {
					const edges = await inlineEdges(catalog);
					if (edges.start === edges.end) return false;
					expected.set(width, edges);
					return true;
				})
				.toBe(true);
		}

		for (const path of selectedPaths) {
			await openPreview(page, state, path);
			for (const width of widths) {
				await page.setViewportSize({ width, height });
				await expectSharedInlineEdges(page, path, width, state.direction, expected.get(width)!);
				if (width === 390) {
					expect(
						await page.evaluate(() => document.documentElement.scrollWidth),
						`Horizontal overflow on ${path}, ${width}px, ltr`,
					).toBeLessThanOrEqual(width);
				}
			}
		}
	});
}

test("header is 64px full width at every width and Menu opens site navigation below 1024px", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, state, "/templates");
	expect(await page.locator(".site-header").boundingBox()).toMatchObject({ x: 0, width: 1440, height: 64 });
	await expect(page.locator(".site-header").getByRole("button", { name: "Menu", exact: true })).toBeHidden();

	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, state, "/templates/team-board");
	expect(await page.locator(".site-header").boundingBox()).toMatchObject({ x: 0, width: 390, height: 64 });
	await expect(page.locator(".site-header").getByRole("button", { name: "Menu", exact: true })).toBeVisible();

	await openPreview(page, state, "/");
	expect(await page.locator(".site-header").boundingBox()).toMatchObject({ x: 0, width: 390, height: 64 });
	const menuButton = page.locator(".site-header").getByRole("button", { name: "Menu", exact: true });
	await expect(menuButton).toBeVisible();
	await menuButton.click();
	const drawer = page.getByRole("dialog", { name: "Primary navigation" });
	await expect(drawer).toBeVisible();
	const drawerNav = drawer.getByRole("navigation", { name: "Primary navigation" });
	await expect(drawerNav.getByRole("link", { name: "Templates", exact: true })).toBeVisible();
	await expect(drawerNav.getByRole("link", { name: "Components", exact: true })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(drawer).toHaveCount(0);
	await expect(menuButton).toBeFocused();
});

test("foundations article pages follow D50 edges at 1440, 1024 and 390px", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/foundations"), "No /foundations route in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, state, "/foundations/colour");
	expect(await page.locator(".site-header").boundingBox()).toMatchObject({ x: 0, width: 1440, height: 64 });
	expect(await page.locator(".sl-sidebar").boundingBox()).toMatchObject({ x: 0, width: 248 });
	expect(await page.getByRole("main").boundingBox()).toMatchObject({ x: 248, width: 952 });
	expect(await page.locator(".sl-rail").boundingBox()).toMatchObject({ x: 1200, width: 240 });

	await page.setViewportSize({ width: 1024, height: 900 });
	expect(await page.locator(".sl-sidebar").boundingBox()).toMatchObject({ x: 0, width: 248 });
	expect(await page.getByRole("main").boundingBox()).toMatchObject({ x: 248, width: 776 });
	await expect(page.locator(".sl-rail")).toBeHidden();
	await expect(page.locator(".sl-toc-inline")).toBeVisible();

	await page.setViewportSize({ width: 390, height: 844 });
	await expect(page.locator(".sl-sidebar")).toBeHidden();
	expect(await page.getByRole("main").boundingBox()).toMatchObject({ x: 0, width: 390 });
});

test("dashboards, chat and home span the full-width gutters without a site sidebar", async ({ page }) => {
	test.skip(
		!isAnyRouteSelected(["/", "/dashboards/home", "/dashboards/admin", "/chat"]),
		"No demo or home routes in E2E_ROUTES",
	);

	for (const path of ["/dashboards/home", "/dashboards/admin"] as const) {
		if (!isRouteSelected(path)) continue;
		await openPreview(page, state, path);
		await expect(page.locator(".sl-sidebar")).toHaveCount(0);
		await expect(page.locator(".sl-demo-intro h1")).toBeVisible();
		await expect(page.locator(".sl-demo-intro__actions a")).toHaveCount(3);

		for (const [width, gutter] of [
			[1440, 24],
			[1024, 24],
			[390, 16],
		] as const) {
			await page.setViewportSize({ width, height: 900 });
			const frameBox = await page.locator(".dashboard-window").boundingBox();
			expect(frameBox, `${path} frame at ${width}px`).not.toBeNull();
			expect(Math.round(frameBox!.x), `${path} frame x at ${width}px`).toBe(gutter);
			expect(Math.round(frameBox!.width), `${path} frame width at ${width}px`).toBe(width - gutter * 2);
		}
	}

	if (isRouteSelected("/")) {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, state, "/");
		await expect(page.locator(".sl-sidebar")).toHaveCount(0);
		const wallBox = await page.locator(".wall-wrap").boundingBox();
		expect(wallBox).not.toBeNull();
		expect(Math.round(wallBox!.x)).toBe(24);
		expect(Math.round(wallBox!.width)).toBe(1392);
		const leadBox = await page.locator(".home-hero__lead").boundingBox();
		expect(leadBox).not.toBeNull();
		expect(leadBox!.width).toBeLessThanOrEqual(760);
	}

	if (isRouteSelected("/chat")) {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, state, "/chat");
		await expect(page.locator(".sl-sidebar")).toHaveCount(0);
		const heroBox = await page.locator(".chat-hero").boundingBox();
		expect(heroBox).not.toBeNull();
		expect(Math.round(heroBox!.x)).toBe(24);
		expect(Math.round(heroBox!.width)).toBe(1392);
	}
});
