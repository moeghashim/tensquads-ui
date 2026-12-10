import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

const route = "/foundations/guide";
const site = "https://tensquads-ui-preview.mohanadgh.workers.dev";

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
		expect(text.split("\n")[0]).toBe(`# ${title}`);
		expect(text.endsWith(source.slice(source.indexOf("\n")))).toBe(true);
		if (!query) twinBody = text;
	}

	const internalTargets = new Set<string>();
	for (const [, href] of twinBody.matchAll(/\]\(([^)]+)\)/g)) {
		const url = new URL(href, site);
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
		const url = new URL(href ?? "", site);
		if (url.origin === site) {
			internalPageLinks.add(url.pathname + url.search + url.hash);
		}
	}
	expect(internalPageLinks).toEqual(internalTargets);

	for (const target of internalTargets) {
		const response = await request.get(target);
		expect(response.status(), target).toBe(200);
		expect(response.headers()["content-type"], target).toContain("text/html");
	}
});
