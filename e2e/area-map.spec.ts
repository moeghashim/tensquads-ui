import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

type GetContext = (this: HTMLCanvasElement, type: string, ...args: unknown[]) => unknown;

const EN = { locale: "en", direction: "ltr", theme: "light" } as const;

/** Answers the map requests from a small local fixture: a TileJSON document, and empty tiles and glyphs. */
async function streetFixture(page: Page, tileStatus: () => number | Promise<number> = () => 200) {
	const served: string[] = [];
	await page.context().route("https://tiles.openfreemap.org/**", async (route) => {
		const { pathname } = new URL(route.request().url());
		served.push(pathname);
		if (pathname === "/planet") {
			await route.fulfill({
				json: {
					tilejson: "3.0.0",
					tiles: ["https://tiles.openfreemap.org/fixture/{z}/{x}/{y}.pbf"],
					minzoom: 0,
					maxzoom: 14,
				},
				headers: { "access-control-allow-origin": "*" },
			});
			return;
		}
		await route.fulfill({
			status: pathname.startsWith("/fixture/") ? await tileStatus() : 200,
			body: "",
			contentType: "application/x-protobuf",
			headers: { "access-control-allow-origin": "*" },
		});
	});
	return served;
}

const demoMap = (page: Page) => page.locator(".area-demo [data-slot=area-map]");
const pin = (page: Page, name: string) => demoMap(page).getByRole("button", { name, exact: true });

/** Reduced motion shows every place at once. The test of the intro turns the motion on. */
async function openDemo(page: Page, state: Parameters<typeof openPreview>[1] = EN, motion = false) {
	if (!motion) await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, state, "/components/AreaMap");
	await demoMap(page).scrollIntoViewIfNeeded();
}

test("AreaMap selects, highlights, shows the gap, moves and returns to the start", async ({ page }) => {
	const served = await streetFixture(page);
	const errors: string[] = [];
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	page.on("pageerror", (error) => errors.push(error.message));
	const worker = page.waitForResponse((response) => /maplibre-worker.*\.mjs/.test(response.url()));
	await openDemo(page);
	const map = demoMap(page);

	expect((await worker).status()).toBe(200);
	await expect(map).toHaveAttribute("data-streets", "ready");
	expect(served).toContain("/planet");
	await expect(map.getByRole("status")).toHaveText("6 competitors within 2 km");
	await expect(pin(page, "1, Griddle & Co.")).toHaveAttribute("aria-pressed", "true");

	// One tab stop, arrows in number order, Enter selects.
	await pin(page, "1, Griddle & Co.").focus();
	await page.keyboard.press("ArrowRight");
	await expect(pin(page, "2, Olaya Smash House")).toBeFocused();
	await expect(pin(page, "2, Olaya Smash House")).toHaveAttribute("aria-pressed", "false");
	await page.keyboard.press("Enter");
	await expect(pin(page, "2, Olaya Smash House")).toHaveAttribute("aria-pressed", "true");
	await expect(map.getByText("0.7 km away")).toBeVisible();
	await page.keyboard.press("End");
	await expect(pin(page, "6, Cedar Patty")).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(map.locator("[data-slot=area-map-pin]:focus")).toHaveCount(0);

	await page.getByRole("button", { name: "Only the ones open after midnight" }).click();
	await expect(pin(page, "3, Stack & Bun, dimmed")).toHaveAttribute("data-dimmed", "");
	await expect(pin(page, "5, Lane 9 Burgers, dimmed")).toBeVisible();
	await expect(map.getByRole("status")).toHaveText("4 open after midnight");
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);

	await page.getByRole("button", { name: "Where is the gap?" }).click();
	await expect(map.getByText("Gap", { exact: true })).toBeVisible();
	await expect(map.getByRole("status")).toHaveText("Gap: east side");
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);

	const stage = map.locator("[data-slot=area-map-canvas]");
	await expect(stage).toHaveAttribute("data-zoom", "1");
	await map.getByRole("button", { name: "Zoom in" }).click();
	await expect(stage).toHaveAttribute("data-zoom", "2");
	await map.getByRole("button", { name: "Back to the start" }).click();
	await expect(stage).toHaveAttribute("data-zoom", "1");
	await expect(stage).not.toHaveAttribute("data-moved");
	await map.getByRole("button", { name: "Zoom out" }).press("Enter");
	await expect(stage).toHaveAttribute("data-zoom", "0.5");
	await map.getByRole("button", { name: "Back to the start" }).press("Enter");
	await expect(stage).toHaveAttribute("data-zoom", "1");

	// A mouse drags the map, and a wheel scrolls the page.
	const box = (await stage.boundingBox())!;
	await page.mouse.move(box.x + 40, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + 140, box.y + box.height / 2 + 30, { steps: 4 });
	await page.mouse.up();
	await expect(stage).toHaveAttribute("data-moved", "");
	const before = await page.evaluate(() => scrollY);
	await page.mouse.wheel(0, 200);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
	await expect(stage).toHaveAttribute("data-zoom", "1");

	await expectNoHorizontalScroll(page);
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
	expect(errors).toEqual([]);
});

