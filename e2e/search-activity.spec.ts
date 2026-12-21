import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

test("SearchActivity steps through a host-driven search and announces findings once", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");

	const demo = page.getByRole("region", { name: "Demo web search", exact: true });
	const scene = demo.locator('[data-slot="search-activity"]');
	await expect(scene).toHaveAttribute("data-state", "searching");
	await expect(scene.locator('[data-slot="search-activity-field"]')).toHaveAttribute("aria-hidden", "true");

	const live = scene.getByRole("status");
	await expect(live).toHaveText("");
	const sources = scene.getByRole("list", { name: "Sources" });
	await expect(sources.getByRole("listitem")).toHaveCount(8);
	await expect(sources.getByRole("listitem").first()).toHaveText("Maps: Waiting");

	const next = demo.getByRole("button", { name: "Next step", exact: true });
	await next.click();
	await expect(scene.locator('[data-slot="search-activity-query"]')).toHaveText("specialty cafés within 3 km");
	await expect(scene.locator('[data-slot="search-activity-query"]')).toHaveAttribute("data-typing", "");

	await next.click();
	await expect(sources.getByRole("listitem").first()).toHaveText("Maps: Reading");
	await expect(scene).toHaveAttribute("data-reading", "");
	const maps = scene.locator('[data-slot="search-activity-pill"][data-place="0"]');
	await expect(maps).toHaveAttribute("data-state", "reading");
	await expect(maps).toHaveAttribute("data-from", "queued");

	for (let step = 0; step < 4; step++) await next.click();
	await expect(maps).toHaveAttribute("data-state", "done");
	await expect(scene.locator('[data-slot="search-activity-count"]')).toContainText("5 sources");
	await expect(live).toHaveText("");

	await next.click();
	await expect(scene.locator('[data-slot="search-activity-pill"][data-place="1"]')).toHaveAttribute(
		"data-state",
		"done",
	);
	await expect(live).toHaveText("");

	await next.click();
	await expect(scene.locator('[data-slot="search-activity-finding"]')).toHaveText(["9 cafés"]);
	await expect(live).toHaveText("Found: 9 cafés");
	await expect(scene.locator('[data-slot="search-activity-status"]')).toHaveText("Found · 9 cafés");
});

test("SearchActivity done state loops nothing", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");
	const done = page.getByRole("region", { name: "Done", exact: true }).locator('[data-slot="search-activity"]');
	await expect(done).toHaveAttribute("data-state", "done");
	await expect(done).not.toHaveAttribute("data-reading");
	await expect(done.locator('[data-slot="search-activity-pill"][data-state="done"]')).toHaveCount(8);
	const running = await done.evaluate(
		(el) =>
			el
				.getAnimations({ subtree: true })
				.filter((animation) => (animation.effect?.getTiming().iterations ?? 1) === Number.POSITIVE_INFINITY).length,
	);
	expect(running).toBe(0);
});

test("SearchActivity stops loops and travel under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");
	const searching = page
		.getByRole("region", { name: "Searching", exact: true })
		.locator('[data-slot="search-activity"]');
	await expect(searching).toHaveAttribute("data-reading", "");
	const running = await searching.evaluate(
		(el) => el.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
	);
	expect(running).toBe(0);
	await expect(searching.locator(".ts-search-activity__packet").first()).toBeHidden();
});

test("SearchActivity mirrors source places in RTL", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/SearchActivity");
	const scene = page.locator('[data-slot="search-activity"]').first();
	const field = await scene.locator('[data-slot="search-activity-field"]').boundingBox();
	const first = await scene.locator('[data-slot="search-activity-pill"][data-place="0"]').boundingBox();
	if (!field || !first) throw new Error("Field or pill has no box");
	expect(first.x + first.width / 2).toBeGreaterThan(field.x + field.width / 2);
});
