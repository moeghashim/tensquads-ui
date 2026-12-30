import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { buildDirectionPage, chartOffsets, openBuiltPage } from "./helpers/built-page";

// The gallery's own build keeps `:dir()`. An app's default Vite build rewrites it into a list of languages,
// so this spec builds a page that way and reads where the values land.
let built: string;

test.beforeAll(async () => {
	built = await mkdtemp(join(tmpdir(), "built-direction-"));
	await buildDirectionPage(built);
});

test.afterAll(async () => {
	await rm(built, { recursive: true, force: true });
});

for (const [page_, inner, name] of [
	["ar", "en", "an English block in an Arabic page"],
	["en", "ar", "an Arabic block in an English page"],
	["ar", "auto", 'an English dir="auto" block in an Arabic page'],
] as const) {
	test(`values stay on their labels in ${name}`, async ({ page }) => {
		await openBuiltPage(page, built, `page=${page_}&inner=${inner}`);
		const found = await chartOffsets(page);
		for (const offset of [found.first, found.last, ...found.scatter, ...found.run, found.hours])
			expect(offset).toBeLessThanOrEqual(2);
		expect(found.scatter).toHaveLength(3);
		expect(found.run.length).toBeGreaterThan(0);
		expect(found.slider).toBeCloseTo(0.2, 2);
		expect(found.edgeSlider).toBeCloseTo(0.2, 2);
		expect(found.halfStar).toBe("start");
		expect((await axeBuilder(page).include("#block").analyze()).violations).toEqual([]);
	});
}

for (const width of [390, 320]) {
	test(`ten stars stay in a chat card at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 700 });
		await openBuiltPage(page, built, "page=ar&inner=en&stars");
		const ratings = page.locator('[data-slot="rating"]');
		await expect(ratings).toHaveCount(2);
		for (const rating of await ratings.all()) {
			await expect(rating.locator('[data-slot="rating-item"]:visible')).toHaveCount(10);
		}
		const past = await ratings.evaluateAll((elements) =>
			elements.map((rating) => {
				const card = rating.closest(".ts-card")!.getBoundingClientRect();
				const stars = [...rating.children].map((star) => star.getBoundingClientRect());
				return Math.max(...stars.map((box) => Math.max(box.right - card.right, card.left - box.left)));
			}),
		);
		for (const over of past) expect(over).toBeLessThanOrEqual(0);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		expect((await axeBuilder(page).include("#stars").analyze()).violations).toEqual([]);
	});
}
