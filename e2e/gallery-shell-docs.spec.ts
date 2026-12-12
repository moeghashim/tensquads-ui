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
type SearchLabelKey = "title" | "placeholder" | "closest" | "clear" | "navigate" | "select" | "close";

const searchLabelKeys: readonly SearchLabelKey[] = [
	"title",
	"placeholder",
	"closest",
	"clear",
	"navigate",
	"select",
	"close",
];
const searchLabels = Object.fromEntries(
	tableAfter("Site search labels").map(([rawKey, en, ar]) => {
		const key = rawKey?.match(/^`([^`]+)`$/)?.[1] as SearchLabelKey | undefined;
		if (!key || !searchLabelKeys.includes(key) || !en || !ar) {
			throw new Error(`Invalid documented search label row: ${rawKey}`);
		}
		return [key, { en, ar }];
	}),
) as Record<SearchLabelKey, { en: string; ar: string }>;
for (const key of searchLabelKeys) {
	if (!searchLabels[key]) throw new Error(`Missing documented search label: ${key}`);
}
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

const EN_STATE: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const AR_STATE: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("gallery shell follows the documented navigation contract", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, EN_STATE, "/workflows");
	const nav = page.getByRole("navigation", { name: "Primary navigation", exact: true });
	const resources = page.getByRole("navigation", { name: "Project resources", exact: true });
	const sidebar = page.getByRole("navigation", { name: "Documentation areas", exact: true });
	for (const [rendered, documented] of [
		[nav, primary],
		[resources, footer],
		[sidebar, areas],
	] as const) {
		await expect(rendered).toBeVisible();
		await expect
			.poll(() => renderedLinks(rendered))
			.toEqual(documented.map((item) => ({ path: item.path, label: item.en })));
	}
	await expect(sidebar.locator('[aria-current="page"]')).toHaveText(
		areas.find(({ path }) => path === "/workflows")?.en ?? "",
	);
	await page
		.getByRole("banner")
		.getByRole("button", { name: /^Search/ })
		.click();
	const dialog = page.getByRole("dialog", { name: searchLabels.title.en, exact: true });
	await expect(dialog).toBeVisible();
	const input = dialog.getByRole("combobox");
	await expect(input).toHaveAttribute("placeholder", searchLabels.placeholder.en);
	await expect(dialog.locator(".ts-command-palette__footer span")).toHaveText([
		`↑↓ ${searchLabels.navigate.en}`,
		`Enter ${searchLabels.select.en}`,
		`Esc ${searchLabels.close.en}`,
	]);
	const group = dialog.getByRole("group", { name: "Pages", exact: true });
	await expect(group.getByRole("option")).toHaveText(pages.map((item) => item.en));
	await input.fill("zzznomatch");
	await expect(dialog.getByRole("heading", { name: searchLabels.closest.en })).toBeVisible();
	await expect(dialog.getByRole("link")).toHaveCount(3);
	await dialog.getByRole("button", { name: searchLabels.clear.en }).click();
	await expect(input).toHaveValue("");
	await expect(group.getByRole("option")).toHaveText(pages.map((item) => item.en));
	await page.keyboard.press("Escape");
	await openPreview(page, EN_STATE, "/nodes");
	await expect(nav.locator('[aria-current="page"]')).toHaveText(
		primary.find(({ path }) => path === "/nodes")?.en ?? "",
	);
});

for (const item of pages) {
	test(`documented search destination ${item.path}`, async ({ page }) => {
		await openPreview(page, EN_STATE, "/workflows");
		await page
			.getByRole("banner")
			.getByRole("button", { name: /^Search/ })
			.click();
		const group = page.getByRole("group", { name: "Pages", exact: true });
		await group.getByRole("option", { name: item.en, exact: true }).click();
		await expect(page).toHaveURL((url) => url.pathname === item.path && url.searchParams.get("locale") === "en");
	});
}

test("gallery shell renders the documented Arabic labels", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, AR_STATE, "/workflows");
	const nav = page.getByRole("navigation", { name: "التنقل الرئيسي", exact: true });
	const resources = page.getByRole("navigation", { name: "موارد المشروع", exact: true });
	const sidebar = page.getByRole("navigation", { name: "أقسام التوثيق", exact: true });
	for (const [rendered, documented] of [
		[nav, primary],
		[resources, footer],
		[sidebar, areas],
	] as const) {
		await expect(rendered).toBeVisible();
		await expect
			.poll(() => renderedLinks(rendered))
			.toEqual(documented.map((item) => ({ path: item.path, label: item.ar })));
	}
	await expect(sidebar.locator('[aria-current="page"]')).toHaveText(
		areas.find(({ path }) => path === "/workflows")?.ar ?? "",
	);
	await page.keyboard.press("ControlOrMeta+k");
	const dialog = page.getByRole("dialog", { name: searchLabels.title.ar, exact: true });
	await expect(dialog).toBeVisible();
	const input = dialog.getByRole("combobox");
	await expect(input).toHaveAttribute("placeholder", searchLabels.placeholder.ar);
	await expect(dialog.locator(".ts-command-palette__footer span")).toHaveText([
		`↑↓ ${searchLabels.navigate.ar}`,
		`Enter ${searchLabels.select.ar}`,
		`Esc ${searchLabels.close.ar}`,
	]);
	const group = dialog.getByRole("group", { name: "الصفحات", exact: true });
	await expect(group.getByRole("option")).toHaveText(pages.map((item) => item.ar));
	await input.fill("zzznomatch");
	await expect(dialog.getByRole("heading", { name: searchLabels.closest.ar })).toBeVisible();
	await expect(dialog.getByRole("link")).toHaveCount(3);
	await dialog.getByRole("button", { name: searchLabels.clear.ar }).click();
	await expect(input).toHaveValue("");
	await expect(group.getByRole("option")).toHaveText(pages.map((item) => item.ar));
	await openPreview(page, AR_STATE, "/nodes");
	await expect(nav.locator('[aria-current="page"]')).toHaveText(
		primary.find(({ path }) => path === "/nodes")?.ar ?? "",
	);
});

test("builder theme action persists under the documented storage key", async ({ page }) => {
	await openPreview(page, EN_STATE, "/nodes");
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