test("AreaMap shows the same map on a plain ground without WebGL, with reduced motion", async ({ page }) => {
	await page.addInitScript(() => {
		const original = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
			return type.startsWith("webgl") ? null : (original as GetContext).call(this, type, ...args);
		} as typeof original;
	});
	const requests: string[] = [];
	page.on("request", (request) => {
		if (request.url().includes("openfreemap") || request.url().includes("maplibre")) requests.push(request.url());
	});
	const errors: string[] = [];
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	await openDemo(page);
	const map = demoMap(page);

	await expect(map).toHaveAttribute("data-streets", "plain");
	// Reduced motion shows the end state, with no step of the intro.
	await expect(map).not.toHaveAttribute("data-motion");
	await expect(map.getByRole("status")).toHaveText("6 competitors within 2 km");
	await expect(map.locator("[data-slot=area-map-pin]")).toHaveCount(6);
	await expect(map.getByText("Your spot")).toBeVisible();
	await expect(map.getByRole("link", { name: "OpenStreetMap" })).toBeVisible();
	await expect(map.getByRole("button", { name: "Zoom in" })).toHaveCount(0);
	await pin(page, "4, Copper Grill").click();
	await expect(pin(page, "4, Copper Grill")).toHaveAttribute("aria-pressed", "true");
	expect(requests.filter((url) => url.includes("openfreemap") || /maplibre-gl.*\.js/.test(url))).toEqual([]);
	expect(errors).toEqual([]);

	await page.setViewportSize({ width: 320, height: 800 });
	await expectNoHorizontalScroll(page);
	await expect(map.getByRole("link", { name: "OpenStreetMap" })).toBeInViewport();
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
});

test("AreaMap requests no tiles when the spot changes and the source becomes null", async ({ page }, info) => {
	const previewRequire = createRequire(new URL("../apps/preview/package.json", import.meta.url));
	const { createServer } = await import(pathToFileURL(previewRequire.resolve("vite")).href);
	const server = await createServer({
		configFile: false,
		root: fileURLToPath(new URL("./fixtures/area-map", import.meta.url)),
		cacheDir: info.outputPath("vite-cache"),
		server: { host: "127.0.0.1", port: 0, fs: { allow: [process.cwd()] } },
	});
	try {
		await server.listen();
		const served = await streetFixture(page);
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto(server.resolvedUrls.local[0]);
		const map = page.getByRole("region");
		await expect(map).toHaveAttribute("data-streets", "ready");
		await expect(map.getByText("Riyadh")).toBeVisible();
		expect(served.some((path) => path.startsWith("/fixture/"))).toBe(true);
		served.length = 0;
		await page.getByRole("button", { name: "Show London without streets" }).click();
		await expect(map).toHaveAttribute("data-streets", "plain");
		await expect(map.getByText("London")).toBeVisible();
		await expect(map.locator("canvas")).toHaveCount(0);
		expect((await axeBuilder(page).analyze()).violations).toEqual([]);
		expect(served).toEqual([]);
	} finally {
		await server.close();
	}
});

test("AreaMap shows the plain ground when the source fails", async ({ page }) => {
	await page.context().route("https://tiles.openfreemap.org/**", (route) => route.fulfill({ status: 503, body: "" }));
	const thrown: string[] = [];
	page.on("pageerror", (error) => thrown.push(error.message));
	await openDemo(page);
	const map = demoMap(page);

	await expect(map).toHaveAttribute("data-streets", "plain");
	await expect(map.locator("[data-slot=area-map-pin]")).toHaveCount(6);
	await expect(map.getByRole("button", { name: "Zoom in" })).toHaveCount(0);
	await expect(map.locator("canvas")).toHaveCount(0);
	expect(thrown).toEqual([]);
});

test("AreaMap falls back when every street tile fails after TileJSON loads", async ({ page }) => {
	const served = await streetFixture(page, () => 503);
	await openDemo(page);
	const map = demoMap(page);
	await expect(map).toHaveAttribute("data-streets", "plain");
	expect(served.some((path) => path.startsWith("/fixture/"))).toBe(true);
	await expect(map.getByRole("button", { name: "Zoom in" })).toHaveCount(0);
	await expect(map.locator("canvas")).toHaveCount(0);
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
});

