import { expect, type Locator, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const path = "/foundations/mascots/motion";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

function runningAnimations(locator: Locator) {
	return locator.evaluate(
		(element) =>
			element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
	);
}

test("mascot motion respects reduced motion in en", async ({ page }) => {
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
	await expect.poll(() => runningAnimations(running)).toBeGreaterThan(0);
	await expect.poll(() => runningAnimations(running.locator(".sm-raised").first())).toBeGreaterThan(0);

	const waitingFace = gallery.locator('[data-state="waiting"] .sm-face');
	const glance = await waitingFace.evaluate((face) => {
		const animation = face.getAnimations()[0];
		animation.pause();
		animation.currentTime = 0;
		const start = face.getBoundingClientRect().x;
		animation.currentTime = 3000;
		return face.getBoundingClientRect().x - start;
	});
	expect(glance).toBeLessThan(0);

	const small = page.locator('.mascot-motion__sizes [data-state="escalated"][data-size="24"]');
	await small.scrollIntoViewIfNeeded();
	expect(await small.locator(".sm-all").evaluate((element) => element.getAnimations().length)).toBe(0);
	expect(
		await small
			.locator(".sm-arm-l")
			.first()
			.evaluate((element) => element.getAnimations().length),
	).toBe(0);
	await expect.poll(() => runningAnimations(small)).toBe(1);

	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect
		.poll(() => page.locator(".mascot-motion").evaluate((element) => element.getAnimations({ subtree: true }).length))
		.toBe(0);
});

test("the motion controls pause, replay one-shots, and reduce motion", async ({ page }) => {
	await openPreview(page, enLight, path);
	const gallery = page.locator(".mascot-motion__states");
	const done = gallery.locator('[data-state="done"]');
	const running = gallery.locator('[data-state="running"]');
	const gradient = (mascot: Locator) => mascot.locator("radialGradient").first().getAttribute("id");
	const doneId = await gradient(done);
	const runningId = await gradient(running);
	await page.getByRole("button", { name: "Replay one-shots" }).click();
	await expect.poll(() => gradient(done)).not.toBe(doneId);
	await expect.poll(() => gradient(running)).toBe(runningId);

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
	await openPreview(page, enLight, path);
	const flow = page.locator(".mascot-motion__flow");
	await flow.scrollIntoViewIfNeeded();
	await expect(flow.getByRole("img", { name: "Pisa, Waiting" })).toBeVisible();
	const planning = flow.getByRole("img", { name: "Pisa, Planning" });
	await expect(planning).toBeVisible();
	await expect(flow.locator('[aria-current="step"]')).toHaveText("Planning");
	await expect.poll(() => runningAnimations(planning)).toBeGreaterThan(0);
});

test("mascot glance moves toward inline-start in RTL", async ({ page }) => {
	await openPreview(page, arLight, path);
	const face = page.locator('.mascot-motion__states [data-state="waiting"] .sm-face');
	await face.scrollIntoViewIfNeeded();
	const glance = await face.evaluate((element) => {
		const animation = element.getAnimations()[0];
		animation.pause();
		animation.currentTime = 0;
		const start = element.getBoundingClientRect().x;
		animation.currentTime = 3000;
		return element.getBoundingClientRect().x - start;
	});
	expect(glance).toBeGreaterThan(0);
});
