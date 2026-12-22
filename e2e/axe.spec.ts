import { expect, type Frame, type Page, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { openPreview, waitForAnimationsToSettle } from "./helpers/preview";

// A template page shows its template in a same-origin frame, and `settings` plays no live demo.
async function openTemplatePage(page: Page): Promise<Frame> {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/settings");
	await expect(page.frameLocator(".stage-frame").locator("html")).toHaveAttribute("data-hydrated", "true");
	await waitForAnimationsToSettle(page);
	const handle = await page.locator("iframe.stage-frame").elementHandle();
	const frame = await handle?.contentFrame();
	if (!frame) throw new Error("The template page has no preview frame");
	return frame;
}

/** Adds one element for each fault, on top of the document. */
function addFaults(frame: Frame, prefix: string) {
	return frame.evaluate((id) => {
		const box = document.createElement("div");
		box.style.cssText = "position:fixed;inset:0 auto auto 0;z-index:2147483647;background:#aaa;padding:8px";
		box.innerHTML = `
			<img id="${id}-image" src="/favicon.ico" width="16" height="16">
			<button id="${id}-button" type="button"></button>
			<p id="${id}-contrast" style="color:#999;background:#aaa">Text without contrast</p>
			<div id="${id}-aria" role="checkbox" aria-checked="maybe" tabindex="0">Wrong value</div>`;
		document.body.append(box);
	}, prefix);
}

async function violations(page: Page, defaultMode: boolean) {
	const results = await axeBuilder(page, { defaultMode }).analyze();
	return results.violations
		.map(({ id, impact, nodes }) => ({
			id,
			impact,
			nodes: nodes.map(({ target }) => target.join(" ")).sort(),
		}))
		.sort((a, b) => a.id.localeCompare(b.id));
}

test("the axe helper reports faults in a page and in its frame, as the default mode does", async ({ page }) => {
	const frame = await openTemplatePage(page);
	expect((await axeBuilder(page).analyze()).violations).toEqual([]);

	await addFaults(page.mainFrame(), "page-fault");
	await addFaults(frame, "frame-fault");
	const fast = await violations(page, false);

	for (const [rule, element] of [
		["image-alt", "image"],
		["button-name", "button"],
		["color-contrast", "contrast"],
		["aria-valid-attr-value", "aria"],
	]) {
		const nodes = fast.find(({ id }) => id === rule)?.nodes ?? [];
		expect(nodes, `${rule} in the page`).toContain(`#page-fault-${element}`);
		expect(
			nodes.some((node) => node.endsWith(` #frame-fault-${element}`)),
			`${rule} in the frame`,
		).toBe(true);
	}
	expect(fast).toEqual(await violations(page, true));
});

/** Adds a same-origin frame. Without `allow-scripts`, axe in the frame cannot answer. */
async function addFrame(page: Page, { scripts }: { scripts: boolean }) {
	await page.evaluate(
		(sandbox) =>
			new Promise<void>((resolve) => {
				const frame = document.createElement("iframe");
				frame.id = "added-frame";
				frame.title = "Added frame";
				frame.setAttribute("sandbox", sandbox);
				frame.srcdoc = '<!doctype html><html lang="en"><title>Added</title><p>Added</p></html>';
				frame.addEventListener("load", () => resolve());
				document.querySelector("main")?.append(frame);
			}),
		scripts ? "allow-same-origin allow-scripts" : "allow-same-origin",
	);
}

test("the axe helper fails when it cannot read a frame", async ({ page }) => {
	await openTemplatePage(page);
	await addFrame(page, { scripts: false });
	const unread = /Axe could not read a frame.*#added-frame/;

	await expect(axeBuilder(page).analyze()).rejects.toThrow(unread);
	// A scan for one rule, or with other options, still looks at every frame.
	await expect(axeBuilder(page).withRules(["color-contrast"]).analyze()).rejects.toThrow(unread);
	await expect(axeBuilder(page).options({ iframes: true }).analyze()).rejects.toThrow(unread);
	// A frame that the scan excludes does not count.
	expect((await axeBuilder(page).exclude("#added-frame").analyze()).violations).toEqual([]);
});

test("the axe helper reads a frame that runs scripts", async ({ page }) => {
	await openTemplatePage(page);
	await addFrame(page, { scripts: true });
	expect((await axeBuilder(page).analyze()).violations).toEqual([]);
});
