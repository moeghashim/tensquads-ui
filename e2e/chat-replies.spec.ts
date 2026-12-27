import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";

const previewRequire = createRequire(new URL("../apps/preview/package.json", import.meta.url));
const { createServer } = await import(pathToFileURL(previewRequire.resolve("vite")).href);
let server: Awaited<ReturnType<typeof createServer>>;
let url: string;

test.beforeAll(async () => {
	const testInfo = test.info();
	server = await createServer({
		configFile: false,
		root: fileURLToPath(new URL("./fixtures/chat-replies", import.meta.url)),
		cacheDir: join(testInfo.project.outputDir, "vite-cache", String(testInfo.workerIndex)),
		server: { host: "127.0.0.1", port: 0, fs: { allow: [process.cwd()] } },
	});
	await server.listen();
	url = server.resolvedUrls.local[0];
});

test.afterAll(async () => {
	await server?.close();
});

test("every evidence reply fits a phone, logs no error and passes axe", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto(url);
	await expect(page.getByRole("article", { name: /^(before|draft) / })).toHaveCount(56);
	await page.evaluate(() => document.fonts.ready);

	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect(overflow).toBe(0);
	// One scan for each reply. The page repeats the same store data, so across replies the landmarks share names.
	const violations: string[] = [];
	for (let index = 0; index < 56; index += 1) {
		const results = await axeBuilder(page)
			.include(`main > article:nth-of-type(${index + 1})`)
			.analyze();
		for (const { id, nodes } of results.violations) violations.push(`reply ${index + 1}: ${id} ${nodes[0]?.html}`);
	}
	expect(violations).toEqual([]);
	expect(errors).toEqual([]);
});
