import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

type TrackMotion = { stage: string | null; properties: string[] };

declare global {
	interface Window {
		stageTrackMotion: TrackMotion[];
		stageTrackRunningMotion: () => TrackMotion[];
	}
}

test("StageTrack fades only on mount and stage changes under reduced motion (D58)", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.addInitScript(() => {
		window.stageTrackMotion = [];
		window.stageTrackRunningMotion = () =>
			Array.from(document.querySelectorAll('[data-slot="stage-track"]')).flatMap((root) =>
				root.getAnimations({ subtree: true }).flatMap((animation) => {
					const effect = animation.effect;
					if (
						animation.playState !== "running" ||
						!(effect instanceof KeyframeEffect) ||
						!(effect.target instanceof Element) ||
						effect.target.closest('[data-slot="squadmate"]')
					) {
						return [];
					}
					const properties = Array.from(
						new Set(
							effect
								.getKeyframes()
								.flatMap((frame) =>
									Object.keys(frame).filter(
										(key) => !["offset", "computedOffset", "easing", "composite"].includes(key),
									),
								),
						),
					);
					return [
						{
							stage: root.querySelector('[aria-current="step"]')?.getAttribute("aria-label") ?? null,
							properties,
						},
					];
				}),
			);
		const record = () => window.stageTrackMotion.push(...window.stageTrackRunningMotion());
		document.addEventListener("animationstart", record);
		document.addEventListener("transitionrun", record);
	});
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/StageTrack");
	const track = page.getByRole("region", { name: "Interactive stage track", exact: true });
	await expect(track.getByRole("listitem", { name: "Website, current", exact: true })).toHaveAttribute(
		"aria-current",
		"step",
	);
	await expect.poll(() => page.evaluate(() => window.stageTrackMotion.length)).toBeGreaterThan(0);

	const expectFadeOnly = async () => {
		const motion = await page.evaluate(() => [...window.stageTrackMotion, ...window.stageTrackRunningMotion()]);
		expect(motion.length).toBeGreaterThan(0);
		for (const { properties } of motion) expect(properties).toEqual(["opacity"]);
	};
	await expectFadeOnly();

	for (const stage of ["Market", "Launch", "Idea", "Website"]) {
		await page.evaluate(() => {
			window.stageTrackMotion = [];
		});
		await page
			.getByRole("radiogroup", { name: "Stage", exact: true })
			.getByRole("radio", { name: stage, exact: true })
			.click();
		await expect(track.getByRole("listitem", { name: `${stage}, current`, exact: true })).toHaveAttribute(
			"aria-current",
			"step",
		);
		await expect
			.poll(() =>
				page.evaluate((name) => window.stageTrackMotion.some((entry) => entry.stage === `${name}, current`), stage),
			)
			.toBe(true);
		await expectFadeOnly();
	}
});
