import { expect, type Page, test } from "@playwright/test";
import { isRouteSelected } from "./helpers/e2e-filters";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

const stage = (page: Page, component: string) => page.locator(`.component-card__stage[data-component="${component}"]`);
const card = (page: Page, component: string) => page.getByRole("link", { name: new RegExp(`^${component} `) });

/** CSS animations that run inside any card preview. */
const runningAnimations = (page: Page) =>
	page.evaluate(
		() =>
			document
				.getAnimations()
				.filter(
					(animation) =>
						animation.playState === "running" &&
						(animation.effect as KeyframeEffect | null)?.target?.closest("[data-play-card] [inert]"),
				).length,
	);

test.describe("component cards", () => {
	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");

	test.beforeEach(async ({ page }) => {
		await openPreview(page, enLight, "/components");
		await expect(page.locator(".component-card__specimen").first()).toHaveAttribute("data-scaled", "true");
	});

	test("a preview rests until its card is hovered, then plays once", async ({ page }) => {
		await expect(page.locator(".component-card__stage[data-play]")).toHaveCount(0);
		await expect.poll(() => runningAnimations(page)).toBe(0);
		const toggle = stage(page, "Switch").locator('[role="switch"]');
		await expect(toggle).toHaveAttribute("aria-checked", "true");

		await card(page, "Switch").hover();
		await expect(stage(page, "Switch")).toHaveAttribute("data-play", "true");
		await expect(toggle).toHaveAttribute("aria-checked", "false");

		// It returns to rest with the pointer still on the card.
		await expect(stage(page, "Switch")).not.toHaveAttribute("data-play");
		await expect(toggle).toHaveAttribute("aria-checked", "true");
	});

	test("one card plays at a time and leaving stops it", async ({ page }) => {
		await card(page, "Progress").hover();
		await expect(stage(page, "Progress")).toHaveAttribute("data-play", "true");
		await card(page, "Skeleton").hover();
		await expect(stage(page, "Skeleton")).toHaveAttribute("data-play", "true");
		await expect(page.locator(".component-card__stage[data-play]")).toHaveCount(1);
		await page.getByRole("heading", { level: 1 }).hover();
		await expect(page.locator(".component-card__stage[data-play]")).toHaveCount(0);
	});

	test("keyboard focus plays the preview and the preview takes no focus", async ({ page }) => {
		await card(page, "Button").focus();
		await page.keyboard.press("Tab");
		await expect(card(page, "Chip")).toBeFocused();
		await expect(stage(page, "Chip")).toHaveAttribute("data-play", "true");
		await page.keyboard.press("Tab");
		await expect(card(page, "CodeBlock")).toBeFocused();
		await expect(stage(page, "CodeBlock")).toHaveAttribute("data-play", "true");
		await expect(page.locator(".component-card__stage[data-play]")).toHaveCount(1);
		await expect(stage(page, "CodeBlock")).toHaveAttribute("aria-hidden", "true");
		await expect(card(page, "Switch")).toHaveAccessibleName("Switch OpenUI Turn a setting on or off.");
	});

	test("keyboard focus changes selections and animates the current stage owner", async ({ page }) => {
		await page.keyboard.press("Tab");
		const tab = stage(page, "Tabs").locator('[role="tab"][aria-selected="true"]');
		const currentPage = stage(page, "Pagination").locator('[aria-current="page"]');
		const themes = stage(page, "ThemeToggle").locator("button");
		const market = stage(page, "StageTrack").locator('[aria-current="step"]').filter({ hasText: "Market" });
		const owner = market.locator("[data-animated]");

		await expect(tab).toHaveText("Overview");
		await card(page, "Tabs").focus();
		await expect(tab).toHaveText("Fulfillment");
		await expect(currentPage).toHaveText("3");
		await card(page, "Pagination").focus();
		await expect(currentPage).toHaveText("4");
		await expect(tab).toHaveText("Overview");
		await card(page, "ThemeToggle").focus();
		await expect(themes.first()).toHaveAttribute("aria-label", "Switch to light theme");
		await expect(themes.last()).toHaveAttribute("aria-label", "Switch to dark theme");
		await expect(currentPage).toHaveText("3");
		await expect(owner).toHaveAttribute("data-state", "planning");
		await card(page, "StageTrack").focus();
		await expect(owner).toHaveAttribute("data-state", "running");
		await expect(themes.first()).toHaveAttribute("aria-label", "Switch to dark theme");
		await expect(themes.last()).toHaveAttribute("aria-label", "Switch to light theme");
		await card(page, "StageTrack").blur();
		await expect(owner).toHaveAttribute("data-state", "planning");
	});

	test("touch and reduced motion do not play", async ({ page }) => {
		await card(page, "Switch").dispatchEvent("pointerenter", { pointerType: "touch" });
		await expect(stage(page, "Switch")).not.toHaveAttribute("data-play");

		await page.emulateMedia({ reducedMotion: "reduce" });
		await card(page, "Switch").hover();
		await card(page, "Progress").focus();
		await expect(page.locator(".component-card__stage[data-play]")).toHaveCount(0);
	});
});

test("a template card plays its miniature on hover and rests after it", async ({ page }) => {
	test.skip(!isRouteSelected("/templates"), "Route /templates not in E2E_ROUTES");
	await openPreview(page, enLight, "/templates");
	const stages = page.locator(".tpl-card__stage, .tpl-featured__stage");
	await expect(stages.and(page.locator("[data-play]"))).toHaveCount(0);
	const dashboard = page.locator(".tpl-card", { hasText: "Dashboard" }).first();
	await dashboard.hover();
	await expect(dashboard.locator(".tpl-card__stage")).toHaveAttribute("data-play", "true");
	await expect(dashboard.locator(".tpl-card__stage")).toHaveAttribute("aria-hidden", "true");
	await expect(stages.and(page.locator("[data-play]"))).toHaveCount(1);
	await expect(stages.and(page.locator("[data-play]"))).toHaveCount(0);
});
