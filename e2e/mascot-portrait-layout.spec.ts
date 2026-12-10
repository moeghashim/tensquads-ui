import { expect, test } from "@playwright/test";
import mascots from "../design/mascots/mascots.json" with { type: "json" };
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

// Task 003: readable cards without overflow, and no layout shift as portraits load.
// A missing reserved ratio would move the cards after the held requests finish.
for (const width of [1440, 390]) {
	test(`mascot portraits fit at ${width}px`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width, height: 900 });
		await openPreview(page, enLight, "/foundations/mascots");
		const cards = page.locator(".foundation-mascot");
		await expect(cards).toHaveCount(13);
		for (const [index, card] of (await cards.all()).entries()) {
			const image = card.locator(":scope > img");
			await image.scrollIntoViewIfNeeded();
			await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
			await expect(card.locator("p").first()).toHaveText(mascots[index].namedAfter);
			for (const value of Object.values(mascots[index].palette)) {
				await expect(card.locator("dd")).toContainText([value]);
			}
			const violations = await card.evaluate((element) => {
				const bounds = element.getBoundingClientRect();
				return Array.from(element.querySelectorAll("h2, p, dt, dd, summary"))
					.filter((child) => {
						const rect = child.getBoundingClientRect();
						return (
							child.scrollWidth > child.clientWidth + 1 || rect.left < bounds.left || rect.right > bounds.right
						);
					})
					.map((child) => child.textContent);
			});
			expect(violations).toEqual([]);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		await page.evaluate(() => window.scrollTo(0, 0));
		const path = testInfo.outputPath("mascot-layout.png");
		await page.screenshot({ path, fullPage: true, animations: "disabled" });
		await testInfo.attach("mascot-layout.png", { path, contentType: "image/png" });
	});

	test(`mascot portraits reserve layout before loading at ${width}px on a 2x screen`, async ({
		browser,
	}, testInfo) => {
		const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
		const page = await context.newPage();
		let releaseImages: () => void = () => {};
		const imageGate = new Promise<void>((resolve) => {
			releaseImages = resolve;
		});
		await page.route(/\/[a-z]+-(?:320|640)(?:-[^/]*)?\.webp$/, async (route) => {
			await imageGate;
			await route.continue();
		});
		try {
			await openPreview(page, enLight, "/foundations/mascots");
			const cards = page.locator(".foundation-mascot");
			await expect(cards).toHaveCount(13);
			const geometry = () =>
				cards.evaluateAll((elements) =>
					elements.map((element) => {
						const box = element.getBoundingClientRect();
						return {
							x: box.x,
							y: box.y + window.scrollY,
							width: box.width,
							height: box.height,
						};
					}),
				);
			for (const card of await cards.all()) await card.scrollIntoViewIfNeeded();
			expect(
				await cards
					.locator(":scope > img")
					.evaluateAll((elements) => elements.every((el) => (el as HTMLImageElement).naturalWidth === 0)),
			).toBe(true);
			const before = await geometry();
			releaseImages();
			for (const image of await cards.locator(":scope > img").all()) {
				await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
				await expect
					.poll(() => image.evaluate((el: HTMLImageElement) => el.currentSrc))
					.toMatch(/-320(?:-[^/]*)?\.webp$/);
			}
			expect(await geometry()).toEqual(before);
			await testInfo.attach("reserved-layout.json", {
				body: JSON.stringify({ width, deviceScaleFactor: 2, before, after: await geometry() }, null, 2),
				contentType: "application/json",
			});
		} finally {
			releaseImages();
			await context.close();
		}
	});
}