test("AreaMap keeps streets after one missing tile and a later outage", async ({ page }) => {
	let requests = 0;
	const outage = Promise.withResolvers<number>();
	let offline = false;
	const served = await streetFixture(page, () => {
		requests += 1;
		if (offline) return outage.promise;
		return requests === 1 ? 503 : 200;
	});
	await openDemo(page);
	const map = demoMap(page);
	await expect(map).toHaveAttribute("data-streets", "ready");
	expect(requests).toBeGreaterThan(1);
	const sources = () => served.filter((path) => path === "/planet").length;
	const initial = sources();
	offline = true;
	const before = requests;
	await map.getByRole("button", { name: "Zoom in" }).click();
	await expect.poll(() => requests).toBeGreaterThan(before);
	await page.getByRole("banner").getByRole("radio", { name: "Dark" }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	outage.resolve(503);
	await expect(map.locator("[data-slot=area-map-canvas]")).toHaveAttribute("data-zoom", "2");
	await expect(map).toHaveAttribute("data-streets", "ready");
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
	expect(sources()).toBe(initial);
});

test("AreaMap in the gallery counts the pins as they land, and opens the closest one last", async ({ page }) => {
	await page.addInitScript(() => {
		const log = { steps: [] as string[], early: null as boolean | null };
		Object.assign(window, { intro: log });
		new MutationObserver(() => {
			const map = document.querySelector(".area-demo [data-slot=area-map]");
			const status = map?.querySelector('[role="status"]')?.textContent;
			if (!map || !status) return;
			const pins = [...map.querySelectorAll("[data-slot=area-map-pin]")];
			const count = /found (\d)/.exec(status)?.[1] ?? (status.includes("looking") ? "0" : "6");
			const step = `${count}:${pins.length}`;
			if (log.steps.at(-1) !== step) log.steps.push(step);
			if (log.early === null && map.querySelector('[aria-pressed="true"]')) {
				log.early = pins.some((pin) =>
					pin
						.getAnimations()
						.some((a) => (a as CSSAnimation).animationName === "ts-area-map-land" && a.playState !== "finished"),
				);
			}
		}).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
	});
	await streetFixture(page);
	await openDemo(page, EN, true);
	const map = demoMap(page);
	const pins = map.locator("[data-slot=area-map-pin]");

	await expect(map).toHaveAttribute("data-motion", "play");
	await expect(pins).not.toHaveCount(0);
	await expect(pins).toHaveCount(6);
	await expect(pin(page, "1, Griddle & Co.")).toHaveAttribute("aria-pressed", "true");

	const { steps, early } = await page.evaluate(
		() => (window as unknown as { intro: { steps: string[]; early: boolean | null } }).intro,
	);
	// The server HTML shows all six. Then the search starts from none.
	expect(steps.slice(steps.indexOf("0:0"))).toEqual(["0:0", "1:1", "2:2", "3:3", "4:4", "5:5", "6:6"]);
	expect(early).toBe(false);
});

test("AreaMap keeps its zoom, position and selection over a change of theme and language", async ({ page }) => {
	await streetFixture(page);
	await openDemo(page);
	const map = demoMap(page);
	const stage = map.locator("[data-slot=area-map-canvas]");
	await expect(map).toHaveAttribute("data-streets", "ready");
	await pin(page, "4, Copper Grill").click();
	await map.getByRole("button", { name: "Zoom in" }).click();
	await expect(stage).toHaveAttribute("data-zoom", "2");

	// The place of the selected pin on the map.
	const offset = () =>
		stage.evaluate((node) => {
			const pin = node.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
			const box = node.getBoundingClientRect();
			return [Math.round(pin.x - box.x), Math.round(pin.y - box.y)];
		});
	const before = await offset();

	await page.getByRole("banner").getByRole("radio", { name: "Dark" }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect(stage).toHaveAttribute("data-zoom", "2");
	await expect.poll(offset).toEqual(before);

	await page.getByRole("banner").getByRole("button", { name: "العربية", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await expect(stage).toHaveAttribute("data-zoom", "2");
	await expect(pin(page, "٤، كوبر غريل")).toHaveAttribute("aria-pressed", "true");
	await expect.poll(offset).toEqual(before);
});

test("AreaMap does not mirror in Arabic", async ({ page }) => {
	await streetFixture(page);
	await openDemo(page, { locale: "ar", direction: "rtl", theme: "light" });
	const map = demoMap(page);
	await expect(map.locator("[data-slot=area-map-pin]")).toHaveCount(6);
	await expect(map).toHaveAttribute("data-streets", "ready");

	const centerX = async (locator: ReturnType<Page["locator"]>) => {
		const box = (await locator.boundingBox())!;
		return box.x + box.width / 2;
	};
	const spot = map.locator("[data-slot=area-map-spot]");
	// Griddle & Co. is west of the spot, and Olaya Smash House is east of it.
	await expect.poll(async () => (await centerX(pin(page, "١، غريدل آند كو"))) - (await centerX(spot))).toBeLessThan(0);
	await expect
		.poll(async () => (await centerX(pin(page, "٢، بيت سماش العليا"))) - (await centerX(spot)))
		.toBeGreaterThan(0);
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
});

test("AreaMap returns to plain ground when the browser loses its WebGL context", async ({ page }) => {
	await streetFixture(page);
	await openDemo(page);
	const map = demoMap(page);
	await expect(map).toHaveAttribute("data-streets", "ready");
	await map.getByRole("button", { name: "Zoom in" }).click();
	const stage = map.locator("[data-slot=area-map-canvas]");
	await expect(stage).toHaveAttribute("data-zoom", "2");
	const focused = pin(page, "1, Griddle & Co.");
	await focused.focus();
	await map.locator(".ts-area-map__streets canvas").evaluate((canvas: HTMLCanvasElement) => {
		canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext();
	});
	await expect(map).toHaveAttribute("data-streets", "plain");
	await expect(map.locator("canvas")).toHaveCount(0);
	await expect(map.getByRole("button", { name: "Zoom in" })).toHaveCount(0);
	await expect(stage).toHaveAttribute("data-zoom", "1");
	await expect(focused).toBeFocused();
	await expect(focused).toBeInViewport();
	await expect(map.getByRole("link", { name: "OpenStreetMap" })).toBeVisible();
	expect((await axeBuilder(page).include(".area-demo").analyze()).violations).toEqual([]);
});

test("AreaMap leaves no WebGL context behind after ten mounts", async ({ page }) => {
	await page.addInitScript(() => {
		const contexts: WebGL2RenderingContext[] = [];
		Object.assign(window, { contexts });
		const original = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
			const context = (original as GetContext).call(this, type, ...args);
			if (type === "webgl2" && context && !contexts.includes(context)) contexts.push(context);
			return context;
		} as typeof original;
	});
	await streetFixture(page);
	await openDemo(page);
	const counts = () =>
		page.evaluate(() => {
			const { contexts } = window as unknown as { contexts: WebGL2RenderingContext[] };
			return { made: contexts.length, live: contexts.filter((context) => !context.isContextLost()).length };
		});
	for (let mount = 0; mount < 10; mount += 1) {
		await expect(demoMap(page)).toHaveAttribute("data-streets", "ready");
		await page.getByRole("button", { name: "Play again" }).click();
	}
	await expect(demoMap(page)).toHaveAttribute("data-streets", "ready");
	const { made, live } = await counts();
	expect(made).toBeGreaterThanOrEqual(11);
	// The demo map, and the OpenUI map below it when it is near the viewport.
	expect(live).toBeLessThanOrEqual(2);
});

test("AreaMap takes two fingers, and shows a hint for a sideways finger", async ({ browser, baseURL }) => {
	const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
	const page = await context.newPage();
	await streetFixture(page);
	await openDemo(page);
	const map = demoMap(page);
	await expect(map).toHaveAttribute("data-streets", "ready");

	const touch = (points: { x: number; y: number }[][]) =>
		map.locator("[data-slot=area-map-canvas]").evaluate((stage, frames) => {
			const rect = stage.getBoundingClientRect();
			const results: boolean[] = [];
			frames.forEach((frame, index) => {
				const touches = frame.map(
					(point, identifier) =>
						new Touch({ identifier, target: stage, clientX: rect.x + point.x, clientY: rect.y + point.y }),
				);
				const event = new TouchEvent(index === 0 ? "touchstart" : "touchmove", {
					touches,
					bubbles: true,
					cancelable: true,
				});
				stage.dispatchEvent(event);
				results.push(event.defaultPrevented);
			});
			stage.dispatchEvent(new TouchEvent("touchend", { touches: [], bubbles: true }));
			return results;
		}, points);

	// One finger scrolls the page: the map never takes the move. A vertical scroll shows nothing.
	const hint = map.getByText("Use two fingers to move the map");
	expect(await touch([[{ x: 100, y: 100 }], [{ x: 110, y: 180 }]])).toEqual([false, false]);
	await expect(hint).not.toHaveAttribute("data-show");
	// A finger that starts sideways tries to move the map.
	expect(await touch([[{ x: 100, y: 100 }], [{ x: 180, y: 110 }]])).toEqual([false, false]);
	await expect(hint).toHaveAttribute("data-show", "");
	await expect(map.locator("[data-slot=area-map-canvas]")).not.toHaveAttribute("data-moved");

	expect(
		await touch([
			[
				{ x: 100, y: 150 },
				{ x: 180, y: 150 },
			],
			[
				{ x: 80, y: 170 },
				{ x: 240, y: 170 },
			],
		]),
	).toEqual([false, true]);
	await expect(map.locator("[data-slot=area-map-canvas]")).toHaveAttribute("data-zoom", "2");
	await context.close();
});
