import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const origin = "http://built.test";

/**
 * Builds `e2e/fixtures/built-direction/page.jsx` against a packed layout of the library with the default Vite
 * settings, so the CSS is rewritten as an app's build rewrites it. `dist` is the built library.
 */
export async function buildDirectionPage(outDir: string, dist = join(root, "packages/ui/dist")) {
	const vite = createRequire(join(root, "apps/preview/package.json")).resolve("vite");
	const { build } = await import(pathToFileURL(vite).href);
	// Inside the repository, so React and UI SDK resolve from its node_modules.
	const app = join(root, "node_modules/.cache", `built-direction-${process.pid}`);
	await mkdir(app, { recursive: true });
	try {
		await writeFile(join(app, "page.jsx"), await readFile(join(root, "e2e/fixtures/built-direction/page.jsx")));
		await writeFile(
			join(app, "index.html"),
			'<!doctype html><meta name="viewport" content="width=device-width"><body><div id="root"></div><script type="module" src="./page.jsx"></script>\n',
		);
		await build({
			root: app,
			configFile: false,
			base: "/",
			logLevel: "silent",
			resolve: {
				alias: [
					{ find: /^@tensquads\/ui\/(tokens)\.css$/, replacement: `${dist}/$1/tokens.css` },
					{ find: /^@tensquads\/ui\/(layer|styles|base)\.css$/, replacement: `${dist}/styles/$1.css` },
					{ find: "@tensquads/ui/react", replacement: `${dist}/react/index.js` },
				],
			},
			build: { outDir, emptyOutDir: true },
		});
	} finally {
		await rm(app, { recursive: true, force: true });
	}
}

/** Answers every request of `http://built.test` from the build folder. */
export async function openBuiltPage(page: Page, outDir: string, query: string) {
	await page.route(`${origin}/**`, async (route) => {
		const { pathname } = new URL(route.request().url());
		const path = join(outDir, pathname === "/" ? "index.html" : pathname);
		if (dirname(path) !== outDir && !path.startsWith(`${outDir}/`)) return route.abort();
		const type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "text/html";
		return route.fulfill({ body: await readFile(path).catch(() => ""), contentType: type });
	});
	await page.goto(`${origin}/?${query}`);
}

/**
 * The distance in pixels between each drawn value and the place of its label, in the direction of the block.
 * A chart that keeps its direction gives a distance near 0.
 */
export async function chartOffsets(page: Page) {
	await page.locator("#line .ts-line-chart__line").waitFor({ state: "attached" });
	await page.locator("#run .ts-wf-tick").first().waitFor();
	await page.evaluate(async () => {
		await document.fonts.ready;
		for (const animation of document.getAnimations()) {
			if (Number.isFinite(animation.effect?.getComputedTiming().endTime as number)) animation.finish();
		}
	});
	return page.evaluate(() => {
		const $ = <T extends Element = Element>(selector: string) => [...document.querySelectorAll<T>(selector)];
		const mid = (element: Element) => {
			const box = element.getBoundingClientRect();
			return box.left + box.width / 2;
		};
		const rtl = getComputedStyle(document.getElementById("block")!).direction === "rtl";
		const off = (a: number, b: number) => Math.round(Math.abs(a - b) * 10) / 10;
		const path = document.querySelector<SVGPathElement>("#line .ts-line-chart__line")!;
		const vertex = (length: number) => path.getPointAtLength(length).matrixTransform(path.getScreenCTM()!).x;
		const times = $("#line .ts-line-chart__times > span").filter((label) => label.getClientRects().length > 0);
		// The path starts at day 1 and ends at the last day. Each must sit above its own label.
		const first = off(vertex(0), mid(times[0]!));
		const last = off(vertex(path.getTotalLength()), mid(times.at(-1)!));
		// The three points sit at x = 30, 40 and 50, which are ticks of the axis.
		const western = (text: string) => text.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
		const ticks = $("#scatter .ts-scatter-plot__x-tick");
		const scatter = $("#scatter .ts-scatter-plot__point").map((point, index) => {
			const tick = ticks.find((item) => Number(western(item.textContent!)) === [30, 40, 50][index]);
			return tick ? off(mid(point), mid(tick)) : Number.POSITIVE_INFINITY;
		});
		// A waterfall tick is centred on its own place. The first and the last one stay inside the axis.
		const run = $<HTMLElement>("#run .ts-wf-tick:not(.is-first):not(.is-last)").map((tick) => {
			const parent = tick.offsetParent!.getBoundingClientRect();
			const share = Number.parseFloat(tick.style.insetInlineStart) / 100;
			return off(mid(tick), rtl ? parent.right - share * parent.width : parent.left + share * parent.width);
		});
		const thumb = mid($('#slider [data-slot="slider-thumb"]')[0]!);
		const track = $('#slider [data-slot="slider-track"]')[0]!.getBoundingClientRect();
		const slider =
			Math.round((rtl ? (track.right - thumb) / track.width : (thumb - track.left) / track.width) * 100) / 100;
		// An edge thumb stays inside its track, at its share of the free length.
		const edge = $('#slider [data-slot="slider-thumb"]')[1]!.getBoundingClientRect();
		const edgeTrack = $('#slider [data-slot="slider-control"]')[1]!.getBoundingClientRect();
		const free = edgeTrack.width - edge.width;
		const edgeSlider =
			Math.round(((rtl ? edgeTrack.right - edge.right : edge.left - edgeTrack.left) / free) * 100) / 100;
		// The half star is filled from the inline start, so the clip takes the other side. Read-only stars are
		// inert and take no hit test, so the clip itself is the only thing to read.
		const clip = getComputedStyle($("#rating .ts-rating__star-fill")[0]!).clipPath;
		const sides = clip.slice("inset(".length, -1).match(/calc\([^)]*\)|\S+/g)!;
		const cut = (side: number) => !/^(0px|0%)$/.test(sides[side] ?? sides[side - 2] ?? sides[0]!);
		const halfStar = cut(rtl ? 3 : 1) && !cut(rtl ? 1 : 3) ? "start" : `end: ${clip}`;
		const heads = $('#hours [data-slot="hours-grid-hour"]').map(mid);
		const bars = $("#hours .ts-hours-grid__bar--open").map(mid);
		const hours = off((Math.min(...bars) + Math.max(...bars)) / 2, (heads[1]! + heads[2]!) / 2);
		return { first, last, scatter, run, slider, edgeSlider, halfStar, hours, bars: bars.length };
	});
}
