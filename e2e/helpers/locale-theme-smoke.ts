import { readdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { catalogGroups } from "../../apps/preview/src/catalog-groups";
import { workflowIds } from "../../apps/preview/src/components/nodes/demo-workflows";
import { siteCopy } from "../../apps/preview/src/copy";
import { foundationNames, pageDesigns, productScreens } from "../../apps/preview/src/reference";
import { templates } from "../../apps/preview/src/template-catalog";
import {
	capturePreviewScreenshots,
	expectNoHorizontalScroll,
	expectSharedInlineEdges,
	type InlineEdges,
	inlineEdges,
	openPreview,
	type PreviewState,
	waitForAnimationsToSettle,
} from "./preview";

export const SMOKE_SLICE_COUNT = 8;
export const SMOKE_COVERAGE_TEST_TITLE = "every parameterized file route has matching smoke URLs";

export const states: readonly PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

export type SmokeRoute = {
	route: string;
	kind: "site" | "component";
};

export const routeFiles = readdirSync(join(process.cwd(), "apps/preview/src/routes"))
	.filter((file) => file.endsWith(".tsx") && file !== "__root.tsx" && !file.startsWith("-"))
	.sort();

export const dynamicRouteCatalogs: Record<string, readonly SmokeRoute[]> = {
	"components.$name.tsx": Object.values(catalogGroups)
		.flat()
		.map((name) => ({ route: `/components/${name}`, kind: "component" })),
	"foundations.$name.tsx": foundationNames.map((name) => ({ route: `/foundations/${name}`, kind: "site" })),
	"templates.$name.tsx": Object.keys(templates)
		.sort()
		.map((name) => ({ route: `/templates/${name}`, kind: "site" })),
	"nodes.$id.tsx": workflowIds.map((id) => ({ route: `/nodes/${id}`, kind: "site" })),
	"reference.screens.$id.tsx": productScreens.map(({ id }) => ({ route: `/reference/screens/${id}`, kind: "site" })),
	"reference.pages.$id.tsx": pageDesigns.map(({ id }) => ({ route: `/reference/pages/${id}`, kind: "site" })),
};

export function discoverStaticSiteRoutes(): string[] {
	return routeFiles
		.filter((file) => !file.includes("$"))
		.map((file) => {
			const stem = file.replace(/\.tsx$/, "");
			if (stem === "index") return "/";
			const normalized = stem.replace(/\.index$/, "").replaceAll(".", "/");
			return `/${normalized}`;
		});
}

export const smokeRoutes: readonly SmokeRoute[] = [
	...discoverStaticSiteRoutes().map((route): SmokeRoute => ({ route, kind: "site" })),
	...Object.values(dynamicRouteCatalogs).flat(),
];

export function parseSmokeRoutesEnv(raw: string | undefined = process.env.SMOKE_ROUTES): ReadonlySet<string> | null {
	if (!raw?.trim()) return null;
	const parsed: unknown = JSON.parse(raw);
	if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
		throw new Error("SMOKE_ROUTES must be a JSON array of route strings.");
	}
	return new Set(parsed);
}

export function getSmokeSlice(slice: number, sliceCount: number): readonly SmokeRoute[] {
	if (!Number.isInteger(sliceCount) || sliceCount < 1) {
		throw new RangeError(`Invalid sliceCount: ${sliceCount}. Expected a positive integer.`);
	}
	if (!Number.isInteger(slice) || slice < 0 || slice >= sliceCount) {
		throw new RangeError(`Invalid slice index: ${slice}. Expected 0 <= slice < ${sliceCount}.`);
	}
	const selected = parseSmokeRoutesEnv();
	if (selected !== null) {
		if (slice !== 0) return [];
		return smokeRoutes.filter((entry) => selected.has(entry.route));
	}
	return smokeRoutes.filter((_, index) => index % sliceCount === slice);
}

export function smokeTestTitle(route: string): string {
	return `smoke ${route} renders in en/ar × light/dark with RTL, a11y, 390px fit and D20 screenshots`;
}

