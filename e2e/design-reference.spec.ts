import { expect, test } from "@playwright/test";
import { pageDesigns, productScreens } from "../apps/preview/src/reference";
import { axeBuilder } from "./helpers/axe";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

for (const [path, name, selector, count] of [
	["/foundations/principles", "principles", ".reference-prose h2", 11],
	["/reference/screens", "screens", ".reference-screen-list li", 10],
	["/reference/pages", "page-designs", ".reference-page-card img", 1],
	["/reference/mascot-states", "mascot-states", ".squadmate-state-grid img", 130],
] as const) {
	test(`${name} renders expected structure`, async ({ page }) => {
		await openPreview(page, enLight, path);
		await expect(page.locator(selector)).toHaveCount(count);
		if (name === "page-designs") {
			for (const image of await page.locator(selector).all()) {
				await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
			}
		}
		if (name === "mascot-states") {
			const hero = page.getByRole("region", { name: "Meet the squad" });
			const back = hero.locator(".mascot-hero__row--back").getByRole("figure");
			const front = hero.locator(".mascot-hero__row--front").getByRole("figure");
			await expect(back).toHaveCount(6);
			await expect(front).toHaveCount(7);
			await expect(hero.locator(".ts-squadmate[data-animated] img")).toHaveCount(13);
			await expect(hero.locator(".mascot-hero__counts > span")).toHaveText([
				"13 squadmates",
				"10 states",
				"130 portraits",
			]);
			const firstX = (await back.first().boundingBox())?.x ?? 0;
			const lastX = (await back.last().boundingBox())?.x ?? 0;
			expect(lastX - firstX).toBeGreaterThan(0);

			const giza = back.first();
			const tag = giza.locator("figcaption");
			const petra = front.nth(3);
			await expect(petra).toHaveAccessibleName("Petra, Master");
			await giza.locator(".ts-squadmate").hover({ position: { x: 78, y: 36 } });
			await expect.poll(() => tag.evaluate((element) => element.checkVisibility({ checkOpacity: true }))).toBe(true);
			await hero.getByRole("heading").hover();
			await expect
				.poll(() => tag.evaluate((element) => element.checkVisibility({ checkOpacity: true })))
				.toBe(false);
			await page.keyboard.press("Tab");
			await giza.focus();
			await expect(giza).toBeFocused();
			await expect.poll(() => tag.evaluate((element) => element.checkVisibility({ checkOpacity: true }))).toBe(true);
			await page.keyboard.press("Tab");
			await expect(back.nth(1)).toBeFocused();

			const jump = hero.getByRole("link", { name: "Jump to the states" });
			await jump.focus();
			await page.keyboard.press("Enter");
			await expect(page.locator("#states")).toBeFocused();
		}
	});
}

test("mascot-states hero mirrors row order in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/reference/mascot-states");
	const hero = page.getByRole("region", { name: "تعرّف على الفريق" });
	const back = hero.locator(".mascot-hero__row--back").getByRole("figure");
	const firstX = (await back.first().boundingBox())?.x ?? 0;
	const lastX = (await back.last().boundingBox())?.x ?? 0;
	expect(firstX - lastX).toBeGreaterThan(0);
});

test("mascot state grids never leave a single card on the last row", async ({ page }) => {
	const widths = [390, 768, 1024, 1440] as const;
	const grids = [
		["/reference/mascot-states", ".reference-state-group:first-of-type .squadmate-state-grid figure"],
		["/foundations/mascots/motion", ".mascot-motion__states .mascot-motion__card"],
	] as const;

	for (const [path, selector] of grids) {
		await openPreview(page, enLight, path);
		for (const width of widths) {
			await page.setViewportSize({ width, height: 900 });
			const cards = page.locator(selector);
			await expect(cards).toHaveCount(10);
			const rowCounts = await cards.evaluateAll((elements) => {
				const rows = new Map<number, number>();
				for (const element of elements) {
					const top = Math.round(element.getBoundingClientRect().top);
					const key = [...rows.keys()].find((existing) => Math.abs(existing - top) <= 4) ?? top;
					rows.set(key, (rows.get(key) ?? 0) + 1);
				}
				return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, count]) => count);
			});
			expect(rowCounts.at(-1), `${path} at ${width}px had rows [${rowCounts.join(", ")}]`).toBeGreaterThan(1);
		}
	}
});

