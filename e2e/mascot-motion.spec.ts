import { expect, type Locator, type Page, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const path = "/foundations/mascots/motion";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

// CSS keyframes belong to the WebP fallback. A ready 3D scene turns them off.
async function usePortraitFallback(page: Page) {
	await page.route("**/SquadmateCanvas3D-*.js", (route) => route.abort());
}

function runningAnimations(locator: Locator) {
	return locator.evaluate(
		(element) =>
			element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
	);
}

test("mascot motion respects reduced motion in en", async ({ page }) => {
	await usePortraitFallback(page);
	await openPreview(page, enLight, "/foundations/mascots");
	await page.locator("main").getByRole("link", { name: "Mascot motion" }).click();
	await expect(page).toHaveURL(new RegExp(`${path}\\?locale=en&dir=ltr&theme=light$`));

	const gallery = page.locator(".mascot-motion__states");
	const mascots = gallery.locator("[data-animated]");
	await expect(mascots).toHaveCount(10);
	expect(
		await mascots.evaluateAll((elements) => elements.map((element) => element.getAttribute("data-state"))),
	).toEqual([
		"idle",
		"waiting",
		"planning",
		"running",
		"checking",
		"done",
		"sentback",
		"blocked",
		"escalated",
		"dropped",
	]);

	const running = gallery.locator('[data-state="running"]');
	await running.scrollIntoViewIfNeeded();
	await expect.poll(() => runningAnimations(running.locator(".ts-squadmate__motion"))).toBeGreaterThan(0);

	const checkingMotion = gallery.locator('[data-state="checking"] .ts-squadmate__motion');
	const scan = await checkingMotion.evaluate((motion) => {
		const animation = motion.getAnimations()[0];
		animation.pause();
		animation.currentTime = 0;
		const start = motion.getBoundingClientRect().x;
		animation.currentTime = 800;
		return motion.getBoundingClientRect().x - start;
	});
	expect(scan).toBeGreaterThan(0);

	const small = page.locator('.mascot-motion__sizes [data-state="escalated"][data-size="24"]');
	await small.scrollIntoViewIfNeeded();
	expect(await small.locator(".ts-squadmate__motion").evaluate((element) => element.getAnimations().length)).toBe(0);
	await expect.poll(() => runningAnimations(small)).toBe(1);

	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect
		.poll(() => page.locator(".mascot-motion").evaluate((element) => element.getAnimations({ subtree: true }).length))
		.toBe(0);
});

test("the motion controls pause, replay one-shots, and reduce motion", async ({ page }) => {
	await usePortraitFallback(page);
	await openPreview(page, enLight, path);
	const gallery = page.locator(".mascot-motion__states");
	const done = gallery.locator('[data-state="done"]');
	const running = gallery.locator('[data-state="running"]');
	await done.evaluate((el) => {
		el.setAttribute("data-replay-marker", "before");
	});
	await running.evaluate((el) => {
		el.setAttribute("data-replay-marker", "before");
	});
	await page.getByRole("button", { name: "Replay one-shots" }).click();
	await expect(done).not.toHaveAttribute("data-replay-marker", "before");
	await expect(running).toHaveAttribute("data-replay-marker", "before");
	const doneIterations = await done
		.locator(".ts-squadmate__motion")
		.evaluate((element) => element.getAnimations().map((animation) => animation.effect?.getTiming().iterations));
	expect(doneIterations.length).toBeGreaterThan(0);
	for (const iterations of doneIterations) {
		expect(iterations).toBe(1);
	}

	const pause = page.getByRole("button", { name: "Pause", exact: true });
	await pause.click();
	await expect(pause).toHaveAttribute("aria-pressed", "true");
	await running.scrollIntoViewIfNeeded();
	await expect.poll(() => runningAnimations(running)).toBe(0);
	await pause.click();
	await running.scrollIntoViewIfNeeded();
	await expect.poll(() => runningAnimations(running)).toBeGreaterThan(0);

	const reduce = page.getByRole("button", { name: "Reduce motion" });
	await reduce.click();
	await expect(reduce).toHaveAttribute("aria-pressed", "true");
	await expect.poll(() => running.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
});

test("Pisa moves from Waiting to Planning after the state fades in", async ({ page }) => {
	await usePortraitFallback(page);
	await openPreview(page, enLight, path);
	const flow = page.locator(".mascot-motion__flow");
	await flow.scrollIntoViewIfNeeded();
	await expect(flow.getByRole("img", { name: "Pisa, Waiting" })).toBeVisible();
	const planning = flow.locator('.ts-squadmate[data-state="planning"]');
	await expect(planning.getByRole("img", { name: "Pisa, Planning" })).toBeVisible();
	await expect(flow.locator('[aria-current="step"]')).toHaveText("Planning");
	await expect.poll(() => runningAnimations(planning)).toBeGreaterThan(0);
});

test("mascot motion mirrors inline direction in RTL", async ({ page }) => {
	await usePortraitFallback(page);
	await openPreview(page, arLight, path);
	const checkingMotion = page.locator('.mascot-motion__states [data-state="checking"] .ts-squadmate__motion');
	await checkingMotion.scrollIntoViewIfNeeded();
	const scan = await checkingMotion.evaluate((motion) => {
		const animation = motion.getAnimations()[0];
		animation.pause();
		animation.currentTime = 0;
		const start = motion.getBoundingClientRect().x;
		animation.currentTime = 800;
		return motion.getBoundingClientRect().x - start;
	});
	expect(scan).toBeLessThan(0);
});

test("the 3D stage switches mascots, actions and states and preserves settings in reduced motion", async ({ page }) => {
	await openPreview(page, enLight, path);
	const stage = page.getByRole("region", { name: "Interactive 3D Stage" });
	const canvas = stage.locator("[data-3d-ready][data-interactive] canvas");
	await expect(canvas).toBeVisible();
	await stage.getByRole("combobox").click();
	await expect(page.getByRole("option")).toHaveCount(13);
	await page.getByRole("option", { name: "Venice" }).click();
	await expect(stage.getByRole("img", { name: "Venice, Idle" })).toBeVisible();

	await expect(canvas).toBeVisible();
	await canvas.click({ position: { x: 150, y: 175 } });
	const button = (name: string) => stage.getByRole("button", { name, exact: true });
	for (const name of ["Walk", "Run", "Jump", "Wave", "0.25×", "Show 3D skeleton"]) {
		await button(name).click();
		await expect(button(name)).toHaveAttribute("aria-pressed", "true");
	}
	await button("Planning").click();
	await expect(button("Wave")).toHaveAttribute("aria-pressed", "false");
	await expect(stage.getByRole("img", { name: "Venice, Planning" })).toBeVisible();
	await button("Reduce motion").click();
	await expect(stage.locator("canvas")).toHaveCount(0);
	await expect(stage.getByRole("img", { name: "Venice, Planning" })).toBeVisible();
	await expect(button("0.25×")).toHaveAttribute("aria-pressed", "true");
	await expect(button("Show 3D skeleton")).toHaveAttribute("aria-pressed", "true");
});
