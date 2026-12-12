import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const step = (page: Page, id: string) => page.locator(`[data-node-id="${id}"]`);
const edge = (page: Page, from: string, to: string) => page.locator(`[data-edge-from="${from}"][data-edge-to="${to}"]`);
const steps = (page: Page) => page.locator(".builder-stage [data-node-id]");

async function positions(page: Page) {
	return steps(page).evaluateAll((nodes) =>
		nodes.map((element) => {
			const node = element as HTMLElement;
			return [node.dataset.nodeId, node.style.insetInlineStart, node.style.insetBlockStart];
		}),
	);
}

async function tabTo(page: Page, locator: Locator) {
	for (let attempts = 0; attempts < 30; attempts++) {
		if (await locator.evaluate((node) => node === document.activeElement)) return;
		await page.keyboard.press("Tab");
	}
	await expect(locator).toBeFocused();
}

async function command(page: Page, label: string, title = "Search workflow") {
	const dialog = page.getByRole("dialog", { name: title });
	await expect(async () => {
		await page.keyboard.press("Control+k");
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass({ timeout: 5000 });
	await page.keyboard.type(label);
	await page.keyboard.press("Enter");
	await expect(dialog).toBeHidden();
}

async function drag(page: Page, source: Locator, destination: { x: number; y: number }) {
	const box = (await source.boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(destination.x, destination.y, { steps: 8 });
	await page.mouse.up();
}

test("Palette scrolls within the canvas at a short desktop viewport", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 560 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	const palette = page.locator("#builder-palette .ts-palette");
	const canvas = page.locator('[data-slot="workflow-canvas"]');
	await expect(palette).toBeVisible();
	await expect.poll(() => palette.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
	await expect
		.poll(async () => {
			const paletteBox = await palette.boundingBox();
			const canvasBox = await canvas.boundingBox();
			return (
				paletteBox !== null &&
				canvasBox !== null &&
				paletteBox.y >= canvasBox.y &&
				paletteBox.y + paletteBox.height <= canvasBox.y + canvasBox.height
			);
		})
		.toBe(true);
	const lastKind = palette.getByRole("button").last();
	await lastKind.scrollIntoViewIfNeeded();
	await expect(lastKind).toBeInViewport();
});

test("Header System follows OS changes on /nodes", async ({ page }) => {
	test.setTimeout(60_000);
	const systemTheme = "light";
	const themeLabels = { light: "Light", dark: "Dark" };
	const opposite = "dark";
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ colorScheme: systemTheme });
	await openPreview(page, { locale: "en", direction: "ltr", theme: systemTheme }, "/nodes");
	await page.waitForLoadState("networkidle");
	const header = page.locator(".site-header");
	const waitHydrated = async () => {
		await page.locator('html[data-hydrated="true"]').waitFor();
	};
	for (const trigger of ["shortcut", "palette"]) {
		await page.locator('[data-slot="workflow-canvas"]').focus();
		if (trigger === "shortcut") await page.keyboard.press("ControlOrMeta+Shift+T");
		else await command(page, "Toggle theme", "Search workflow");
		await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
		await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBe(opposite);
		await page.goto(`/nodes?locale=en&theme=${systemTheme}`);
		await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
		await waitHydrated();
		await expect(header.getByRole("radio", { name: themeLabels[systemTheme], exact: true })).toBeChecked();
		await page.goto("/nodes");
		await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
		await waitHydrated();
		await expect(header.getByRole("radio", { name: themeLabels[opposite], exact: true })).toBeChecked();
		const system = header.getByRole("radio", { name: "System", exact: true });
		await system.click();
		await expect(system).toBeChecked();
		await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
		await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBeNull();
		await page.locator('[data-slot="workflow-canvas"]').focus();
		await page.keyboard.press("ControlOrMeta+Shift+T");
		await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBe(opposite);
		await page.goto("/nodes?locale=en&theme=system");
		await waitHydrated();
		await expect(system).toBeChecked();
		await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
		await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBeNull();
		await page.emulateMedia({ colorScheme: opposite });
		await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
		await page.reload();
		await waitHydrated();
		await expect(system).toBeChecked();
		await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
		await page.emulateMedia({ colorScheme: systemTheme });
		await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
	}
});
test("Distant command destinations retain focus and visibility", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	await page.waitForLoadState("networkidle");
	const faq = step(page, "faq");
	const start = step(page, "start");
	await faq.focus();
	await page.keyboard.press("Enter");
	for (let count = 0; count < 80; count++) {
		await page.keyboard.press("Shift+ArrowRight");
	}
	const title = "Search workflow";
	for (const [label, destination] of [
		["Answer from FAQ", faq],
		["Transform", step(page, "step-1")],
	] as const) {
		await start.focus();
		await command(page, label, title);
		await expect(destination).toBeFocused();
		await expect(destination).toHaveAttribute("aria-selected", "true");
		await expect
			.poll(() =>
				destination.evaluate((node) => {
					const box = node.getBoundingClientRect();
					return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
				}),
			)
			.toBe(true);
	}
	await start.focus();
	await page.keyboard.press("Control+k");
	await expect(page.getByRole("dialog", { name: title })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(start).toBeFocused();
});

for (const width of [1440, 390]) {
	test(`Inspector deletion preserves focus at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
		await page.waitForLoadState("networkidle");
		const inspector = page.getByRole("button", { name: "Inspector", exact: true });
		if (width === 390) await inspector.click();
		const canvas = page.locator('[data-slot="workflow-canvas"]');
		const panel = page.locator("#builder-inspector");
		const remove = panel.getByRole("button", { name: "Delete step" });
		const duplicate = panel.getByRole("button", { name: "Duplicate step" });
		for (const key of ["Enter", "Delete", "Backspace"]) {
			const count = await steps(page).count();
			await (key === "Enter" ? remove : duplicate).focus();
			await page.keyboard.press(key);
			await expect(steps(page)).toHaveCount(count - 1);
			await expect(width === 390 ? inspector : canvas).toBeFocused();
			await steps(page).first().focus();
			await page.keyboard.press("Enter");
		}
		while ((await steps(page).count()) > 0) {
			const count = await steps(page).count();
			await remove.focus();
			await page.keyboard.press("Enter");
			await expect(steps(page)).toHaveCount(count - 1);
			await expect(width === 390 ? inspector : canvas).toBeFocused();
			if (count > 1) {
				await steps(page).first().focus();
				await page.keyboard.press("Enter");
			}
		}
	});
}

test("Builder minimap opens at the inline start in en", async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	const canvas = page.locator('[data-slot="workflow-canvas"]');
	const minimap = canvas.getByRole("region", { name: "Minimap" });
	await expect(minimap).toHaveCount(0);
	await expect(canvas.locator(".ts-canvas__world")).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
	await canvas.focus();
	for (let count = 0; count < 8; count++) await page.keyboard.press("+");
	await expect(minimap).toHaveAttribute("data-placement", "start");
	const surface = (await canvas.boundingBox())!;
	const map = (await minimap.boundingBox())!;
	const inset = map.x - surface.x;
	expect(Math.abs(inset - 24)).toBeLessThanOrEqual(2);
});

test("edited repeated titles stay distinct when switching from phone to desktop", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes/support");
	await page.getByRole("button", { name: "Add a step", exact: true }).click();
	for (let count = 0; count < 2; count++) {
		await page.locator("#builder-palette").getByRole("button", { name: "End step", exact: true }).click();
		if (count === 0) await page.getByRole("button", { name: "Add a step", exact: true }).click();
	}
	await page.getByRole("button", { name: "Inspector", exact: true }).click();
	await page.getByRole("textbox", { name: "Title", exact: true }).fill("End (1)");
	await page.setViewportSize({ width: 1440, height: 900 });
	const canvas = page.locator('[data-slot="workflow-canvas-world"]');
	for (const name of ["End (2)", "End (3)", "End: End (1)"]) {
		await expect(canvas.getByRole("option", { name, exact: true })).toHaveCount(1);
	}
	await expect(step(page, "end").locator(".ts-node__title")).toHaveText("End");
});

test("Arabic phone step names include their visible metadata and status", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/nodes/support");
	await page.getByRole("button", { name: "لوحة الخصائص", exact: true }).click();
	await expectAccessible(page);
});

test("Nodes builder layout and panels in en", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Support triage");
	await expect(page.locator(".site-header")).toHaveCount(1);
	await expect(page.locator(".site-footer")).toHaveCount(0);
	await expect(page.locator(".site-nav").getByRole("link", { name: "Nodes", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);
	const start = (await step(page, "start").boundingBox())!;
	const end = (await step(page, "end").boundingBox())!;
	expect(start.x < end.x).toBe(true);

	await page.setViewportSize({ width: 390, height: 844 });
	const palette = page.getByRole("button", { name: "Add a step", exact: true });
	const inspector = page.getByRole("button", { name: "Inspector", exact: true });
	await palette.click();
	await expect(palette).toHaveAttribute("aria-expanded", "true");
	await expect(page.locator("#builder-palette").getByRole("button", { name: "MCP" })).toBeVisible();
	await inspector.click();
	await expect(palette).toHaveAttribute("aria-expanded", "false");
	await expect(inspector).toHaveAttribute("aria-expanded", "true");
	await expect(page.getByRole("textbox", { name: "Title" })).toBeVisible();
	await expectAccessible(page);
});

test("build a flow with keys, then undo the move and connection", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/nodes");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await command(page, "Transform");
	const inserted = step(page, "step-1");
	await expect(inserted).toHaveAttribute("aria-selected", "true");
	const connect = page.getByRole("combobox", { name: "+ Connect to a step" });
	await tabTo(page, connect);
	await page.keyboard.press("Enter");
	const targets = page.locator('[data-slot="select-content"]');
	await expect(targets).toBeVisible();
	await page.keyboard.press("End");
	await page.keyboard.press("Enter");
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
	await page.keyboard.press("Escape");
	await expect(targets).toBeHidden();

	await tabTo(page, inserted);
	const before = await positions(page);
	const x = await inserted.evaluate((node) => Number.parseInt((node as HTMLElement).style.insetInlineStart, 10));
	await page.keyboard.press("Shift+ArrowRight");
	await expect(inserted).toHaveCSS("inset-inline-start", `${x + 20}px`);
	await page.keyboard.press("Control+z");
	await expect.poll(() => positions(page)).toEqual(before);
	await page.keyboard.press("Control+z");
	await expect(edge(page, "step-1", "end")).toHaveCount(0);
	await page.keyboard.press("Control+Shift+z");
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
});

test("drag to add a step, connect it, move it, and undo", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/nodes");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const palette = page.getByRole("toolbar", { name: "Step palette" });
	await drag(page, palette.getByRole("button", { name: "Transform" }), { x: 433, y: 635 });
	const inserted = step(page, "step-1");
	await expect(inserted).toHaveAttribute("aria-selected", "true");
	const end = (await step(page, "end").boundingBox())!;
	await drag(page, inserted.locator('[data-port="out"]'), { x: end.x + end.width / 2, y: end.y + end.height / 2 });
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
	const before = await positions(page);
	const box = (await inserted.boundingBox())!;
	const hint = page.getByRole("button", { name: "Show next step" });
	await expect(hint).toBeVisible();
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 - 40, { steps: 4 });
	await expect(inserted).toHaveAttribute("data-dragging", "");
	await expect(hint).toBeHidden();
	await page.mouse.up();
	await expect(hint).toBeVisible();
	await expect.poll(() => positions(page)).not.toEqual(before);
	await page.getByRole("button", { name: "Undo (⌘Z)" }).click();
	await expect.poll(() => positions(page)).toEqual(before);
});

test("jump and tidy from commands and shortcut, with one undo per layout", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/nodes");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const guide = page.getByRole("button", { name: "Guide", exact: true });
	await guide.click();
	await page.getByRole("button", { name: "Hide guide" }).click();
	await expect(guide).toBeFocused();
	await expect(guide).toHaveAttribute("aria-pressed", "false");
	await guide.click();
	await expect(page.getByRole("heading", { name: "How to build a workflow" })).toBeVisible();
	const view = page.locator(".ts-canvas__world");
	const initialView = await view.evaluate((element) => getComputedStyle(element).transform);
	await command(page, "Answer from FAQ");
	const faq = step(page, "faq");
	await expect(faq).toHaveAttribute("aria-selected", "true");
	await expect.poll(() => view.evaluate((element) => getComputedStyle(element).transform)).not.toBe(initialView);

	await tabTo(page, faq);
	await page.keyboard.press("Shift+ArrowUp");
	await page.keyboard.press("Shift+ArrowUp");
	const messy = await positions(page);
	for (const trigger of [() => command(page, "Tidy layout"), () => page.keyboard.press("Control+Shift+l")]) {
		await trigger();
		await expect.poll(() => positions(page)).not.toEqual(messy);
		await expect(faq).toHaveAttribute("aria-selected", "true");
		await expect(faq).toBeFocused();
		await expect
			.poll(() =>
				steps(page).evaluateAll((nodes) => {
					const boxes = nodes.map((node) => node.getBoundingClientRect());
					return boxes.some((a, index) =>
						boxes
							.slice(index + 1)
							.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top),
					);
				}),
			)
			.toBe(false);
		await page.keyboard.press("Control+z");
		await expect.poll(() => positions(page)).toEqual(messy);
	}
});

test("workflow cards open the localized demos and edits end when leaving the page", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	const title = page.getByRole("textbox", { name: "Title" });
	await title.fill("Refund review");
	await title.press("End");
	await title.press("v");
	await expect(title).toHaveValue("Refund reviewv");
	await expect(step(page, "refund")).toContainText("Refund reviewv");
	await expect(page.getByRole("button", { name: "Select (S)" })).toHaveAttribute("aria-pressed", "true");
	await page.getByRole("button", { name: "Undo (⌘Z)" }).click();
	await expect(title).toHaveValue("Refund agent");
	await title.fill("Refund review");
	await page.locator(".builder-crumb").getByRole("link", { name: "Nodes" }).click();
	await expect(page).toHaveURL(/\/workflows\?locale=en&dir=ltr&theme=light$/);
	await expect(page.locator(".workflow-list__grid article")).toHaveCount(3);
	for (const [name, id] of [
		["Order review", "orders"],
		["Store onboarding", "onboarding"],
		["Support triage", "support"],
	]) {
		await page.getByRole("link", { name }).click();
		await expect(page).toHaveURL(new RegExp(`/nodes/${id}\\?`));
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(name!);
		if (id !== "support") await page.locator(".builder-crumb").getByRole("link", { name: "Nodes" }).click();
	}
	await page.waitForLoadState("networkidle");
	await expect(title).toHaveValue("Refund agent");
	await page.getByRole("button", { name: "Duplicate step" }).click();
	await expect(step(page, "step-1")).toHaveAttribute("aria-selected", "true");
	await expect(title).toHaveValue("Refund agent copy");
	const remove = page.getByRole("button", { name: "Delete step" });
	await expect(remove).toHaveAttribute("data-agent-confirm", /Refund agent copy/);
	await remove.focus();
	await page.keyboard.press("Enter");
	await expect(step(page, "step-1")).toHaveCount(0);
	await expect(page.getByText("Select a step to edit its settings.")).toBeVisible();
	await expect(page.locator('[data-slot="workflow-canvas"]')).toBeFocused();
	await page.getByRole("button", { name: "Undo (⌘Z)" }).click();
	await expect(step(page, "step-1")).toHaveCount(1);
	await page.emulateMedia({ colorScheme: "dark" });
	await page.locator('[data-slot="workflow-canvas"]').focus();
	await page.keyboard.press("ControlOrMeta+Shift+T");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await page.goto("/nodes");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("shared site header and builder toolbar row on /nodes/support in en", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes/support");

	const siteHeader = page.locator("header.site-header");
	await expect(siteHeader).toHaveCount(1);
	await expect(page.locator(".site-footer")).toHaveCount(0);
	expect(await siteHeader.boundingBox()).toMatchObject({ x: 0, width: 1440, height: 64 });
	await expect(siteHeader.locator(".site-nav").getByRole("link", { name: "Nodes", exact: true })).toHaveAttribute(
		"aria-current",
		"page",
	);

	const bar = page.locator(".builder-bar");
	const barBox = (await bar.boundingBox())!;
	expect(barBox).toMatchObject({ x: 0, width: 1440, height: 48 });
	await expect(bar.locator(".builder-crumb").getByRole("link", { name: "Nodes", exact: true })).toBeVisible();
	await expect(bar.getByRole("heading", { level: 1, name: "Support triage" })).toBeVisible();
	await expect(bar.locator(".builder-status")).toHaveText("Running");
	await expect(bar.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
	await expect(bar.getByRole("button", { name: "Guide", exact: true })).toBeVisible();
	await expect(bar.getByRole("button", { name: /Tidy layout/ })).toBeVisible();

	// Palette and inspector outer edges align with the header's 24 px gutters.
	const paletteBox = (await page.locator("#builder-palette").boundingBox())!;
	const inspectorBox = (await page.locator("#builder-inspector").boundingBox())!;
	expect(Math.abs(paletteBox.x - 24)).toBeLessThanOrEqual(2);
	expect(Math.abs(1440 - (inspectorBox.x + inspectorBox.width) - 24)).toBeLessThanOrEqual(2);

	// The page itself does not scroll at 1440 x 900.
	expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

	// Only one ⌘K hint in the header and palette area (palette uses A).
	await expect(siteHeader.locator("kbd", { hasText: "⌘K" })).toHaveCount(1);
	await expect(page.locator("#builder-palette .builder-palette-search kbd")).toHaveText("A");

	// Guide reflects A for Add and ⌘K for Commands.
	await bar.getByRole("button", { name: "Guide", exact: true }).click();
	const guide = page.locator(".builder-guide");
	await expect(guide.locator("kbd", { hasText: /^A$/ })).toHaveCount(1);
	await expect(guide.locator("kbd", { hasText: "⌘K" })).toHaveCount(1);

	await page.setViewportSize({ width: 1000, height: 900 });
	await expect(bar.getByRole("button", { name: "Workflow actions", exact: true }).locator("svg")).toBeVisible();

	// At 390px builder actions collapse into the overflow menu, header Menu opens the site drawer,
	// and the icon-only Search button stays usable with zero horizontal overflow.
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(page.locator(".builder-bar__actions")).toBeHidden();
	const overflow = bar.getByRole("button", {
		name: "Workflow actions",
		exact: true,
	});
	await expect(overflow).toBeVisible();
	await expect(overflow).toHaveClass(/\bts-menu-trigger\b/);
	expect((await bar.boundingBox())!.height).toBe(48);
	await expectNoHorizontalScroll(page);

	const searchButton = siteHeader.locator(".site-search-button");
	await expect(searchButton).toBeVisible();
	const searchBox = (await searchButton.boundingBox())!;
	expect(searchBox.width).toBeGreaterThanOrEqual(32);
	expect(searchBox.height).toBeGreaterThanOrEqual(32);
	const searchIconBox = (await searchButton.locator("svg").boundingBox())!;
	expect(searchIconBox.width).toBeGreaterThanOrEqual(14);
	expect(searchIconBox.height).toBeGreaterThanOrEqual(14);

	await overflow.click();
	await expect(page.getByRole("menuitem", { name: "Pause", exact: true })).toBeVisible();
	await expect(page.getByRole("menuitemcheckbox", { name: "Guide", exact: true })).toBeVisible();
	await expect(page.getByRole("menuitem", { name: /Tidy layout/ })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(page.getByRole("menuitem", { name: "Pause", exact: true })).toBeHidden();
	await expect(overflow).toBeFocused();

	await overflow.click();
	await page.getByRole("menuitem", { name: "Pause", exact: true }).click();
	await expect(bar.locator(".builder-status")).toHaveText("Paused");

	const menuButton = siteHeader.getByRole("button", { name: "Menu", exact: true });
	await expect(menuButton).toBeVisible();
	await menuButton.click();
	const drawer = page.getByRole("dialog", { name: "Primary navigation" });
	await expect(drawer).toBeVisible();
	await expect(drawer.getByRole("link", { name: "Nodes", exact: true })).toHaveAttribute("aria-current", "page");
	await page.keyboard.press("Escape");
	await expect(drawer).toHaveCount(0);
	await expectAccessible(page);
});

test("header Search button stays a usable icon button at 390px on / and /nodes/support", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const route of ["/", "/nodes/support"]) {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		const searchButton = page.locator(".site-header .site-search-button");
		await expect(searchButton).toBeVisible();
		await expect(searchButton).toHaveAccessibleName("Search ⌘K");
		const box = (await searchButton.boundingBox())!;
		expect(box.width, `Search button width on ${route}`).toBeGreaterThanOrEqual(32);
		expect(box.height, `Search button height on ${route}`).toBeGreaterThanOrEqual(32);
		const iconBox = (await searchButton.locator("svg").boundingBox())!;
		expect(iconBox.width, `Search icon width on ${route}`).toBeGreaterThanOrEqual(14);
		expect(iconBox.height, `Search icon height on ${route}`).toBeGreaterThanOrEqual(14);
	}
});

for (const route of ["/nodes", "/nodes/support"]) {
	test(`⌘K opens the builder palette on ${route} and the site palette elsewhere`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);

		const shortcut = await page.evaluate(() =>
			/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? "Meta+k" : "Control+k",
		);
		const builderDialog = page.getByRole("dialog", { name: "Search workflow" });
		// The root hydration marker can precede the route's keyboard listener.
		await page.getByRole("button", { name: "Search ⌘K", exact: true }).click();
		await expect(builderDialog).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(builderDialog).toBeHidden();
		await page.keyboard.press(shortcut);
		await expect(builderDialog).toBeVisible();
		await expect(page.getByRole("dialog", { name: "Search", exact: true })).toHaveCount(0);
		await expect(builderDialog.getByRole("option", { name: /Add a step/ })).toBeVisible();
		await expect(builderDialog.getByRole("option", { name: "Components", exact: true })).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(builderDialog).toBeHidden();

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/");
		const siteDialog = page.getByRole("dialog", { name: "Search", exact: true });
		await page.getByRole("button", { name: "Search ⌘K", exact: true }).click();
		await expect(siteDialog).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(siteDialog).toBeHidden();
		await page.keyboard.press(shortcut);
		await expect(siteDialog).toBeVisible();
		await expect(page.getByRole("dialog", { name: "Search workflow" })).toHaveCount(0);
		await page.keyboard.press("Escape");
	});
}

test("A opens Add a step and is ignored while typing in inputs, textareas, and comboboxes", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes/support");

	// Ignored in text input
	const title = page.getByRole("textbox", { name: "Title" });
	await title.click();
	await title.press("End");
	await page.keyboard.press("a");
	await expect(title).toBeFocused();
	await expect(title).toHaveValue("Refund agenta");

	// Ignored in textarea
	const instructions = page.getByRole("textbox", { name: "Instructions" });
	await instructions.click();
	await instructions.press("End");
	const beforeInstructions = await instructions.inputValue();
	await page.keyboard.press("a");
	await expect(instructions).toBeFocused();
	await expect(instructions).toHaveValue(`${beforeInstructions}a`);

	// Ignored in combobox
	const connect = page.getByRole("combobox", { name: "+ Connect to a step" });
	await connect.focus();
	await page.keyboard.press("a");
	await expect(connect).toBeFocused();

	// Opens/focuses Add a step on desktop when canvas is focused
	await page.locator('[data-slot="workflow-canvas"]').focus();
	await page.keyboard.press("a");
	await expect(page.locator("#builder-palette .ts-palette__item").first()).toBeFocused();

	// Opens Add a step sheet at 390px
	await page.setViewportSize({ width: 390, height: 844 });
	await page.locator(".builder-phone-step").first().focus();
	await page.keyboard.press("a");
	await expect(page.locator("#builder-palette")).toHaveAttribute("data-sheet-open", "true");
});

test("site nav item shows soft active fill with no outline after mouse click and focus ring on keyboard focus", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/");

	const componentsLink = page.locator(".site-nav").getByRole("link", { name: "Components", exact: true });
	await componentsLink.click();
	await expect(page).toHaveURL(/\/components\?/);
	await expect(componentsLink).toHaveAttribute("aria-current", "page");

	const afterClick = await componentsLink.evaluate((el) => ({
		matchesFocusVisible: el.matches(":focus-visible"),
		outlineStyle: getComputedStyle(el).outlineStyle,
	}));
	expect(afterClick.matchesFocusVisible).toBe(false);
	expect(afterClick.outlineStyle).toBe("none");

	// Move focus away, then tab onto the nav link with keyboard to trigger :focus-visible
	await page.locator("body").click({ position: { x: 4, y: 4 } });
	await tabTo(page, componentsLink);
	const afterKeyboard = await componentsLink.evaluate((el) => {
		const style = getComputedStyle(el);
		return {
			matchesFocusVisible: el.matches(":focus-visible"),
			outlineStyle: style.outlineStyle,
			outlineWidth: style.outlineWidth,
		};
	});
	expect(afterKeyboard.matchesFocusVisible).toBe(true);
	expect(afterKeyboard.outlineStyle).toBe("solid");
	expect(afterKeyboard.outlineWidth).toBe("2px");
});

test("Builder minimap and panels align to inline edges in RTL", async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 900 });
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/nodes/support");
	const palette = (await page.locator("#builder-palette").boundingBox())!;
	expect(Math.abs(1200 - (palette.x + palette.width) - 24)).toBeLessThanOrEqual(2);
	const inspector = (await page.locator("#builder-inspector").boundingBox())!;
	expect(Math.abs(inspector.x - 24)).toBeLessThanOrEqual(2);
	const canvas = page.locator('[data-slot="workflow-canvas"]');
	await canvas.focus();
	for (let count = 0; count < 8; count++) await page.keyboard.press("+");
	const minimap = canvas.getByRole("region", { name: "خريطة مصغّرة" });
	await expect(minimap).toHaveAttribute("data-placement", "start");
	const surface = (await canvas.boundingBox())!;
	const map = (await minimap.boundingBox())!;
	expect(Math.abs(surface.x + surface.width - map.x - map.width - 24)).toBeLessThanOrEqual(2);
});

test("Workflows Arabic page formats metrics with Arabic digits and Markdown twins include Undo, edges, and stats", async ({
	page,
	request,
}) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/workflows");
	const grid = page.locator(".workflow-list__grid");
	await expect(grid).toContainText("٢٤");
	await expect(grid).toContainText("٩٦٪");
	await expect(grid).toContainText("٠");

	const nodesMd = await request.get("/nodes.md");
	expect(nodesMd.ok()).toBe(true);
	const nodesText = await nodesMd.text();
	expect(nodesText).toContain("Undo `⌘Z`");
	expect(nodesText).toContain("Classify request (Refund) → Refund agent");
	expect(nodesText).toContain("Duplicate step `⌘D`");

	const workflowsMd = await request.get("/workflows.md");
	expect(workflowsMd.ok()).toBe(true);
	const workflowsText = await workflowsMd.text();
	expect(workflowsText).toContain("**Runs in 7 days**: 24");
	expect(workflowsText).toContain("**Grader pass rate**: 96%");
	expect(workflowsText).toContain("**Last run**: Yesterday");
});

for (const width of [390, 1440]) {
	test(`Nodes ${width === 390 ? "opens on the list and fits the first Graph view" : "opens on a fitted graph"} at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
		await expect(page.locator(".builder-guide")).toHaveCount(0);
		const hint = page.getByRole("button", { name: "Show next step" });
		const graphView = page.getByRole("button", { name: "Graph view", exact: true });
		const listView = page.getByRole("button", { name: "List of steps", exact: true });
		if (width === 390) {
			await expect(page.locator(".builder-phone-step")).toHaveCount(6);
			await expect(hint).toHaveCount(0);
			await graphView.press("Enter");
			await expect(listView).toBeFocused();
		}
		await expect(steps(page)).toHaveCount(6);
		await expect
			.poll(() =>
				steps(page).evaluateAll((nodes) => {
					const canvas = nodes[0]?.closest('[data-slot="workflow-canvas"]')?.getBoundingClientRect();
					return (
						!!canvas &&
						nodes.length === 6 &&
						nodes.every((node) => {
							const box = node.getBoundingClientRect();
							return (
								box.left >= canvas.left &&
								box.right <= canvas.right &&
								box.top >= canvas.top &&
								box.bottom <= canvas.bottom
							);
						})
					);
				}),
			)
			.toBe(true);
		await expect(hint).toHaveCount(1);
		if (width === 390) {
			await listView.press("Space");
			await expect(graphView).toBeFocused();
			await expect(page.locator(".builder-phone-step")).toHaveCount(6);
			await expect(hint).toHaveCount(0);
			await graphView.press("Enter");
			await expect(listView).toBeFocused();
		}
		if (width === 390) {
			await listView.press("Escape");
			await expect(hint).toHaveCount(0);
			await expect(step(page, "refund")).toBeFocused();
		}
		if (width === 1440) {
			const guide = page.getByRole("button", { name: "Guide", exact: true });
			await guide.click();
			await step(page, "refund").press("Escape");
			await expect(guide).toHaveAttribute("aria-pressed", "false");
			await expect(guide).toBeFocused();
			await expect(step(page, "refund")).toHaveAttribute("aria-selected", "true");
			await expect(hint).toBeVisible();
			await page.getByRole("banner").getByRole("button", { name: "Search ⌘K" }).press("Escape");
			await expect(hint).toBeHidden();
			await expect(step(page, "refund")).toBeFocused();
		}
		for (const id of ["approval", "faq", "refund"]) {
			const node = step(page, id);
			await node.click();
			await expect(hint).toHaveAccessibleDescription("End");
			if (width === 390) {
				const box = (await node.boundingBox())!;
				const anchor = (await hint.boundingBox())!;
				const centerY = anchor.y + anchor.height / 2;
				expect(centerY).toBeGreaterThanOrEqual(box.y);
				expect(centerY).toBeLessThanOrEqual(box.y + box.height);
			}
			if (id === "approval") {
				await node.press("Escape");
				await expect(hint).toHaveCount(0);
				await expect(node).toBeFocused();
				await expect(node).toHaveAttribute("aria-selected", "true");
			}
		}
		await hint.press("Escape");
		await expect(hint).toHaveCount(0);
		await expect(step(page, "refund")).toBeFocused();
		await step(page, "classify").click();
		await hint.press("Enter");
		await expect(step(page, "refund")).toHaveAttribute("aria-selected", "true");
		await expect(step(page, "refund")).toBeFocused();
	});
}

