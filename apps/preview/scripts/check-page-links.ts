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
		for (const view of ["", "view=images&"]) {
			await page.goto(`${origin}/dashboards/admin?${view}${search}`);
			await settings();
			await checkLinks(["/dashboards/home", "/templates/super-admin", "/chat", "/components"]);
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

		if (!ar) {
			for (const [path, selector, destination] of [
				["/components/Tabs", "iframe.comp-stage-phone", "/components"],
				["/templates/dashboard", "iframe.stage-frame", "/templates/chat"],
			] as const) {
				await page.goto(`${origin}${path}?${search}`);
				await settings();
				for (const choice of ["العربية", "Dark", "390px"]) {
					await stage.getByRole("radio", { name: choice, exact: true }).click();
				}
				const preview = page.frameLocator(selector);
				const html = preview.locator("html");
				await expect(html).toHaveAttribute("data-hydrated", "true");
				await expect(html).toHaveAttribute("lang", "ar");
				await expect(html).toHaveAttribute("dir", "rtl");
				await expect(html).toHaveAttribute("data-theme", "dark");
				await expect.poll(() => html.evaluate(() => window.innerWidth)).toBe(390);
				const back = destination === "/components";
				const exit = back ? preview.locator("a.route-example") : preview.getByRole("textbox", { name: "اسأل بترا" });
				for (const theme of ["Light", "System"]) {
					await page.locator(".site-theme").getByRole("radio", { name: theme }).click();
					if (back) {
						await expect(exit).toHaveAttribute("href", new RegExp(`[?&]theme=${theme.toLowerCase()}(&|$)`));
					} else await expect(html).toHaveAttribute("data-theme", /light|dark/);
				}
				if (back) await exit.evaluate((anchor: HTMLAnchorElement) => anchor.click());
				else {
					await exit.fill("سؤال من الصفحة");
					await exit.press("Enter");
				}
				await expect(page).toHaveURL((url) => url.pathname === destination);
				if (!back) await expect(page).toHaveURL(/[?&]theme=system(&|$)/);
				await settings();
			}
		}
		await page.close();
	}
} finally {
	await browser.close();
}
