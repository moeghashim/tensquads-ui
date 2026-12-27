import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, type Page, test } from "@playwright/test";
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

function collectErrors(page: Page) {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	return errors;
}

test("the sales chart reaches Sunday without errors when streamed one character at a time", async ({ page }) => {
	const errors = collectErrors(page);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${url}?stream`);
	await expect(page.getByRole("button", { name: "Sun: 5,310" })).toBeVisible();
	await page.evaluate(async () => {
		await document.fonts.ready;
		await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
	});
	const results = await axeBuilder(page).include("main").analyze();
	expect(results.violations).toEqual([]);
	expect(errors).toEqual([]);
});

// Keep all replies on one page, but split the per-reply axe scans across tests.
const replyCount = 56;
const batchSize = 14;
for (let first = 1; first <= replyCount; first += batchSize) {
	const last = Math.min(first + batchSize - 1, replyCount);
	test(`evidence replies ${first}–${last} fit a phone, log no error and pass axe`, async ({ page }) => {
		const errors = collectErrors(page);
		await page.setViewportSize({ width: 390, height: 844 });
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto(url);
		await expect(page.getByRole("article", { name: /^(before|draft) / })).toHaveCount(replyCount);
		await page.evaluate(() => document.fonts.ready);

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		);
		expect(overflow).toBe(0);
		// One scan for each reply. The page repeats the same store data, so across replies the landmarks share names.
		const violations: string[] = [];
		for (let index = first; index <= last; index += 1) {
			const results = await axeBuilder(page).include(`main > article:nth-of-type(${index})`).analyze();
			for (const { id, nodes } of results.violations) violations.push(`reply ${index}: ${id} ${nodes[0]?.html}`);
		}
		expect(violations).toEqual([]);
		expect(errors).toEqual([]);
	});
}

for (const width of [390, 720]) {
	for (const locale of ["en", "ar"]) {
		// Arabic has its own day period text, so the cut time is checked in both languages.
		test(`a reply cuts no footer or time and draws equal controls: ${locale}, ${width}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });
			await page.goto(`${url}?layout&locale=${locale}`);
			await expect(page.getByRole("form")).toBeVisible();
			await page.evaluate(() => document.fonts.ready);
			const cut = await page
				.locator('.ts-stat-tile__foot, .ts-stat-tile__delta, [data-slot="time-input-segment"]')
				.evaluateAll((parts) =>
					parts.filter((part) => part.scrollWidth > part.clientWidth + 0.5).map((part) => part.textContent),
				);
			expect(cut).toEqual([]);
			const heights = await page
				.locator(
					'.ts-form :is([data-slot="field"] > [data-slot="input"], [data-slot="select-trigger"], [data-slot="time-input"], .ts-currency-input, .ts-phone-input)',
				)
				.evaluateAll((controls) => controls.map((control) => control.getBoundingClientRect().height));
			expect(heights).toHaveLength(5);
			expect(new Set(heights).size).toBe(1);
			const results = await axeBuilder(page).include("main .ts-chat-reply").analyze();
			expect(results.violations).toEqual([]);
		});
	}
}
