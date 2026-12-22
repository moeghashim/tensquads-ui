import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { pageFile } from "../src/prerendered.ts";

const client = join(import.meta.dirname, "../dist/client");
const origin = process.env.PREVIEW_ORIGIN;
if (!origin) throw new Error("Set PREVIEW_ORIGIN to the built preview server.");
const browser = await chromium.launch();
try {
	for (const locale of ["en", "ar"]) {
		const ar = locale === "ar";
		const dir = ar ? "rtl" : "ltr";
		const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});
		await page.route("**/*", async (route) => {
			const request = route.request();
			if (!request.isNavigationRequest()) return route.continue();
			const url = new URL(request.url());
			const file = await pageFile(url);
			if (!file) throw new Error(`No page for ${url}`);
			const response = await route.fetch();
			if (!(await response.body()).equals(readFileSync(join(client, file)))) errors.push(url.href);
			await route.fulfill({ response });
		});

		const settings = async () => {
			const html = page.locator("html");
			await expect(html).toHaveAttribute("data-hydrated", "true");
			await expect(html).toHaveAttribute("lang", locale);
			await expect(html).toHaveAttribute("dir", dir);
			await expect(page.locator(`button[lang="${ar ? "en" : "ar"}"]`).first()).toBeVisible();
			await expect(page.locator(".site-theme").getByRole("radio", { name: ar ? "النظام" : "System" })).toBeChecked();
			expect(errors).toEqual([]);
		};
		const search = `theme=system&dir=${dir}&locale=${locale}`;
		const checkLinks = async (paths: string[]) => {
			const links = await page.locator("a[href]").evaluateAll((items) => items.map((item) => (item as HTMLAnchorElement).href));
			for (const path of paths) {
				const matches = links.map((href) => new URL(href)).filter((url) => url.pathname === path);
				expect(matches.length, path).toBeGreaterThan(0);
				for (const { searchParams } of matches) {
					expect(searchParams.get("locale") ?? "en").toBe(locale);
					expect(searchParams.get("dir") ?? dir).toBe(dir);
					expect(searchParams.get("theme") ?? "system").toBe("system");
					expect([...searchParams.keys()].filter((key) => !["locale", "dir", "theme"].includes(key))).toEqual([]);
				}
			}
		};
		for (const view of ["companies", "images"]) {
			await page.goto(`${origin}/dashboards/admin?view=${view}&${search}`);
			await settings();
			await checkLinks(["/dashboards/home", "/templates/dashboard", "/chat", "/components"]);
		}
		await page.goto(`${origin}/templates/team-board?frame=true&isolated=true&stage=thread&${search}`);
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		await checkLinks(["/templates/dashboard", "/templates/team-board", "/templates/list", "/templates/settings", "/templates/chat"]);
		await page.goto(`${origin}/templates/team-board?${search}`);
		await settings();
		await page.goto(`${origin}/components?item=RecordTable&${search}&group=data`);
		await settings();
		await page.locator('a.component-card[href^="/components/RecordTable"]').click();
		await expect(page).toHaveURL(/\/components\/RecordTable/);
		await settings();

		await page.goto(`${origin}/components/Button?${search}&example=submit-once`);
		await settings();
		const stage = page.locator(".stage-box");
		await stage.getByRole("radio", { name: ar ? "English" : "العربية" }).click();
		await stage.getByRole("radio", { name: ar ? "٣٩٠ بكسل" : "390px" }).click();
		const frame = page.frameLocator("iframe.comp-stage-phone");
		await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
		await frame.locator('a[target="_top"][href^="/components/AgentRun"]').click();
		await expect(page).toHaveURL(/\/components\/AgentRun\?.*example=finish-step/);
		await settings();
		await page.close();
	}
} finally {
	await browser.close();
}
