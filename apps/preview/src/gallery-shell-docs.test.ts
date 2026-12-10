// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { siteSearchEvent } from "./components/site-page-commands";
import {
	getSiblingAreaLinks,
	getSiteFooterCopy,
	getSiteNavLinks,
	getSiteSearchGroupLabels,
	getSiteSearchPages,
	SITE_THEME_STORAGE_KEY,
} from "./components/site-shell-data";
import { siteCopy } from "./copy";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const designDoc = readFileSync(`${repoRoot}DESIGN.md`, "utf8");

function extractSection48(markdown: string): string {
	const start = markdown.indexOf("### 4.8 Gallery site shell");
	if (start < 0) return "";
	const rest = markdown.slice(start);
	const end = rest.indexOf("\n---\n");
	return end >= 0 ? rest.slice(0, end) : rest;
}

describe("DESIGN.md section 4.8 Gallery site shell matches gallery source", () => {
	const section = extractSection48(designDoc);

	test("section 4.8 exists", () => {
		expect(section.length).toBeGreaterThan(200);
	});

	for (const locale of ["en", "ar"] as const) {
		test(`documents header chrome and primary nav links (${locale})`, () => {
			const copy = siteCopy[locale];
			const design = copy.designSystem;
			for (const label of [
				design.skip,
				design.brand,
				design.primaryNav,
				design.menu,
				design.close,
				design.search,
				copy.locale.en,
				copy.locale.ar,
				copy.themeLabel,
				copy.theme.light,
				copy.theme.dark,
				copy.theme.system,
			]) {
				expect(section).toContain(label);
			}
			for (const item of getSiteNavLinks(locale)) {
				expect(section).toContain(`\`${item.to}\``);
				expect(section).toContain(item.label);
			}
		});

		test(`documents site search groups, pages and event (${locale})`, () => {
			expect(section).toContain(siteSearchEvent);
			for (const label of Object.values(getSiteSearchGroupLabels(locale))) {
				expect(section).toContain(label);
			}
			for (const item of getSiteSearchPages(locale)) {
				expect(section).toContain(`\`${item.path}\``);
				expect(section).toContain(item.label);
			}
		});

		test(`documents site footer copy and links (${locale})`, () => {
			const footer = getSiteFooterCopy(locale);
			expect(section).toContain(footer.brandText);
			expect(section).toContain(footer.navLabel);
			for (const item of footer.links) {
				expect(section).toContain(item.label);
				if (item.kind === "external") expect(section).toContain(item.href);
				if (item.kind === "route") expect(section).toContain(`\`${item.to}\``);
				if (item.kind === "hash") expect(section).toContain(`\`${item.to}#${item.hash}\``);
			}
		});

		test(`documents SiblingAreasSidebar links and storage key (${locale})`, () => {
			expect(section).toContain(siteCopy[locale].designSystem.docsAreasNav);
			expect(section).toContain(SITE_THEME_STORAGE_KEY);
			for (const item of getSiblingAreaLinks(locale)) {
				expect(section).toContain(`\`${item.to}\``);
				expect(section).toContain(item.label);
			}
		});
	}
});
