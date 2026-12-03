import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

declare global {
	interface Window {
		queueEntries: { id: string | null; name: string }[];
		queueSwapProperties: string[];
	}
}

const route = "/components/GenerationQueue";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("GenerationQueue renders gallery items and status", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, route);

	const gallery = page.locator('[data-slot="generation-queue"]').first();
	await expect(gallery).toBeVisible();
	await expect(gallery.getByRole("article")).toHaveCount(6);
	await expect(gallery.getByRole("status")).toHaveText("1 generating, 1 queued, 1 failed");
});

test("GenerationQueue keyboard roving focus and actions in en", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, route);

	const gallery = page.locator('[data-slot="generation-queue"]').first();
	const filterGroup = gallery.getByRole("radiogroup", {
		name: "Filter by media type",
	});
	const radios = filterGroup.getByRole("radio");
	await expect(radios).toHaveCount(4);

	const firstRadio = radios.nth(0);
	const secondRadio = radios.nth(1);
	const firstBox = await firstRadio.boundingBox();
	const secondBox = await secondRadio.boundingBox();
	expect(firstBox && secondBox && firstBox.x < secondBox.x).toBe(true);

	await firstRadio.focus();
	await page.keyboard.press("ArrowRight");
	await expect(secondRadio).toBeFocused();
	await expect(secondRadio).toHaveAttribute("aria-checked", "true");
	await expect(gallery.getByRole("article")).toHaveCount(3);

	await page.keyboard.press("ArrowLeft");
	await expect(firstRadio).toBeFocused();
	await expect(gallery.getByRole("article")).toHaveCount(6);

	const retryButton = gallery.getByRole("button", { name: "Retry" });
	await retryButton.click();
	await expect(gallery.getByRole("status")).toHaveText("2 generating, 1 queued, 0 failed");
});

test("GenerationQueue reduced motion keeps static progress", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, route);

	const gallery = page.locator('[data-slot="generation-queue"]').first();
	const progressFill = gallery.locator(".ts-generation-queue__progress-fill").first();
	await expect(progressFill).toBeVisible();
	const animations = await progressFill.evaluate(async (element: HTMLElement) => {
		element.style.inlineSize = "80%";
		await new Promise(requestAnimationFrame);
		return element.getAnimations().length;
	});
	expect(animations).toBe(0);
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
	test(`GenerationQueue enter and retry motion with ${reducedMotion}`, async ({ page }) => {
		await page.addInitScript(() => {
			window.queueEntries = [];
			window.queueSwapProperties = [];
			document.addEventListener("animationstart", (event) => {
				if (!(event.target instanceof Element) || !event.target.matches('[data-slot="generation-queue-tile"]')) {
					return;
				}
				for (const animation of event.target.getAnimations()) {
					if (animation instanceof CSSAnimation) {
						window.queueEntries.push({
							id: event.target.getAttribute("data-ts-layout-key"),
							name: animation.animationName,
						});
					}
				}
			});
			document.addEventListener("transitionrun", (event) => {
				if (
					!(event.target instanceof Element) ||
					!event.target.matches(
						'[data-ts-layout-key="g6"] [data-slot="generation-queue-tag"] .ts-motion-swap > [data-ts-off]',
					)
				) {
					return;
				}
				window.queueSwapProperties = event.target
					.getAnimations()
					.flatMap((animation) => (animation instanceof CSSTransition ? [animation.transitionProperty] : []))
					.sort();
			});
		});
		await page.emulateMedia({ reducedMotion });
		await openPreview(page, enLight, route);
		const gallery = page.locator('[data-slot="generation-queue"]').first();
		const tile = gallery.getByRole("article", { name: "Brass grinder macro detail" });
		await expect
			.poll(() => page.evaluate(() => window.queueEntries))
			.toContainEqual({
				id: "g6",
				name: reducedMotion === "reduce" ? "ts-motion-fade" : "ts-generation-enter",
			});
		const icons = tile.locator('[data-slot="generation-queue-tag"] .ts-motion-swap--icon > span');
		await expect(icons.nth(0)).not.toHaveAttribute("data-ts-off");
		await expect(icons.nth(1)).toHaveAttribute("data-ts-off", "");
		await tile.getByRole("button", { name: "Retry" }).click();
		await expect(icons.nth(0)).toHaveAttribute("data-ts-off", "");
		await expect(icons.nth(1)).not.toHaveAttribute("data-ts-off");
		await expect
			.poll(() => page.evaluate(() => window.queueSwapProperties))
			.toEqual(reducedMotion === "reduce" ? ["opacity"] : ["opacity", "scale"]);
		await expect(tile).toHaveAttribute("data-state", "running");
	});
}

test("GenerationQueue filter keys mirror in RTL", async ({ page }) => {
	await openPreview(page, arLight, route);
	const radios = page.locator('[data-slot="generation-queue"]').first().getByRole("radiogroup").getByRole("radio");
	await radios.nth(0).focus();
	await page.keyboard.press("ArrowLeft");
	await expect(radios.nth(1)).toBeChecked();
});