test("clicking Show next step reveals its destination after zooming in", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	const source = step(page, "refund");
	const destination = step(page, "end");
	const reachable = () =>
		destination.evaluate((node) => {
			const box = node.getBoundingClientRect();
			return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
		});
	await source.hover();
	await page.keyboard.down("Control");
	for (let count = 0; count < 8; count++) await page.mouse.wheel(0, -200);
	await page.keyboard.up("Control");
	await expect.poll(reachable).toBe(false);
	const mask = page.getByRole("region", { name: "Minimap" }).locator("[data-viewport-mask]");
	const initialX = await mask.getAttribute("x");
	await mask.hover();
	const position = (await mask.boundingBox())!;
	await page.mouse.down();
	await page.mouse.move(position.x + position.width / 2 + 6, position.y + position.height / 2, { steps: 4 });
	await expect(mask).not.toHaveAttribute("x", initialX!);
	await page.keyboard.press("Escape");
	await page.mouse.up();
	await expect(mask).toHaveAttribute("x", initialX!);
	await page.getByRole("button", { name: "Show next step" }).click();
	await expect(destination).toHaveAttribute("aria-selected", "true");
	await expect(destination).toBeFocused();
	await expect.poll(reachable).toBe(true);
});

test("Guide opens in view from the bottom of the phone step list", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 440 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes/support");
	await page.locator(".builder-stage[data-phone=true]").evaluate((stage) => {
		stage.scrollTop = stage.scrollHeight;
	});
	expect(await page.locator(".builder-stage").evaluate((stage) => stage.scrollTop)).toBeGreaterThan(0);
	const actions = page.getByRole("button", { name: "Workflow actions" });
	await actions.press("Enter");
	await page.getByRole("menuitemcheckbox", { name: "Guide" }).press("Enter");
	const hide = page.getByRole("button", { name: "Hide guide" });
	await expect(hide).toBeFocused();
	await expect(hide).toBeInViewport({ ratio: 1 });
	await expect(page.locator("#builder-guide-title")).toBeInViewport({ ratio: 1 });
	await page.keyboard.press("Escape");
	await expect(hide).toBeHidden();
	await expect(actions).toBeFocused();
});