export function defineSmokeCoverageTest(): void {
	test(SMOKE_COVERAGE_TEST_TITLE, () => {
		for (const file of routeFiles.filter((file) => file.includes("$"))) {
			const segments = file.slice(0, -4).split(".");
			const pattern = new RegExp(
				`^/${segments
					.map((segment) => (segment.startsWith("$") ? "[^/]+" : segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
					.join("/")}$`,
			);
			expect(
				smokeRoutes.some(({ route }) => pattern.test(route)),
				`Missing smoke URL for ${file}`,
			).toBe(true);
			const routes = dynamicRouteCatalogs[file];
			expect(routes, `Missing smoke catalog for ${file}`).toBeDefined();
			for (const { route } of routes) {
				expect(route, `Invalid smoke URL for ${file}`).toMatch(pattern);
			}
		}
	});
}

const ARABIC_TEXT = /[\u0600-\u06FF]{2,}/;

export function screenshotSlug(route: string, state: PreviewState): string {
	const normalized = route === "/" ? "home" : route.slice(1).replaceAll("/", "-").toLowerCase();
	return `smoke-${normalized}-${state.locale}-${state.theme}`;
}

const rtlEdgeWidths = [1440, 390] as const;

export function defineSmokeTests(slice: number, sliceCount: number): void {
	const sliceRoutes = getSmokeSlice(slice, sliceCount);
	if (sliceRoutes.length === 0) return;

	test.describe(`locale and theme smoke (${slice + 1}/${sliceCount})`, () => {
		const rtlCatalogEdges = new Map<number, InlineEdges>();

		test.beforeAll(async ({ browser, baseURL }) => {
			const page = await browser.newPage({ baseURL });
			try {
				await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components");
				for (const width of rtlEdgeWidths) {
					await page.setViewportSize({ width, height: 900 });
					const catalog = page.getByRole("main");
					await expect(catalog).toBeVisible();
					await expect
						.poll(async () => {
							const edges = await inlineEdges(catalog);
							if (edges.start === edges.end) return false;
							rtlCatalogEdges.set(width, edges);
							return true;
						})
						.toBe(true);
				}
			} finally {
				await page.close();
			}
		});

		for (const entry of sliceRoutes) {
			test(smokeTestTitle(entry.route), async ({ page }, testInfo) => {
				test.setTimeout(90_000);
				let englishHeading: string | null = null;

				for (const state of states) {
					await page.setViewportSize({ width: 1440, height: 900 });
					await openPreview(page, state, entry.route);

					const heading = page.locator("h1").first();
					await expect(heading).toBeVisible();
					const headingText = ((await heading.textContent()) ?? "").trim();

					if (state.locale === "en" && state.theme === "light") {
						englishHeading = headingText;
					}

					if (state.locale === "ar") {
						if (entry.kind === "component") {
							await expect(page.locator("main")).toContainText(ARABIC_TEXT);
							await expect(page.locator("body")).toContainText(siteCopy.ar.designSystem.brand);
						} else {
							expect(headingText, `Expected Arabic h1 on ${entry.route}`).toMatch(ARABIC_TEXT);
							if (englishHeading) {
								expect(headingText, `Expected localized h1 on ${entry.route}`).not.toBe(englishHeading);
							}
						}
						if (state.theme === "light") {
							await expectSharedInlineEdges(
								page,
								entry.route,
								1440,
								state.direction,
								rtlCatalogEdges.get(1440)!,
							);
						}
					}

					await waitForAnimationsToSettle(page);
					expect(
						(await new AxeBuilder({ page }).exclude(".reference-viewer iframe").analyze()).violations,
					).toEqual([]);
					await capturePreviewScreenshots(page, testInfo, screenshotSlug(entry.route, state));
					await expectNoHorizontalScroll(page);
					if (state.locale === "ar" && state.theme === "light") {
						await page.setViewportSize({ width: 390, height: 900 });
						await expectSharedInlineEdges(page, entry.route, 390, state.direction, rtlCatalogEdges.get(390)!);
					}
				}
			});
		}
	});
}
