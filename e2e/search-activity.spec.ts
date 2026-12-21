import { expect, type Page, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

function packetTiming(scene: Element) {
	const running = scene.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running");
	const timings = (name: string) =>
		running
			.filter((animation) => animation instanceof CSSAnimation && animation.animationName === name)
			.map((animation) => {
				const { duration, delay, iterations } = animation.effect?.getTiming() ?? {};
				return { duration, delay, loops: iterations === Number.POSITIVE_INFINITY };
			});
	return { packets: timings("ts-search-activity-packet"), beats: timings("ts-search-activity-beat") };
}

test("SearchActivity steps through a host-driven search and announces findings once", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");

	const demo = page.getByRole("region", { name: "Demo web search", exact: true });
	const scene = demo.locator('[data-slot="search-activity"]');
	await expect(scene).toHaveAttribute("data-state", "searching");
	await expect(scene.locator('[data-slot="search-activity-field"]')).toHaveAttribute("aria-hidden", "true");

	expect(await scene.evaluate(packetTiming)).toEqual({ packets: [], beats: [] });

	const live = scene.getByRole("status");
	await expect(live).toHaveText("");
	const sources = scene.getByRole("list", { name: "Sources" });
	await expect(sources.getByRole("listitem")).toHaveCount(8);
	await expect(sources.getByRole("listitem").first()).toHaveText("Maps: Waiting");

	const next = demo.getByRole("button", { name: "Next step", exact: true });
	await next.click();
	await expect(scene.locator('[data-slot="search-activity-query"]')).toHaveText("specialty cafés within 3 km");
	await expect(scene.locator('[data-slot="search-activity-query"]')).toHaveAttribute("data-typing", "");
	const ring = scene.locator(".ts-search-activity__ring");
	await expect(ring).toHaveCount(1);
	// The ring waits 0.75 s and then grows for 1.1 s, so it is still pending or running here.
	expect(await ring.evaluate((el) => el.getAnimations().length)).toBe(1);

	await next.click();
	await expect(sources.getByRole("listitem").first()).toHaveText("Maps: Reading");
	await expect(scene).toHaveAttribute("data-reading", "");
	const maps = scene.locator('[data-slot="search-activity-pill"][data-place="0"]');
	await expect(maps).toHaveAttribute("data-state", "reading");
	await expect(maps).toHaveAttribute("data-from", "queued");

	await next.click();
	const pair = [
		{ duration: 1000, delay: 100, loops: true },
		{ duration: 1000, delay: 600, loops: true },
	];
	const expected = [...pair, ...pair];
	expect(await scene.evaluate(packetTiming)).toEqual({ packets: expected, beats: expected });

	for (let step = 0; step < 3; step++) await next.click();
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

const infiniteAnimations = (el: Element) =>
	el.getAnimations().filter((animation) => animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY)
		.length;

test("SearchActivity loops the reading state while it searches", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");
	const searching = page
		.getByRole("region", { name: "Searching", exact: true })
		.locator('[data-slot="search-activity"]');
	await expect(searching).toHaveAttribute("data-reading", "");
	for (const part of [
		".ts-search-activity__beat",
		".ts-search-activity__live-dot",
		".ts-search-activity__packet",
		'[data-slot="search-activity-pill"][data-state="reading"] .ts-search-activity__pulse',
	]) {
		const loops = await searching.locator(part).first().evaluate(infiniteAnimations);
		expect(loops, part).toBe(1);
	}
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

	const demo = page.getByRole("region", { name: "Demo web search", exact: true });
	const scene = demo.locator('[data-slot="search-activity"]');
	const next = demo.getByRole("button", { name: "Next step", exact: true });
	await next.click();
	const query = scene.locator('[data-slot="search-activity-query"]');
	await expect(query).toHaveAttribute("data-typing", "");
	await expect(query).toHaveText("specialty cafés within 3 km");
	expect(await query.evaluate((el) => el.getAnimations().length)).toBe(0);
	await expect(scene.locator(".ts-search-activity__ring")).toBeHidden();
	await expect(scene.locator(".ts-search-activity__caret")).toBeHidden();

	for (let step = 0; step < 4; step++) await next.click();
	const maps = scene.locator('[data-slot="search-activity-pill"][data-place="0"]');
	await expect(maps).toHaveAttribute("data-state", "done");
	const animations = await maps
		.locator("path")
		.evaluate((tick) =>
			tick.getAnimations().map((animation) => animation instanceof CSSAnimation && animation.animationName),
		);
	expect(animations).not.toContain("ts-search-activity-draw");
});

async function checkNarrowFindings(page: Page, label: string) {
	const scenes = page.locator('[data-narrow-specimen] [data-slot="search-activity"]');
	await expect(scenes).toHaveCount(2);
	await expect(scenes.locator('[data-slot="search-activity-finding"]')).toHaveText([label, label]);
	expect(await scenes.evaluateAll((items) => items.every((scene) => scene.scrollWidth <= scene.clientWidth))).toBe(
		true,
	);
}

test("SearchActivity mirrors source places in RTL", async ({ page }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components/SearchActivity");
	await checkNarrowFindings(page, "٦٥٧ تقييمًا تذكر وجبة الإفطار خلال أيام الأسبوع والقهوة المختصة");
	const scene = page.locator('[data-slot="search-activity"]').first();
	const field = await scene.locator('[data-slot="search-activity-field"]').boundingBox();
	const first = await scene.locator('[data-slot="search-activity-pill"][data-place="0"]').boundingBox();
	if (!field || !first) throw new Error("Field or pill has no box");
	expect(first.x + first.width / 2).toBeGreaterThan(field.x + field.width / 2);
});

test("SearchActivity keeps every pill inside the field and apart at narrow and normal widths", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SearchActivity");
	const scenes = page.locator('[data-slot="search-activity"]');
	await checkNarrowFindings(page, "657 reviews mentioning weekday breakfast and specialty coffee");
	const problems = await scenes.evaluateAll((elements) =>
		elements.flatMap((scene, index) => {
			const field = scene.querySelector('[data-slot="search-activity-field"]')?.getBoundingClientRect();
			if (!field) return [`scene ${index} has no field`];
			const pills = [...scene.querySelectorAll('[data-slot="search-activity-pill"]')].map((pill) =>
				pill.getBoundingClientRect(),
			);
			const out: string[] = [];
			pills.forEach((box, at) => {
				if (
					box.left < field.left - 0.5 ||
					box.right > field.right + 0.5 ||
					box.top < field.top - 0.5 ||
					box.bottom > field.bottom + 0.5
				)
					out.push(`scene ${index} (${Math.round(field.width)} px) pill ${at} leaves the field`);
				pills.slice(at + 1).forEach((other, offset) => {
					const apart =
						box.right <= other.left ||
						other.right <= box.left ||
						box.bottom <= other.top ||
						other.bottom <= box.top;
					if (!apart)
						out.push(`scene ${index} (${Math.round(field.width)} px) pills ${at} and ${at + offset + 1} touch`);
				});
			});
			return out;
		}),
	);
	expect(problems).toEqual([]);
});
