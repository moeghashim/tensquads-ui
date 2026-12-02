import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { catalogGroups } from "../apps/preview/src/catalog-groups";
import { siteCopy } from "../apps/preview/src/copy";
import { foundationNames } from "../apps/preview/src/reference";
import { templates } from "../apps/preview/src/template-catalog";
import {
	capturePreviewScreenshots,
	expectAccessible,
	expectNoHorizontalScroll,
	openPreview,
	type PreviewState,
} from "./helpers/preview";

const states: readonly PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

type SmokeRoute = {
	route: string;
	kind: "site" | "component";
};

function discoverStaticSiteRoutes(): string[] {
	const routesDir = join(process.cwd(), "apps/preview/src/routes");
	return readdirSync(routesDir)
		.filter((file) => file.endsWith(".tsx") && file !== "__root.tsx" && !file.startsWith("-") && !file.includes("$"))
		.map((file) => {
			const stem = file.replace(/\.tsx$/, "");
			if (stem === "index") return "/";
			const normalized = stem.replace(/\.index$/, "").replaceAll(".", "/");
			return `/${normalized}`;
		})
		.sort();
}

const smokeRoutes: readonly SmokeRoute[] = [
	...discoverStaticSiteRoutes().map((route): SmokeRoute => ({ route, kind: "site" })),
	...foundationNames.map((name): SmokeRoute => ({ route: `/foundations/${name}`, kind: "site" })),
	...Object.keys(templates)
		.sort()
		.map((name): SmokeRoute => ({ route: `/templates/${name}`, kind: "site" })),
	...Object.values(catalogGroups)
		.flat()
		.map((name): SmokeRoute => ({ route: `/components/${name}`, kind: "component" })),
];

const ARABIC_TEXT = /[\u0600-\u06FF]{2,}/;

function screenshotSlug(route: string, state: PreviewState): string {
	const normalized = route === "/" ? "home" : route.slice(1).replaceAll("/", "-").toLowerCase();
	return `smoke-${normalized}-${state.locale}-${state.theme}`;
}

for (const entry of smokeRoutes) {
	test(`smoke ${entry.route} renders in en/ar × light/dark with RTL, a11y, 390px fit and D20 screenshots`, async ({
		page,
	}, testInfo) => {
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
			}

			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, screenshotSlug(entry.route, state));
			await expectNoHorizontalScroll(page);
		}
	});
}
