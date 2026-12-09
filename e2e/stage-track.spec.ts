import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

type TrackMotion = { stage: string | null; targetSlot: string | null; properties: string[] };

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
		const getStage = (root: Element) =>
			root.querySelector('[aria-current="step"]')?.getAttribute("aria-label") ?? null;
		const getTargetSlot = (target: Element) =>
			target.getAttribute("data-slot") ?? target.closest("[data-slot]")?.getAttribute("data-slot") ?? null;
		const getTrackRoot = (target: EventTarget | null) => {
			if (!(target instanceof Element) || target.closest('[data-slot="squadmate"]')) return null;
			return target.closest('[data-slot="stage-track"]');
		};
		const collectKeyframeProperties = (rules: CSSRuleList, name: string, properties: Set<string>) => {
			for (const rule of Array.from(rules)) {
				if (rule instanceof CSSKeyframesRule) {
					if (rule.name !== name) continue;
					for (const frame of Array.from(rule.cssRules)) {
						if (!(frame instanceof CSSKeyframeRule)) continue;
						for (let index = 0; index < frame.style.length; index += 1) {
							const property = frame.style.item(index);
							if (property) properties.add(property);
						}
					}
				} else if ("cssRules" in rule) {
					const nested = (rule as CSSGroupingRule).cssRules;
					if (nested) collectKeyframeProperties(nested, name, properties);
				}
			}
		};
		const findKeyframeProperties = (name: string) => {
			const properties = new Set<string>();
			for (const sheet of Array.from(document.styleSheets)) {
				let rules: CSSRuleList;
				try {
					rules = sheet.cssRules;
				} catch {
					continue;
				}
				collectKeyframeProperties(rules, name, properties);
			}
			return Array.from(properties);
		};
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
							stage: getStage(root),
							targetSlot: getTargetSlot(effect.target),
							properties,
						},
					];
				}),
			);
		document.addEventListener("transitionrun", (event) => {
			const root = getTrackRoot(event.target);
			if (!root || !(event.target instanceof Element)) return;
			window.stageTrackMotion.push({
				stage: getStage(root),
				targetSlot: getTargetSlot(event.target),
				properties: [event.propertyName],
			});
		});
		document.addEventListener("animationstart", (event) => {
			const root = getTrackRoot(event.target);
			if (!root || !(event.target instanceof Element)) return;
			window.stageTrackMotion.push({
				stage: getStage(root),
				targetSlot: getTargetSlot(event.target),
				properties: findKeyframeProperties(event.animationName),
			});
		});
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