for (const [path, asset, innerText, name] of [
	["/reference/screens/main", "/design/screens/Main.dc.html", "Good morning, Moe", "screen-viewer"],
	[
		"/reference/pages/squadmates-sidebar",
		"/design/pages/squadmates-sidebar/sidebar.html",
		"Today",
		"sidebar-design-viewer",
	],
] as const) {
	test(`${name} loads iframe cleanly with no overflow and clean axe`, async ({ page }) => {
		await openPreview(page, enLight, path);
		const frame = page.locator("iframe");
		await expect(frame).toHaveAttribute("title", /\S+/);
		await expect(frame).toHaveAttribute("src", asset);
		await expect(frame.contentFrame().getByText(innerText, { exact: false }).first()).toBeVisible();
		await expect(page.locator(`.reference-viewer a[href="${asset}"]`)).toBeVisible();
		await expectNoHorizontalScroll(page);
		await expect.poll(async () => (await frame.boundingBox())?.width).toBeLessThan(390);
		// The design snapshots are preserved as supplied. Audit the documentation site and its viewer.
		expect((await axeBuilder(page).exclude("iframe").analyze()).violations).toEqual([]);
	});
}

test("the mascot hero hops every 420 ms and pauses when hidden or motion is reduced", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.addInitScript(() => {
		Object.defineProperty(document, "hidden", { configurable: true, value: false });
	});
	await page.clock.install();
	await openPreview(page, enLight, "/reference/mascot-states");
	const hero = page.getByRole("region", { name: "Meet the squad" });
	const hopping = hero.locator("[data-hopping]");
	await page.clock.runFor(840);
	await expect(hopping).toHaveCount(0);
	expect(await hero.evaluate((element) => element.getAnimations({ subtree: true }))).toEqual([]);

	await page.clock.pauseAt(new Date(Date.now() + 1_000));
	await hero.evaluate((element: HTMLElement) => {
		let starts = 0;
		element.dataset.hopStarts = "0";
		const observer = new MutationObserver((changes) => {
			starts += changes.filter(({ oldValue }) => oldValue === null).length;
			element.dataset.hopStarts = String(starts);
		});
		observer.observe(element, { subtree: true, attributeFilter: ["data-hopping"], attributeOldValue: true });
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		motion.addEventListener(
			"change",
			() => {
				element.dataset.motionChanged = "";
			},
			{ once: true },
		);
	});
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await expect(hero).toHaveAttribute("data-motion-changed", "");
	await page.clock.runFor(419);
	await expect(hero).toHaveAttribute("data-hop-starts", "0");
	await page.clock.runFor(1);
	await expect(hero).toHaveAttribute("data-hop-starts", "1");
	await expect(hopping).toHaveCount(1);
	await expect
		.poll(() =>
			hopping.evaluate(
				(element) => element.getAnimations().filter((animation) => animation.playState === "running").length,
			),
		)
		.toBe(1);
	await page.clock.runFor(420);
	await expect(hero).toHaveAttribute("data-hop-starts", "2");

	await page.evaluate(() => {
		Object.defineProperty(document, "hidden", { configurable: true, value: true });
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await page.clock.runFor(840);
	await expect(hero).toHaveAttribute("data-hop-starts", "2");
	await expect(hopping).toHaveCount(0);
	expect(await hero.evaluate((element) => element.getAnimations({ subtree: true }))).toEqual([]);
});

test("foundations links reach local references with the current locale and theme", async ({ page }) => {
	const state = enLight;
	const links = ["/foundations/principles", "/reference/screens", "/reference/pages", "/reference/mascot-states"];
	await openPreview(page, state, "/foundations");
	for (const link of links) {
		await expect(page.locator(`.design-reference-row a[href^="${link}"]`)).toHaveAttribute(
			"href",
			`${link}?locale=en&dir=ltr&theme=light`,
		);
	}
	await page.locator(".site-search-button").click();
	await page.getByRole("combobox").fill("screens");
	await page.getByRole("option", { name: "Product screens" }).click();
	await expect(page).toHaveURL(/\/reference\/screens\?locale=en&dir=ltr&theme=light$/);
});

test("foundations, reference and workflows pages use DocsLayout sidebars, rails and prose caps", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });

	await openPreview(page, enLight, "/foundations");
	await expect(page.locator('[data-layout="docs"]')).toHaveAttribute("data-layout-variant", "index");
	await expect(page.locator(".sl-rail")).toHaveCount(0);
	await expect(page.locator(".sl-sidebar").getByRole("link", { name: /^Foundations/ })).toHaveAttribute(
		"aria-current",
		"page",
	);

	await openPreview(page, enLight, "/foundations/colour");
	await expect(page.locator('[data-layout="docs"]')).toHaveAttribute("data-layout-variant", "article");
	await expect(page.locator(".sl-sidebar").getByRole("link", { name: "Colour", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);
	const rail = page.locator(".sl-rail");
	await expect(rail.getByRole("navigation", { name: "On this page" })).toBeVisible();
	await expect(rail.getByRole("link", { name: "Light and dark" })).toHaveAttribute("aria-current", "location");
	await expect(rail.getByRole("heading", { name: "Ask your agent" })).toBeVisible();
	const leadWidth = (await page.locator(".docs-page-head__lead").boundingBox())?.width ?? 0;
	const tableWidth = (await page.locator(".foundation-table").first().boundingBox())?.width ?? 0;
	expect(leadWidth).toBeLessThanOrEqual(760);
	expect(tableWidth).toBeGreaterThan(760);

	await page.setViewportSize({ width: 1024, height: 900 });
	await expect(rail).toBeHidden();
	const tocDisclosure = page.locator(".sl-toc-inline");
	await expect(tocDisclosure).toBeVisible();
	await tocDisclosure.locator("summary").click();
	await expect(tocDisclosure.getByRole("link", { name: "Primitive palette" })).toBeVisible();

	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, "/workflows");
	await expect(page.locator('[data-layout="docs"]')).toHaveAttribute("data-layout-variant", "index");
	await expect(page.locator(".sl-rail")).toHaveCount(0);
	await expect(page.locator(".sl-sidebar").getByRole("link", { name: "Workflows", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);

	await openPreview(page, enLight, "/reference/screens");
	await expect(page.locator('[data-layout="docs"]')).toHaveAttribute("data-layout-variant", "index");
	await expect(page.locator(".sl-rail")).toHaveCount(0);
	await expect(page.locator(".sl-sidebar").getByRole("link", { name: /^Product screens/ })).toHaveAttribute(
		"aria-current",
		"page",
	);

	await openPreview(page, enLight, "/reference/screens/main");
	await expect(page.locator('[data-layout="docs"]')).toHaveAttribute("data-layout-variant", "article");
	await expect(page.locator(".sl-rail")).toBeVisible();
	await expect(page.locator(".sl-sidebar").getByRole("link", { name: "Overview", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);
});

test("built reference assets preserve relative paths and content types", async ({ request }) => {
	const samples = [
		...productScreens.map(({ src }) => [src, "text/html"]),
		["/design/pages/squadmates-sidebar/sidebar.html", "text/html"],
		["/design/screens/support.js", "javascript"],
		["/design/screens/ds/agent-ui/tokens.json", "application/json"],
		["/design/mascots/avatars/petra-idle.svg", "image/svg+xml"],
		["/design/logo/favicon.svg", "image/svg+xml"],
		["/design/screens/Home.dc.html", "text/html"],
		["/design/pages/squadmates-sidebar/sidebar.png", "image/png"],
	];
	for (const [path, contentType] of samples) {
		const response = await request.get(path);
		expect(response.ok(), path).toBe(true);
		expect(response.headers()["content-type"], path).toContain(contentType);
		if (contentType !== "image/png") {
			expect(await response.text(), `Served reference output: ${path}`).not.toMatch(/\b10squads\.com\b/i);
		}
	}
});

test("reference catalogs feature the live homepage and omit the archived designs", async ({ page, request }) => {
	await openPreview(page, enLight, "/reference/screens");
	await expect(page.locator(".reference-screen-list a[href^='/reference/screens/home']")).toHaveCount(0);
	await openPreview(page, enLight, "/reference/pages");
	const homepage = page.locator(".reference-page-card").first();
	await expect(homepage.getByRole("heading", { name: "Homepage" })).toBeVisible();
	for (const [locale, href] of Object.entries({
		en: "https://tensquads-website.mohanadgh.workers.dev/",
		ar: "https://tensquads-website-ar.mohanadgh.workers.dev/",
	})) {
		const link = homepage.locator(`a[hreflang="${locale}"]`);
		await expect(link).toHaveAttribute("href", href);
		await expect(link).toHaveAttribute("target", "_blank");
	}
	await expect(page.locator("main a[href^='/reference/pages/home-v2']")).toHaveCount(0);
	for (const path of ["/reference/screens/home", "/reference/pages/home-v2", "/design/pages/home-v2/home.html"]) {
		expect((await request.get(path)).status(), path).toBe(404);
	}
});

test("D32 links avoid the legacy host across site and reference routes", async ({ page }) => {
	const paths = [
		"/",
		"/foundations",
		"/foundations/principles",
		"/reference/screens",
		"/reference/pages",
		"/reference/mascot-states",
		...productScreens.map(({ id }) => `/reference/screens/${id}`),
		...pageDesigns.map(({ id }) => `/reference/pages/${id}`),
	];
	for (const path of paths) {
		await openPreview(page, enLight, path);
		for (const frame of page.frames()) {
			await frame.waitForLoadState("domcontentloaded");
			const destinations = await frame.locator("[href], [src]").evaluateAll((elements) =>
				elements.flatMap((element) =>
					["href", "src"].flatMap((attribute) => {
						const value = element.getAttribute(attribute);
						return value ? [new URL(value, document.baseURI).href] : [];
					}),
				),
			);
			for (const destination of destinations) {
				expect(new URL(destination).hostname, `${path}: ${destination}`).not.toMatch(/(^|\.)10squads\.com$/i);
			}
		}
	}
});

test("the nested mascot motion page marks only its own sidebar link current", async ({ page }) => {
	await openPreview(page, enLight, "/foundations/mascots/motion");
	const sidebar = page.locator(".sl-sidebar");
	await expect(sidebar.locator('a[aria-current="page"]')).toHaveCount(1);
	await expect(sidebar.getByRole("link", { name: "Mascot motion", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);
	await expect(sidebar.getByRole("link", { name: "Mascots", exact: true })).not.toHaveAttribute("aria-current");
});

test("site header shows the doorway lockup and document links the app icon favicons", async ({ page, request }) => {
	await openPreview(page, enLight, "/");
	const brand = page.getByRole("banner").getByRole("link", { name: "Design system" });
	await expect(brand).toBeVisible();
	const markGroup = brand.locator(".site-brand__mark");
	await expect(markGroup).toHaveAttribute("dir", "ltr");
	const images = markGroup.locator("img");
	await expect(images).toHaveCount(2);
	await expect(images.first()).toHaveAttribute("alt", "");
	await expect(images.first()).toHaveAttribute("src", /wordmark/);
	for (const image of await images.all()) {
		await expect(image).toHaveAttribute("width", "492");
		await expect(image).toHaveAttribute("height", "112");
	}
	await expect(images.first()).toBeVisible();
	await expect.poll(() => images.first().evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
	await expect(images.nth(1)).toHaveAttribute("alt", "");
	await expect(images.nth(1)).toHaveAttribute("src", /wordmark-dark/);
	await expect(images.nth(1)).toBeHidden();

	const iconChecks = [
		['head link[rel="icon"][type="image/svg+xml"]', /favicon/],
		['head link[rel="icon"][type="image/png"][sizes="32x32"]', /favicon-32/],
		['head link[rel="icon"][type="image/png"][sizes="16x16"]', /favicon-16/],
		['head link[rel="apple-touch-icon"]', /apple-touch-icon/],
	] as const;
	for (const [selector, pattern] of iconChecks) {
		const link = page.locator(selector);
		await expect(link).toHaveAttribute("href", pattern);
		const href = await link.getAttribute("href");
		expect(href).toBeTruthy();
		const response = await request.get(href as string);
		expect(response.status(), selector).toBe(200);
	}
});

test("logo foundations page groups brand v2 assets and every download link returns 200", async ({ page, request }) => {
	await openPreview(page, enLight, "/foundations/logo");
	await expect(page.locator("main section h2")).toHaveText([
		"Doorway mark",
		"Lockup",
		"One colour",
		"App icon and favicons",
	]);
	const figures = page.locator(".foundation-assets figure");
	const expectedTiles = [
		["logo.svg", "light"],
		["logo-dark.svg", "dark"],
		["logo-512.png", "light"],
		["logo-dark-512.png", "dark"],
		["wordmark.svg", "light"],
		["wordmark-dark.svg", "dark"],
		["logo-mono.svg", "light"],
		["logo-mono-reversed.svg", "dark"],
		["wordmark-mono.svg", "light"],
		["wordmark-mono-reversed.svg", "dark"],
		["app-icon.svg", "light"],
		["app-icon-512.png", "light"],
		["favicon.svg", "light"],
		["favicon-32.png", "light"],
		["favicon-16.png", "light"],
		["apple-touch-icon.png", "light"],
	] as const;
	await expect(figures).toHaveCount(expectedTiles.length);

	for (const [file, expectedTheme] of expectedTiles) {
		const figure = figures.filter({ has: page.locator(`figcaption a[download="${file}"]`) });
		await expect(figure).toHaveCount(1);
		const link = figure.locator("figcaption a[download]");
		const href = await link.getAttribute("href");
		expect(href).toBeTruthy();
		await expect(figure.locator(".foundation-assets__image")).toHaveAttribute("data-theme", expectedTheme);
		const img = figure.locator("img");
		await img.scrollIntoViewIfNeeded();
		await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
		const response = await request.get(href as string);
		expect(response.status(), file).toBe(200);
	}
});

test("mascots foundations page loads all 13 v2 WebP portraits with reserved dimensions", async ({ page }) => {
	await openPreview(page, enLight, "/foundations/mascots");
	const cards = page.locator(".foundation-mascot");
	await expect(cards).toHaveCount(13);

	for (const card of await cards.all()) {
		const portrait = card.locator(":scope > img");
		await portrait.scrollIntoViewIfNeeded();
		await expect(portrait).toHaveAttribute("alt", "");
		await expect(portrait).toHaveAttribute("src", /-640.*\.webp$/);
		await expect(portrait).toHaveAttribute("srcset", /320w.*640w/);
		await expect(portrait).toHaveAttribute("sizes", "160px");
		await expect(portrait).toHaveAttribute("width", /^\d+$/);
		await expect(portrait).toHaveAttribute("height", /^\d+$/);
		await expect(portrait).toHaveAttribute("loading", "lazy");
		await expect(portrait).toHaveAttribute("decoding", "async");
		await expect.poll(() => portrait.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
	}

	const firstDisclosure = cards.first().locator("details.foundation-disclosure");
	await firstDisclosure.locator("summary").click();
	await expect(firstDisclosure.locator(".squadmate-state-grid img")).toHaveCount(10);
});
