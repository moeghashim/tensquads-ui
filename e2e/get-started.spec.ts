import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import pkg from "../package.json" with { type: "json" };
import { releaseCommand } from "./helpers/install-command";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const uiSdkVersion = pkg.dependencies["@ui-sdk/react"];

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("getting started covers agent setup", async ({ page }) => {
	await openPreview(page, enLight, "/get-started");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Get started");
	await expect(page.getByRole("heading", { name: "Install the agent skills" })).toBeVisible();
	await expect(page.getByRole("link", { name: /component index in llms.txt/ })).toHaveAttribute(
		"href",
		"https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt",
	);
	await expect(page.getByRole("heading", { name: "A chat that draws UI" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Render streamed UI" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Agent-ready screens" })).toBeVisible();
	const samples = page.locator(".get-started-section .get-started-code code");
	for (const snippet of [
		"@tensquads/ui/layer.css",
		"@tensquads/ui/base.css",
		"npx tensquads-ui add live-chat",
		"vercel-labs/ui --skill ui-sdk",
		"TensquadsRenderer",
		'root = Card("Store summary"',
		"createAnthropicProvider(env.ANTHROPIC_API_KEY)",
		"SquadmatePortraits",
		"export const POST = createChatHandler(",
		`@ui-sdk/react@${uiSdkVersion}`,
		"allow: (step) => !step.confirm",
	]) {
		await expect(samples.filter({ hasText: snippet }).first()).toBeVisible();
	}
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

test("getting started opens with the agent prompt for a new app", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await openPreview(page, enLight, "/get-started");
	const handoff = page.getByRole("region", { name: "Give it to your agent" });
	const prompt = handoff.locator("code");
	await expect(prompt).toContainText("/start.md");
	await expect(prompt).toContainText("npx tensquads-ui add owner-home");
	await handoff.getByRole("button", { name: "Copy prompt" }).click();
	await expect(handoff.getByRole("status")).toHaveText("Copied");
	const copied = await page.evaluate(() => navigator.clipboard.readText());
	expect(copied).toBe(await prompt.textContent());
	const twin = await page.request.get("/get-started.md");
	expect(await twin.text()).toContain(copied);
	await page.evaluate(() => navigator.clipboard.writeText("before rail copy"));
	await page.locator(".sl-rail").getByRole("button", { name: "Copy prompt" }).click();
	await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(copied);
});

test("the Arabic prompt gives text and commands their own direction", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/get-started");
	const handoff = page.getByRole("region", { name: "سلّم المهمة لوكيلك" });
	const lines = handoff.locator("[data-line]");
	await expect(lines.first()).toHaveCSS("direction", "rtl");
	for (const command of await lines.filter({ hasText: /^(?:npm|npx|cd) / }).all()) {
		await expect(command).toHaveCSS("direction", "ltr");
	}
	await handoff.getByRole("button", { name: "نسخ التوجيه" }).click();
	await expect(handoff.getByRole("status")).toHaveText("تم النسخ");
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await handoff.locator("code").textContent());
});

test("getting started code blocks copy their content", async ({ page }) => {
	await openPreview(page, enLight, "/get-started");
	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async (text: string) => sessionStorage.setItem("copied-code", text) },
		});
	});
	const codeBlock = page.locator("section[aria-labelledby=install-heading] .get-started-code");
	await codeBlock.getByRole("button", { name: "Copy" }).click();
	await expect(codeBlock.getByRole("status")).toHaveText("Copied");
	expect(await page.evaluate(() => sessionStorage.getItem("copied-code"))).toContain(releaseCommand);
	const workerBlock = page
		.locator(".get-started-code")
		.filter({ hasText: "createAnthropicProvider(env.ANTHROPIC_API_KEY)" });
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
		const codeBlock = page.locator("section[aria-labelledby=install-heading] .get-started-code");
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

test("both setup paths show the release address and matching agent instructions", async ({ page }) => {
	await openPreview(page, enLight, "/get-started");
	const app = page.getByRole("radio", { name: "New app" });
	await expect(app).toBeChecked();
	const project = page.locator("[aria-labelledby=project-heading]");
	await expect(project).toContainText("npm create vite");
	const install = page.locator("[aria-labelledby=install-heading]");
	await expect(install.locator("code")).toHaveText(releaseCommand);
	const details = page.locator(".setup-agent");
	const instructions = details.locator("code");
	await expect(instructions).toBeHidden();
	await details.locator("summary").press("Enter");
	await expect(instructions).toBeVisible();
	await expect(instructions).toContainText("npm create vite");
	await expect(instructions).toContainText(releaseCommand);
	for (const requirement of ["React and React DOM 19.2 or newer", "Next.js 16 or newer"]) {
		await expect(project).toContainText(requirement);
		await expect(instructions).toContainText(requirement);
	}
	for (const rule of [
		"pnpm 10",
		"ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED",
		"the entry that the error suggests (for example, @tensquads/ui)",
		"onlyBuiltDependencies",
		"pnpm-workspace.yaml",
	]) {
		await expect(install).toContainText(rule);
		await expect(instructions).toContainText(rule);
	}
	const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
	const stylesSection = readme.split("## Styles, locale, and theme\n")[1].split("\n## ")[0];
	const cssBlock = stylesSection.match(/```css\n([\s\S]*?)\n```/);
	expect(cssBlock).toBeTruthy();
	const expectedImports = cssBlock![1].trim().split("\n");
	const globals = page.getByRole("region", { name: "app/globals.css", exact: true }).locator("code");
	await expect(globals).toHaveText(expectedImports.join("\n"), { useInnerText: true });
	async function expectStyles(label: string, lines: string[]) {
		await expect(instructions).toContainText("https://tensquads-ui-preview.moe-678.workers.dev/start.md");
		const stylesheet = page.getByRole("region", { name: label, exact: true }).locator("code");
		await expect(stylesheet).toHaveText(lines.join("\n"), { useInnerText: true });
		const imports = (await instructions.innerText()).split("\n").filter((line) => /^@?import "@tensquads/.test(line));
		expect(imports).toEqual(lines);
	}
	// A new Vite app takes the same files in src/main.tsx.
	const viteImports = expectedImports.map((line) => line.replace("@import", "import"));
	await expectStyles("src/main.tsx", viteImports);
	await expect(instructions).toContainText("npm run dev");
	await expect(page.locator("[aria-labelledby=react-heading]")).toContainText("npm run dev");
	await app.press("ArrowRight");
	await expect(page.getByRole("radio", { name: "Existing app" })).toBeChecked();
	await expect(project).toContainText("npm ls react react-dom");
	await expect(instructions).toContainText("npm ls react react-dom");
	await expect(instructions).not.toContainText("npm create vite");
	await expect(instructions).toContainText("@layer ui-sdk, tensquads");
	await expectStyles("Global stylesheet", expectedImports);
	await expectAccessible(page);
	await details.locator("summary").press("Space");
	await expect(instructions).toBeHidden();
	await page.getByRole("link", { name: "Colour", exact: true }).focus();
	await page.keyboard.press("Tab");
	const proof = page.getByRole("button", { name: "Test button" });
	await expect(proof).toBeFocused();
	await proof.press("Enter");
	await expect(page.locator(".setup-proof").getByRole("status")).toHaveText("Button activated");
	const twin = await page.request.get("/get-started.md");
	expect(await twin.text()).toContain(releaseCommand);
});
