import { readFileSync } from "node:fs";
import { expect, type Locator, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

type DocumentedLink = { path: string; en: string; ar: string };

const design = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8");
const section = design.split("### 4.8 Gallery site shell\n")[1]?.split("\n---\n")[0];
if (!section) throw new Error("Missing gallery shell contract in DESIGN.md section 4.8");

function tableAfter(marker: string): string[][] {
	const start = section?.indexOf(marker) ?? -1;
	if (start < 0) throw new Error(`Missing documented table: ${marker}`);
	const table = section?.slice(start).match(/\n\|[^\n]+\n\|[-| :]+\n((?:\|[^\n]+\n)+)/)?.[1];
	if (!table) throw new Error(`Missing documented rows: ${marker}`);
	return table
		.trim()
		.split("\n")
		.map((line) =>
			line
				.split("|")
				.slice(1, -1)
				.map((cell) => cell.trim()),
		);
}

function documentedLinks(marker: string): DocumentedLink[] {
	return tableAfter(marker).map(([target, en, ar]) => {
		const path = target?.match(/^`([^`]+)`/)?.[1];
		if (!en || !ar) throw new Error(`Missing labels in ${marker}`);
		if (path) return { path, en, ar };
		if (target === "Current page's Markdown twin (`markdownHref`, when present)") {
			return { path: "/workflows.md", en, ar };
		}
		throw new Error(`Missing destination in ${marker}: ${target}`);
	});
}

const primary = documentedLinks("Primary navigation links in order:");
const footer = documentedLinks("#### Site footer");
const areas = documentedLinks("`SiblingAreasSidebar` (`aria-label`");
const pagesRow = tableAfter("#### Site search").find(([group]) => group === "`Pages` / `الصفحات`");
if (!pagesRow?.[1]) throw new Error("Missing documented search Pages group");
const pages: DocumentedLink[] = pagesRow[1].split(", ").map((item) => {
	const match = /^(.+?) \/ (.+?) \(`([^`]+)`\)$/.exec(item);
	if (!match?.[1] || !match[2] || !match[3]) throw new Error(`Invalid documented page: ${item}`);
	return { path: match[3], en: match[1], ar: match[2] };
});
const themeKey = /`localStorage` key `([^`]+)`/.exec(section)?.[1];
if (!themeKey) throw new Error("Missing documented builder theme storage key");

async function renderedLinks(nav: Locator) {
	return nav.getByRole("link").evaluateAll((links) =>
		links.map((link) => {
			const href = new URL((link as HTMLAnchorElement).href);
			return {
				path: `${href.origin === location.origin ? "" : href.origin}${href.pathname}${href.hash}`,
				label: link.textContent?.trim(),
			};
		}),
	);
}

for (const locale of ["en", "ar"] as const) {
	const state: PreviewState = { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" };
	const searchName = locale === "en" ? /^Search/ : /^بحث/;
	const pagesName = locale === "en" ? "Pages" : "الصفحات";

	test(`gallery shell follows the documented navigation contract (${locale})`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, state, "/workflows");
		const nav = page.getByRole("navigation", {
			name: locale === "en" ? "Primary navigation" : "التنقل الرئيسي",
			exact: true,
		});
		const resources = page.getByRole("navigation", {
			name: locale === "en" ? "Project resources" : "موارد المشروع",
			exact: true,
		});
		const sidebar = page.getByRole("navigation", {
			name: locale === "en" ? "Documentation areas" : "أقسام التوثيق",
			exact: true,
		});
		for (const [rendered, documented] of [
			[nav, primary],
			[resources, footer],
			[sidebar, areas],
		] as const) {
			await expect(rendered).toBeVisible();
			await expect
				.poll(() => renderedLinks(rendered))
				.toEqual(documented.map((item) => ({ path: item.path, label: item[locale] })));
		}
		await expect(sidebar.locator('[aria-current="page"]')).toHaveText(
			areas.find(({ path }) => path === "/workflows")?.[locale] ?? "",
		);
		await page.getByRole("banner").getByRole("button", { name: searchName }).click();
		const group = page.getByRole("group", { name: pagesName, exact: true });
		await expect(group.getByRole("option")).toHaveText(pages.map((item) => item[locale]));
		await page.keyboard.press("Escape");
		await openPreview(page, state, "/nodes");
		await expect(nav.locator('[aria-current="page"]')).toHaveText(
			primary.find(({ path }) => path === "/nodes")?.[locale] ?? "",
		);
	});

	for (const item of pages) {
		test(`documented search destination ${item.path} (${locale})`, async ({ page }) => {
			await openPreview(page, state, "/workflows");
			await page.getByRole("banner").getByRole("button", { name: searchName }).click();
			const group = page.getByRole("group", { name: pagesName, exact: true });
			await group.getByRole("option", { name: item[locale], exact: true }).click();
			await expect(page).toHaveURL((url) => url.pathname === item.path && url.searchParams.get("locale") === locale);
		});
	}
}

test("builder theme action persists under the documented storage key", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	await page
		.getByRole("banner")
		.getByRole("button", { name: /^Search/ })
		.click();
	const dialog = page.getByRole("dialog", { name: "Search workflow" });
	await dialog.getByRole("combobox").fill("Toggle theme");
	await dialog.getByRole("option", { name: /^Toggle theme(?:\s|$)/ }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), themeKey)).toBe("dark");
});
