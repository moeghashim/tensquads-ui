import { expect, test } from "@playwright/test";
import pkg from "../package.json" with { type: "json" };
import { openPreview, type PreviewState } from "./helpers/preview";

const uiSdkVersion = pkg.dependencies["@ui-sdk/react"];

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("getting started covers agent setup", async ({ page }) => {
	await openPreview(page, enLight, "/get-started");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Give your agent the UI contract");
	await expect(page.getByRole("heading", { name: "Install the agent skills" })).toBeVisible();
	await expect(page.getByRole("link", { name: /component index in llms.txt/ })).toHaveAttribute(
		"href",
		"https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt",
	);
	await expect(page.getByRole("heading", { name: "Render streamed UI" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Agent-ready screens" })).toBeVisible();
	await expect(page.locator(".get-started-code pre[dir='ltr']")).toHaveCount(11);
	await expect(page.locator(".get-started-code code").first()).toContainText("tensquads-ui#<commit-sha>");
	await expect(page.locator(".get-started-code code").nth(1)).toContainText("@tensquads/ui/layer.css");
	await expect(page.locator(".get-started-code code").nth(1)).toContainText("@tensquads/ui/base.css");
	await expect(page.locator(".get-started-code code").nth(2)).toContainText("vercel-labs/ui --skill ui-sdk");
	await expect(page.locator(".get-started-code code").nth(4)).toContainText("TensquadsRenderer");
	await expect(page.locator(".get-started-code code").nth(5)).toContainText('root = Card("Store summary"');
	await expect(page.locator(".get-started-code code").nth(6)).toContainText(
		"createAnthropicProvider(env.ANTHROPIC_API_KEY)",
	);
	await expect(page.locator(".get-started-code code").nth(6)).toContainText("@tensquads/ui/openui/server/anthropic");
	await expect(page.locator(".get-started-code code").nth(7)).toContainText("SquadmatePortraits");
	await expect(page.locator(".get-started-code code").nth(8)).toContainText("createAnthropicProvider(apiKey");
	await expect(page.locator(".get-started-code code").nth(9)).toContainText(`@ui-sdk/react@${uiSdkVersion}`);
	await expect(page.locator("[aria-labelledby='agent-heading']")).toContainText(`(${uiSdkVersion})`);
	await expect(page.locator(".get-started-code code").last()).toContainText("allow: (step) => !step.confirm");
	await expect(page.locator(".get-started-note").filter({ hasText: "@anthropic-ai/sdk" })).toContainText("1.10.0");

	const sidebar = page.locator(".sl-sidebar");
	await expect(sidebar.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);
	const rail = page.locator(".sl-rail");
	await expect(rail.getByRole("navigation", { name: "On this page" })).toBeVisible();
	await expect(rail.getByRole("heading", { name: "Ask your agent" })).toBeVisible();

	await page.setViewportSize({ width: 1024, height: 900 });
	await expect(rail).toBeHidden();
	const tocDisclosure = page.locator(".sl-toc-inline");
	await expect(tocDisclosure).toBeVisible();
	await tocDisclosure.locator("summary").click();
	await expect(tocDisclosure.getByRole("link", { name: "Install the agent skills" })).toBeVisible();
});

test("getting started code blocks copy their content", async ({ page }) => {
	await openPreview(page, enLight, "/get-started");
	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async (text: string) => sessionStorage.setItem("copied-code", text) },
		});
	});
	const codeBlock = page.locator(".get-started-code").first();
	await codeBlock.getByRole("button", { name: "Copy" }).click();
	await expect(codeBlock.getByRole("status")).toHaveText("Copied");
	expect(await page.evaluate(() => sessionStorage.getItem("copied-code"))).toContain(
		"github:moeghashim/tensquads-ui#",
	);
	const workerBlock = page.locator(".get-started-code").nth(8);
	await workerBlock.getByRole("button", { name: "Copy" }).click();
	await expect(workerBlock.getByRole("status")).toHaveText("Copied");
	const workerCode = await page.evaluate(() => sessionStorage.getItem("copied-code"));
	expect(workerCode).toContain("@tensquads/ui/openui/server/anthropic");
	expect(workerCode).not.toContain("1.10.0");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
	test(`copy control keeps its width with ${reducedMotion} motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion });
		await openPreview(page, enLight, "/get-started");
		await page.evaluate(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: { writeText: async (text: string) => sessionStorage.setItem("copied-code", text) },
			});
		});
		const codeBlock = page.locator(".get-started-code").first();
		const button = codeBlock.getByRole("button");
		const width = await button.evaluate((element) => element.getBoundingClientRect().width);
		await button.click();
		await expect(button).toHaveAccessibleName("Copied");
		await expect(codeBlock.getByRole("status")).toHaveText("Copied");
		expect(await page.evaluate(() => sessionStorage.getItem("copied-code"))).toBe(
			await codeBlock.locator("code").textContent(),
		);
		// D36 requires icon-swap controls to keep their width after the label changes.
		await expect
			.poll(() => button.evaluate((element) => element.getBoundingClientRect().width))
			.toBeCloseTo(width, 1);
	});
}
