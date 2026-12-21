import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

// Task 005: build states, one why note, keyboard dismissal, and independent frame controls.
test("WebsiteBuildFrame progresses from mixed build states to a ready site", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	const section = (id: string) => frame.locator(`[data-section-id="${id}"]`);
	await expect(frame).toHaveAttribute("data-status", "building");
	await expect(section("hero")).toHaveAttribute("data-state", "done");
	await expect(section("menu")).toHaveAttribute("data-state", "building");
	await expect(section("location")).toHaveAttribute("data-state", "queued");
	await expect(section("location").locator('[data-slot="website-build-frame-skeleton"]').first()).toBeVisible();
	await expect(section("location").getByText("Counter pickup in 12 min")).toBeHidden();
	await expect(section("location").locator('[data-slot="website-build-frame-section-content"]')).toHaveAttribute(
		"inert",
		"",
	);
	await expect(frame.locator('[data-slot="website-build-frame-step"]')).toHaveCount(4);
	await page.getByRole("radio", { name: "Ready", exact: true }).click();
	await expect(frame).toHaveAttribute("data-status", "ready");
	await expect(frame.locator('[data-slot="website-build-frame-section"][data-state="done"]')).toHaveCount(4);
	await expect(frame.locator('[data-slot="website-build-frame-skeleton"]')).toHaveCount(0);
	await expect(section("location")).toContainText("Counter pickup in 12 min");
});

test("WebsiteBuildFrame opens one why note and dismisses from either entry point", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	const notes = frame.locator('[data-slot="website-build-frame-why"]');
	const hero = frame.locator('[data-section-id="hero"]');
	const story = frame.locator('[data-section-id="story"]');
	await hero.getByRole("button", { name: "Order from interactive menu", exact: true }).click();
	await expect(hero.locator('[data-slot="accordion-trigger"]')).toHaveAttribute("aria-expanded", "true");
	const trigger = story.locator('[data-slot="accordion-trigger"]');
	await trigger.press("Enter");
	await expect(notes).toHaveCount(1);
	await expect(notes).toContainText("119 customer reviews");
	await expect(notes.getByRole("img")).toBeVisible();
	await expect(hero).toHaveAttribute("data-selected", "false");
	await trigger.press("Escape");
	await expect(notes).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await trigger.press("Space");
	await expect(notes).toHaveCount(1);
	await trigger.press("Escape");
	const rail = frame.locator('[data-slot="website-build-frame-step"]').nth(2);
	await rail.click();
	await expect(notes).toContainText("Area average");
	await rail.press("Escape");
	await expect(notes).toHaveCount(0);
	await expect(rail).toBeFocused();
	await story.locator(".ts-wbf__section-body").click();
	await expect(notes).toContainText("119 customer reviews");
});

test("WebsiteBuildFrame switches device and Arabic site inside an English page", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	await frame.getByRole("radio", { name: "Mobile", exact: true }).click();
	await expect(frame).toHaveAttribute("data-device", "mobile");
	await frame.getByRole("radio", { name: "العربية", exact: true }).click();
	const content = frame.locator('[data-slot="website-build-frame-content"]');
	await expect(content).toHaveAttribute("lang", "ar");
	await expect(content).toHaveAttribute("dir", "rtl");
	await expect(content).toContainText("برجر سماش");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
	await frame.getByRole("radio", { name: "English", exact: true }).click();
	await frame.getByRole("radio", { name: "Desktop", exact: true }).click();
	await expect(content).toHaveAttribute("dir", "ltr");
	await expect(frame).toHaveAttribute("data-device", "desktop");
});

test("WebsiteBuildFrame reduced motion keeps sections and notes still", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	const sectionMotion = frame.locator(".ts-wbf__section, .ts-wbf__why, .ts-wbf__building-dot");
	await expect(frame.locator('[data-section-id="hero"]')).toBeVisible();
	await expect(
		sectionMotion.evaluateAll((elements) => elements.flatMap((element) => element.getAnimations()).length),
	).resolves.toBe(0);
	await frame.locator('[data-section-id="story"] [data-slot="accordion-trigger"]').click();
	await expect(frame.locator('[data-slot="website-build-frame-why"]')).toContainText("119 customer reviews");
	await expect(
		sectionMotion.evaluateAll((elements) => elements.flatMap((element) => element.getAnimations()).length),
	).resolves.toBe(0);
});

// Task v0.23-005: Play steps through the sections; the frame follows the build and keeps unfinished content inert.
test("WebsiteBuildFrame plays the build section by section and follows it", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	const section = (id: string) => frame.locator(`[data-section-id="${id}"]`);
	const play = page.getByRole("button", { name: "Play", exact: true });
	await play.click();
	await expect(page.getByRole("button", { name: "Stop", exact: true })).toBeVisible();
	await expect(section("hero")).toHaveAttribute("data-state", "building");
	await expect(section("story")).toHaveAttribute("data-state", "queued");
	const cta = section("hero").locator(".ts-wbf__section-children button");
	await cta.focus();
	await expect(cta).not.toBeFocused();
	await expect(section("hero").locator('[data-slot="website-build-frame-section-content"]')).toHaveAttribute(
		"inert",
		"",
	);

	for (const id of ["story", "menu", "location"]) {
		await expect(section(id)).toHaveAttribute("data-state", "building");
		await expect(section(id)).toBeInViewport();
	}
	await expect(frame).toHaveAttribute("data-status", "ready");
	await expect(frame.locator('[data-slot="website-build-frame-section"][data-state="done"]')).toHaveCount(4);
	await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
	await expect(section("hero").getByRole("button", { name: "Order from interactive menu" })).toBeVisible();
	await expect(section("hero").locator('[data-slot="website-build-frame-section-content"]')).not.toHaveAttribute(
		"inert",
		/.*/,
	);
});

test("WebsiteBuildFrame reduced motion fades a building section in as one block", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/WebsiteBuildFrame");
	const frame = page.locator('[data-slot="website-build-frame"]').first();
	const hero = frame.locator('[data-section-id="hero"]');
	await page.getByRole("button", { name: "Play", exact: true }).click();
	await expect(hero).toHaveAttribute("data-state", "building");
	const animationNames = await hero.evaluate((element) =>
		element
			.getAnimations({ subtree: true })
			.map((animation) => (animation as CSSAnimation).animationName)
			.filter(Boolean),
	);
	expect(animationNames.length).toBeGreaterThan(0);
	expect(new Set(animationNames)).toEqual(new Set(["ts-wbf-fade"]));
});
