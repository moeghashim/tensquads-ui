import { expect, type Locator, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

function infiniteAnimations(panel: Locator) {
	return panel.evaluate(
		(el) =>
			el
				.getAnimations({ subtree: true })
				.filter((anim) => anim.playState === "running" && anim.effect?.getTiming().iterations === Infinity).length,
	);
}

function finiteAnimations(panel: Locator) {
	return panel.evaluate(
		(el) =>
			el
				.getAnimations({ subtree: true })
				.filter((anim) => anim.playState !== "finished" && anim.effect?.getTiming().iterations !== Infinity).length,
	);
}

async function expectStillFills(panel: Locator) {
	expect(await finiteAnimations(panel.getByRole("progressbar"))).toBe(0);
	expect(await finiteAnimations(panel.locator('[data-slot="build-status-meter"]'))).toBe(0);
}

test("BuildStatus hands the work from one stage to the next", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const panel = page.getByRole("region", { name: "Build status · Stage handoff", exact: true });
	await expect(panel.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();
	await expect(panel.getByRole("list", { name: "Done" }).getByRole("listitem")).toHaveCount(1);
	await expect.poll(() => finiteAnimations(panel)).toBe(0);

	const next = page.getByRole("button", { name: "Next stage", exact: true });
	const task = panel.locator('[data-slot="build-status-status"]');
	await page.getByRole("button", { name: "Previous stage", exact: true }).click();
	await expect(task).toHaveText("Task 2 of 4");
	await expect(panel).not.toHaveAttribute("data-handoff");
	await next.click();
	await expect(task).toHaveText("Task 1 of 4");
	await expect(panel).not.toHaveAttribute("data-handoff");
	await expect.poll(() => finiteAnimations(panel)).toBe(0);

	// Read the panel right after React commits the click, while the handoff plays.
	const started = await next.evaluate(async (button) => {
		const root = document.querySelector('[data-testid="build-status-handoff"]');
		if (!root || !(button instanceof HTMLElement)) throw new Error("Missing handoff preview");
		await new Promise<void>((resolve) => {
			const observer = new MutationObserver(() => {
				observer.disconnect();
				resolve();
			});
			observer.observe(root, { childList: true, subtree: true });
			button.click();
		});
		const portraits = ['[data-slot="build-status-squadmate"]', '[data-ts-layout-key="mate:market"]'].map(
			(selector) => root.querySelector(selector)?.getAnimations().length ?? 0,
		);
		const entrances = ["title", "status", "scene"].map((slot) => {
			const element = root.querySelector(`[data-slot="build-status-${slot}"]`);
			const animation = element?.getAnimations().find((item) => item.playState === "running");
			if (!animation || element?.closest("[inert]")) throw new Error(`No running entrance on live ${slot}`);
			const effect = animation.effect;
			if (!(effect instanceof KeyframeEffect)) throw new Error(`Missing ${slot} entrance`);
			const { delay, duration } = effect.getTiming();
			const frames = effect.getKeyframes();
			return { delay, duration, rises: frames.some((frame) => frame.opacity === "0" && frame.transform) };
		});
		return { handoff: root.hasAttribute("data-handoff"), portraits, entrances };
	});
	expect(started.handoff).toBe(true);
	const [title, status, scene] = started.entrances;
	expect(scene?.rises).toBe(true);
	expect(title).toEqual(scene);
	expect(status).toEqual(scene);
	expect(started.portraits.every((count) => count > 0)).toBe(true);

	await expect(task).toHaveText("Task 1 of 4");
	await expect(panel.getByText("Step 3 of 5", { exact: true })).toBeVisible();
	await expect(panel.getByRole("img", { name: "Step 3 of 5, Website" })).toBeVisible();
	await expect(panel.getByRole("group", { name: "Now" }).getByText("Angkor is building your website")).toBeVisible();
	const done = panel.getByRole("list", { name: "Done" }).getByRole("listitem");
	await expect(done).toHaveCount(2);
	await expect(done.nth(1)).toContainText("Market");
	await expect(panel).not.toHaveAttribute("data-handoff");
	await expect.poll(() => finiteAnimations(panel)).toBe(0);
	await expect(panel.locator("[data-handoff-enter]")).toHaveCount(0);
});

test("BuildStatus keeps the old card as an inert picture and settles a second change", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const panel = page.getByRole("region", { name: "Build status · Stage handoff", exact: true });
	await expect(panel.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();
	await expect.poll(() => finiteAnimations(panel)).toBe(0);

	const next = page.getByRole("button", { name: "Next stage", exact: true });
	// Read the panel right after React commits each click, while the handoff plays.
	await expect(panel.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "75");
	const seen = await next.evaluate(async (button) => {
		const root = document.querySelector('[data-testid="build-status-handoff"]');
		if (!root || !(button instanceof HTMLElement)) throw new Error("Missing handoff preview");
		const commit = () =>
			new Promise<void>((resolve) => {
				const observer = new MutationObserver(() => {
					observer.disconnect();
					resolve();
				});
				observer.observe(root, { childList: true, subtree: true });
				button.click();
			});
		const read = () => {
			const picture = root.querySelector<HTMLElement>(".ts-build-status__ghost");
			const ids = Array.from(root.querySelectorAll("[id]"), (element) => element.id);
			const bar = root.querySelector('[role="progressbar"]');
			const track = bar?.querySelector('[data-slot="progress-track"]')?.getBoundingClientRect();
			const fill = bar?.querySelector('[data-slot="progress-indicator"]');
			const animation = fill
				?.getAnimations()
				.find((item) => (item as CSSAnimation).animationName === "ts-build-status-fill");
			if (!track || !fill || !animation?.effect || !picture) throw new Error("Missing handoff picture or fill");
			const start = animation.currentTime;
			const duration = Number(animation.effect.getComputedTiming().duration);
			const positions = [0, 0.25, 0.5, 0.75, 1].map((fraction) => {
				animation.currentTime = duration * fraction;
				return (fill.getBoundingClientRect().right - track.left) / track.width;
			});
			animation.currentTime = start;
			return {
				pending: root.querySelector('[data-ts-layout-key="row:done:market"]')?.hasAttribute("data-handoff-enter"),
				positions,
				opacity: Number(getComputedStyle(picture).opacity),
				title: picture.querySelector(".ts-build-status__title")?.textContent,
				pictures: root.querySelectorAll(".ts-build-status__ghost").length,
				inert: picture?.inert ?? false,
				hidden: picture?.getAttribute("aria-hidden"),
				duplicateIds: ids.length - new Set(ids).size,
				dupes: ids.filter((id, i) => ids.indexOf(id) !== i),
				value: bar?.getAttribute("aria-valuenow"),
			};
		};
		await commit();
		const first = read();
		await commit();
		return [first, read()];
	});
	for (const [index, state] of seen.entries()) {
		const value = index === 0 ? 25 : 60;
		expect(state).toMatchObject({ pictures: 1, inert: true, hidden: "true", duplicateIds: 0, value: String(value) });
		expect(state.pending).toBe(true);
		expect(state.title).toBe("Machu is searching the web");
		expect(state.opacity).toBeGreaterThan(0);
		expect(state.positions[0]).toBeCloseTo(0);
		expect(state.positions.at(-1)).toBeCloseTo(value / 100);
		expect(state.positions).toEqual([...state.positions].sort((a, b) => a - b));
	}

	await expect(panel.getByRole("img", { name: "Step 4 of 5, Menu" })).toBeVisible();
	await expect(panel).not.toHaveAttribute("data-handoff");
	await expect(panel.locator(".ts-build-status__ghost")).toHaveCount(0);
	await expect(panel.locator("[data-handoff-picture], [data-handoff-enter], [data-fresh]")).toHaveCount(0);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect.poll(() => infiniteAnimations(panel)).toBe(0);
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await expectStillFills(panel);
});

test("BuildStatus shows the static preview states with no input or button", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const first = page.getByRole("region", { name: "Build status · First stage running", exact: true });
	await expect(first).toHaveAttribute("data-state", "running");
	await expect(first.getByRole("img", { name: "Step 1 of 5, Business brief" })).toBeVisible();
	await expect(first.getByRole("list", { name: "Done" })).toHaveCount(0);

	const middle = page.getByRole("region", { name: "Build status · Middle stage running with a scene", exact: true });
	await expect(middle.getByRole("img", { name: "Step 3 of 5, Website" })).toBeVisible();
	await expect(middle.getByTestId("build-status-scene-placeholder")).toBeVisible();
	await expect(middle.getByRole("list", { name: "Done" }).getByRole("listitem")).toHaveCount(2);
	await expect(middle.getByRole("list", { name: "Next" }).getByRole("listitem")).toHaveCount(2);

	const done = page.getByRole("region", { name: "Build status · Every stage done", exact: true });
	await expect(done).toHaveAttribute("data-state", "done");
	await expect(done.getByRole("img", { name: "Step 5 of 5, Launch" })).toBeVisible();
	await expect(done.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
	await expect(done.getByRole("list", { name: "Next" })).toHaveCount(0);

	for (const panel of [first, middle, done]) {
		await expect(panel.getByRole("button")).toHaveCount(0);
		await expect(panel.getByRole("textbox")).toHaveCount(0);
	}
});

test("BuildStatus announces a complete stage once and then the new running stage", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const live = page.getByRole("region", { name: "Build status · Live events", exact: true });
	const status = live.getByRole("status");
	await expect(status).toHaveCount(1);
	await expect(status).toHaveText("");
	await expect(live.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();

	const send = page.getByRole("button", { name: "Send next event", exact: true });
	await send.click();
	await expect(live.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
	await expect(status).toHaveText("");

	await send.click();
	await send.click();
	await expect(live).toHaveAttribute("data-complete", "");
	await expect(live).toHaveAttribute("data-state", "running");
	await expect(live.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();
	await expect(live.getByText("Machu finished the market check")).toBeVisible();
	await expect(status).toHaveText("Market is done");

	await send.click();
	await expect(live).not.toHaveAttribute("data-complete");
	await expect(live.getByRole("img", { name: "Step 3 of 5, Website" })).toBeVisible();
	await expect(status).toHaveText("Now: Website");
	await expect(live.getByRole("list", { name: "Done" }).getByRole("listitem")).toHaveCount(2);
});

test("BuildStatus runs no loop for a complete stage or when every stage is done", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const middle = page.getByRole("region", { name: "Build status · Middle stage running with a scene", exact: true });
	await expect(middle).toHaveAttribute("data-state", "running");
	await expect.poll(() => infiniteAnimations(middle)).toBeGreaterThan(0);

	const complete = page.getByRole("region", { name: "Build status · Running stage complete", exact: true });
	await expect(complete).toHaveAttribute("data-state", "running");
	await expect(complete).toHaveAttribute("data-complete", "");
	await expect(complete.getByText("Machu finished the market check")).toBeVisible();
	await expect(complete.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
	expect(await infiniteAnimations(complete)).toBe(0);

	const done = page.getByRole("region", { name: "Build status · Every stage done", exact: true });
	await expect(done).toHaveAttribute("data-state", "done");
	expect(await infiniteAnimations(done)).toBe(0);
});

for (const reduction of ["media", "attribute"] as const) {
	test(`BuildStatus stops loops and fades changed text under reduced motion via ${reduction}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: reduction === "media" ? "reduce" : "no-preference" });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

		const live = page.getByTestId("build-status-live");
		if (reduction === "attribute") {
			await live.evaluate((el) => el.setAttribute("data-ts-motion-reduced", ""));
		}
		await expect(live.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "25");
		expect(await infiniteAnimations(live)).toBe(0);

		const send = page.getByRole("button", { name: "Send next event", exact: true });
		await send.click();
		await send.click();
		await send.click();
		await expect(live).toHaveAttribute("data-complete", "");

		const motion = await send.evaluate(async (button) => {
			const panel = document.querySelector('[data-testid="build-status-live"]');
			if (!panel || !(button instanceof HTMLElement)) throw new Error("Missing live preview");
			await new Promise<void>((resolve) => {
				const observer = new MutationObserver(() => {
					observer.disconnect();
					resolve();
				});
				observer.observe(panel, { childList: true, subtree: true });
				button.click();
			});
			// The new stage's bar and segment jump to their value: no animation on either.
			const fills = panel.querySelectorAll('[data-slot="progress-indicator"], [data-slot="build-status-segment"]');
			const running = Array.from(fills).flatMap((fill) => fill.getAnimations({ subtree: true }));
			if (running.length > 0) throw new Error(`Fill animations under reduced motion: ${running.length}`);
			return ["build-status-title", "build-status-status"].map((slot) => {
				const text = panel.querySelector(`[data-slot="${slot}"]`);
				const frames = text
					?.getAnimations()
					.flatMap(({ effect }) => (effect instanceof KeyframeEffect ? effect.getKeyframes() : []));
				return {
					text: text?.textContent,
					fades: frames?.some((frame) => frame.opacity === "0"),
					moves: frames?.some((frame) => "transform" in frame || "translate" in frame),
				};
			});
		});
		expect(motion).toEqual([
			{ text: "Angkor is building your website", fades: true, moves: false },
			{ text: "Task 1 of 4", fades: true, moves: false },
		]);
		expect(await infiniteAnimations(live)).toBe(0);
		await expect(live).not.toHaveAttribute("data-handoff");
		if (reduction === "attribute") await live.evaluate((el) => el.removeAttribute("data-ts-motion-reduced"));
		else await page.emulateMedia({ reducedMotion: "no-preference" });
		await expectStillFills(live);
	});
}

test("BuildStatus portraits pass side by side between tall and absent scenes", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");
	const panel = page.getByTestId("build-status-handoff");
	await expect(panel.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();
	await page.addStyleTag({
		content: `
			[data-testid="build-status-handoff"]:has([data-ts-layout-key="mate:idea"][data-slot="build-status-squadmate"])
				[data-slot="build-status-scene"] { min-block-size: 45rem }
			[data-testid="build-status-handoff"]:has([data-ts-layout-key="mate:market"][data-slot="build-status-squadmate"])
				[data-slot="build-status-scene"] { display: none }
		`,
	});
	for (const name of ["Previous stage", "Next stage"]) {
		await expect(panel).not.toHaveAttribute("data-handoff");
		const pass = await page.getByRole("button", { name, exact: true }).evaluate(async (button) => {
			const root = document.querySelector('[data-testid="build-status-handoff"]');
			if (!root || !(button instanceof HTMLElement)) throw new Error("Missing handoff preview");
			await new Promise<void>((resolve) => {
				const observer = new MutationObserver(() => {
					observer.disconnect();
					resolve();
				});
				observer.observe(root, { attributeFilter: ["data-handoff"] });
				button.click();
			});
			const idea = root.querySelector('[data-ts-layout-key="mate:idea"]');
			const market = root.querySelector('[data-ts-layout-key="mate:market"]');
			if (!idea || !market) throw new Error("Missing travelling portraits");
			const animations = [...idea.getAnimations(), ...market.getAnimations()];
			const bounds = root.getBoundingClientRect();
			const order = new Set<number>();
			for (let step = 0; step <= 80; step++) {
				for (const animation of animations) {
					animation.currentTime = (Number(animation.effect?.getTiming().duration) * step) / 80;
				}
				const a = idea.getBoundingClientRect();
				const b = market.getBoundingClientRect();
				const dx = a.left - b.left + (a.width - b.width) / 2;
				const dy = a.top - b.top + (a.height - b.height) / 2;
				order.add(Math.sign(dy));
				if (Math.hypot(dx, dy) < (a.width + b.width) / 2) return "overlap";
				if ([a, b].some((box) => box.left < bounds.left || box.right > bounds.right)) return "overflow";
			}
			return order.has(-1) && order.has(1) ? "passed" : "no crossing";
		});
		expect(pass).toBe("passed");
	}
});
