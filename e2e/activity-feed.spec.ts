import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

test("ActivityFeed renders states and announces newly completed steps in one live region", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ActivityFeed");

	const feed = page.getByRole("region", { name: "Interactive activity feed", exact: true });
	await expect(feed).toBeVisible();
	await expect(feed).toHaveAttribute("data-state", "running");

	const steps = feed.locator('[data-slot="activity-feed-step"]');
	await expect(steps).toHaveCount(3);
	await expect(steps.nth(0)).toHaveAttribute("data-state", "done");
	await expect(steps.nth(1)).toHaveAttribute("data-state", "running");
	await expect(steps.nth(2)).toHaveAttribute("data-state", "queued");

	// Only one polite live region inside the feed
	const liveRegions = feed.locator('[aria-live="polite"]');
	await expect(liveRegions).toHaveCount(1);
	await expect(liveRegions).toHaveText("");

	// Advance so step 2 finishes and announces
	await page.getByRole("button", { name: "Advance next step", exact: true }).click();
	await expect(steps.nth(1)).toHaveAttribute("data-state", "done");
	await expect(steps.nth(2)).toHaveAttribute("data-state", "running");
	await expect(liveRegions).toHaveText("Reading customer reviews: Done");

	// Advance so all steps finish
	await page.getByRole("button", { name: "Advance next step", exact: true }).click();
	await expect(feed).toHaveAttribute("data-state", "done");
	await expect(steps.nth(2)).toHaveAttribute("data-state", "done");
	await expect(liveRegions).toHaveText("Checking opening hours: Done");
});

test("ActivityFeed stops busy motion under prefers-reduced-motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ActivityFeed");

	const feed = page.getByRole("region", { name: "Interactive activity feed", exact: true });
	const runningMarker = feed.locator('[data-slot="activity-feed-marker"][data-state="running"]');
	await expect(runningMarker).toBeVisible();

	const runningAnimations = await runningMarker.evaluate(
		(el) => el.getAnimations({ subtree: true }).filter((anim) => anim.playState === "running").length,
	);
	expect(runningAnimations).toBe(0);
	await expect(feed.locator('[data-slot="activity-feed-state"]')).toHaveCount(3);
});
