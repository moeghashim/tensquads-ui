import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

const infiniteRunning = (element: Element) =>
	element
		.getAnimations({ subtree: true })
		.filter(
			(animation) =>
				animation.playState === "running" && animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY,
		).length;

test("SiteBuildMap steps through sections from props and announces each finished section", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const region = page.getByRole("region", { name: "Interactive site build map", exact: true });
	const map = region.locator('[data-slot="site-build-map"]');
	const slots = map.locator('[data-slot="site-build-map-slot"]');
	const chips = map.getByRole("list", { name: "Site sections" }).getByRole("listitem");
	const live = map.getByRole("status");

	await expect(map).toHaveAttribute("data-state", "queued");
	await expect(slots).toHaveCount(4);
	await expect(chips).toHaveCount(4);
	await expect(map.locator('[data-slot="site-build-map-page"]')).toHaveAttribute("aria-hidden", "true");
	await expect(live).toHaveText("");
	expect(await map.evaluate(infiniteRunning)).toBe(0);

	const next = region.getByRole("button", { name: "Next step", exact: true });
	await next.click();
	await expect(slots.nth(0)).toHaveAttribute("data-state", "building");
	await expect(chips.nth(0)).toContainText("Hero: Building");
	await expect(map.locator('[data-slot="site-build-map-status"]')).toHaveText("Placing the headline");
	await expect(live).toHaveText("");

	await next.click();
	await next.click();
	await expect(slots.nth(0)).toHaveAttribute("data-state", "done");
	await expect(chips.nth(0)).toContainText("Hero: Done");
	await expect(live).toHaveText("Hero: Done");

	for (let step = 0; step < 9; step++) await next.click();
	await expect(map).toHaveAttribute("data-state", "done");
	await expect(live).toHaveText("Hours & location: Done");
	await expect(map.locator('[data-slot="site-build-map-status"]')).toHaveText("Website ready to review");
	expect(await map.evaluate(infiniteRunning)).toBe(0);
});

test("SiteBuildMap stops the drop, the light and the pulse under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SiteBuildMap");

	const region = page.getByRole("region", { name: "Interactive site build map", exact: true });
	const map = region.locator('[data-slot="site-build-map"]');
	await region.getByRole("button", { name: "Next step", exact: true }).click();
	await expect(map.locator('[data-slot="site-build-map-slot"]').first()).toHaveAttribute("data-state", "building");

	const names = await map.evaluate((element) => [
		...new Set(
			element.getAnimations({ subtree: true }).map((animation) => (animation as CSSAnimation).animationName),
		),
	]);
	expect(names.filter((name) => name !== "ts-motion-fade")).toEqual([]);
});
