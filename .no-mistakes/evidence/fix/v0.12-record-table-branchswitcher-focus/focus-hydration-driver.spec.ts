import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openPreview, waitForAnimationsToSettle } from "./helpers/preview";

const evidence = "~/.no-mistakes/evidence/01M97XRDQFRHWDDXNGWR8DG1GW";
const state = { locale: "en", direction: "ltr", theme: "light" } as const;

// Oracle: the BranchSwitcher keyboard contract requires focus to move to the
// enabled opposite button at either boundary, including pre-hydration focus.
for (const side of ["Next", "Previous"] as const) {
	test(`SSR ${side} focus survives hydration and hands off at the boundary`, async ({ page }) => {
		let release!: () => void;
		const gate = new Promise<void>((resolve) => { release = resolve; });
		await page.route(/\.js(?:\?|$)/, async (route) => { await gate; await route.continue(); });
		try {
			await page.goto("/components/BranchSwitcher?locale=en&theme=light&dir=ltr", { waitUntil: "commit" });
			const group = page.getByRole("group", { name: "Reply versions" }).first();
			await expect(group).toContainText("2 of 3");
			await expect(page.locator("html")).not.toHaveAttribute("data-hydrated", "true");
			const focused = group.getByRole("button", { name: `${side} version` });
			await focused.focus();
			await expect(focused).toBeFocused();
			await focused.evaluate((element) => { (window as any).ssrFocused = element; });
			release();
			await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
			expect(await focused.evaluate((element) => element === (window as any).ssrFocused)).toBe(true);
			await expect(focused).toBeFocused();
			await page.keyboard.press(side === "Next" ? "ArrowRight" : "ArrowLeft");
			await expect(group).toContainText(side === "Next" ? "3 of 3" : "1 of 3");
			await expect(focused).toBeDisabled();
			await expect(group.getByRole("button", { name: `${side === "Next" ? "Previous" : "Next"} version` })).toBeFocused();
			await group.scrollIntoViewIfNeeded();
			await page.screenshot({ path: `${evidence}/prehydration-${side.toLowerCase()}.png` });
			await writeFile(`${evidence}/prehydration-${side.toLowerCase()}.json`, JSON.stringify({
				focusedBeforeScripts: `${side} version`, sameSSRNodeAfterHydration: true,
				count: await group.innerText(), disabled: await focused.isDisabled(),
				activeAfterBoundary: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")),
			}, null, 2));
		} finally { release(); }
	});
}

test("missed focus event still hands off using the browser active element", async ({ page }) => {
	await openPreview(page, state, "/components/BranchSwitcher");
	const group = page.getByRole("group", { name: "Reply versions" }).first();
	for (const side of ["Next", "Previous"] as const) {
		await group.evaluate((element) => {
			const stop = (event: Event) => event.stopImmediatePropagation();
			element.addEventListener("focus", stop, { capture: true, once: true });
			element.addEventListener("focusin", stop, { capture: true, once: true });
		});
		const target = group.getByRole("button", { name: `${side} version` });
		await target.focus();
		await expect(target).toBeFocused();
		await page.keyboard.press(side === "Next" ? "ArrowRight" : "ArrowLeft");
		if (side === "Previous") await page.keyboard.press("ArrowLeft");
		await expect(target).toBeDisabled();
		await expect(group.getByRole("button", { name: `${side === "Next" ? "Previous" : "Next"} version` })).toBeFocused();
	}
	await group.scrollIntoViewIfNeeded();
	await page.screenshot({ path: `${evidence}/missed-focus-event.png` });
});

test("delayed route chunk blocks hydration readiness and animation settling", async ({ page }) => {
	let release!: () => void;
	let requested!: () => void;
	const gate = new Promise<void>((resolve) => { release = resolve; });
	const held = new Promise<void>((resolve) => { requested = resolve; });
	await page.addInitScript(() => {
		(window as any).animationReads = [];
		const original = document.getAnimations.bind(document);
		document.getAnimations = (...args) => {
			(window as any).animationReads.push({ hydrated: document.documentElement.dataset.hydrated });
			return original(...args);
		};
	});
	await page.route(/\/components\._name-[^/]+\.js$/, async (route) => {
		requested(); await gate; await route.continue();
	});
	try {
		await page.goto("/components/BranchSwitcher?locale=en&theme=light&dir=ltr", { waitUntil: "commit" });
		await held;
		await expect(page.getByRole("group", { name: "Reply versions" }).first()).toContainText("2 of 3");
		await expect(page.locator("html")).not.toHaveAttribute("data-hydrated", "true");
		const settling = waitForAnimationsToSettle(page);
		await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
		expect(await page.evaluate(() => (window as any).animationReads)).toEqual([]);
		await page.screenshot({ path: `${evidence}/route-chunk-held.png` });
		release();
		await settling;
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		const reads = await page.evaluate(() => (window as any).animationReads);
		expect(reads.length).toBeGreaterThan(0);
		expect(reads.every((read: { hydrated?: string }) => read.hydrated === "true")).toBe(true);
		const next = page.getByRole("group", { name: "Reply versions" }).first().getByRole("button", { name: "Next version" });
		await next.focus();
		await page.keyboard.press("ArrowRight");
		await expect(next).toBeDisabled();
		await writeFile(`${evidence}/route-chunk-order.json`, JSON.stringify({ markerAbsentWhileChunkHeld: true, animationReadsWhileHeld: [], animationReadsAfterRelease: reads, firstKeyboardInteractionWorked: true }, null, 2));
	} finally { release(); }
});
