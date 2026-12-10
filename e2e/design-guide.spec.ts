import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

const route = "/foundations/guide";
const site = "https://tensquads-ui-preview.mohanadgh.workers.dev";

function withoutLinkTargets(markdown: string): string {
	return markdown.replace(/\]\([^)]*\)/g, "](LINK)");
}

test("the design guide renders from Foundations with Markdown alternate link", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/foundations");
	const guideLink = page.locator("main .foundation-grid").getByRole("link").first();
	await expect(guideLink).toHaveAccessibleName(/Design guide/);
	await guideLink.click();
	await expect(page.getByRole("heading", { level: 1, name: "Design guide" })).toBeVisible();
	const guide = page.getByRole("article");
	await expect(guide).toHaveAttribute("lang", "en");
	await expect(guide).toHaveAttribute("dir", "ltr");
	await expect(guide.getByRole("heading", { level: 2 })).toHaveCount(9);
	await expect(guide.locator("ol").first().locator(":scope > li")).toHaveCount(5);
	await expect(guide.locator("pre").first()).toContainText('@import "@tensquads/ui/fonts.css";');
	await expect(guide.getByRole("columnheader", { name: "Principle", exact: true })).toBeVisible();
	await expect(guide.getByRole("link", { name: "/foundations/mascots/motion" })).toBeVisible();
	await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute("href", `${route}.md`);
});

test("the Markdown twin serves the guide and every internal link returns HTTP 200", async ({ page, request }) => {
	const source = await readFile(new URL("../DESIGN.md", import.meta.url), "utf8");
	let twinBody = "";
	for (const query of ["", "?locale=ar"]) {
		await page.goto(`${route}${query}`);
		const title = await page.getByRole("heading", { level: 1 }).textContent();
		const twin = await request.get(`${route}.md${query}`);
		expect(twin.status()).toBe(200);
		expect(twin.headers()["content-type"]).toBe("text/markdown; charset=utf-8");
		const text = await twin.text();
		const expected = `# ${title}${source.slice(source.indexOf("\n"))}`;
		expect(text.split("\n")[0]).toBe(`# ${title}`);
		expect(withoutLinkTargets(text)).toBe(withoutLinkTargets(expected));
		if (!query) twinBody = text;
	}

	const internalTargets = new Set<string>();
	for (const [, href] of twinBody.matchAll(/\]\(([^)]+)\)/g)) {
		expect(href).toMatch(/^(?:\/|#|[a-zA-Z][a-zA-Z0-9+.-]*:)/);
		const url = new URL(href, `${site}${route}`);
		if (url.origin === site) {
			internalTargets.add(url.pathname + url.search + url.hash);
		}
	}
	expect(internalTargets.size).toBeGreaterThan(0);
	expect(internalTargets.has("/foundations/mascots/motion")).toBe(true);

	await page.goto(route);
	const rawLinks = await page
		.getByRole("article")
		.getByRole("link")
		.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
	const internalPageLinks = new Set<string>();
	for (const href of rawLinks) {
		expect(href).toBeTruthy();
		const url = new URL(href ?? "", `${site}${route}`);
		if (url.origin === site) {
			internalPageLinks.add(url.pathname + url.search + url.hash);
		}
	}
	// The Markdown twin hosts the README; the HTML guide links to it on GitHub.
	expect(internalTargets.has("/nodes.md")).toBe(true);
	expect(internalPageLinks).toEqual(new Set([...internalTargets].filter((target) => target !== "/nodes.md")));

	for (const target of internalTargets) {
		const response = await request.get(target);
		expect(response.status(), target).toBe(200);
		const url = new URL(target, site);
		const isMarkdown = url.pathname.endsWith(".md");
		expect(response.headers()["content-type"], target).toContain(isMarkdown ? "text/markdown" : "text/html");
		if (url.hash) {
			if (isMarkdown) url.pathname = url.pathname.slice(0, -3);
			await page.goto(url.pathname + url.search + url.hash);
			const id = decodeURIComponent(url.hash.slice(1));
			await expect(page.locator(`[id=${JSON.stringify(id)}]`).first(), target).toBeAttached();
		}
	}
});
