import { expect, type Locator, type Page, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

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

for (const locale of ["en", "ar"] as const) {
	for (const route of ["/nodes", "/nodes/support"]) {
		for (const systemTheme of ["light", "dark"] as const) {
			test(`Header System follows the OS on ${route} in ${locale} with ${systemTheme} OS`, async ({ page }) => {
				test.setTimeout(60_000);
				const ar = locale === "ar";
				const themeLabels = ar ? { light: "فاتحة", dark: "داكنة" } : { light: "Light", dark: "Dark" };
				const opposite = systemTheme === "dark" ? "light" : "dark";
				await page.setViewportSize({ width: 1440, height: 900 });
				await page.emulateMedia({ colorScheme: systemTheme });
				await openPreview(page, { locale, direction: ar ? "rtl" : "ltr", theme: systemTheme }, route);
				await page.waitForLoadState("networkidle");
				const siteMenuButton = page.getByRole("button", {
					name: ar ? "تنقّل الموقع" : "Site navigation",
					exact: true,
				});
				const openSiteMenu = async () => {
					await page.locator('html[data-hydrated="true"]').waitFor();
					const radio = page.getByRole("radio", { name: ar ? "النظام" : "System", exact: true });
					if (!(await radio.isVisible())) {
						await siteMenuButton.click();
						await expect(radio).toBeVisible();
					}
				};
				for (const trigger of ["shortcut", "palette"]) {
					await page.locator('[data-slot="workflow-canvas"]').focus();
					if (trigger === "shortcut") await page.keyboard.press("ControlOrMeta+Shift+T");
					else
						await command(
							page,
							ar ? "تبديل المظهر" : "Toggle theme",
							ar ? "البحث في مسار العمل" : "Search workflow",
						);
					await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
					await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBe(opposite);
					await page.goto(`${route}?locale=${locale}&theme=${systemTheme}`);
					await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
					await openSiteMenu();
					await expect(page.getByRole("radio", { name: themeLabels[systemTheme], exact: true })).toBeChecked();
					await page.goto(ar ? `${route}?locale=ar&dir=rtl` : route);
					await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
					await openSiteMenu();
					await expect(page.getByRole("radio", { name: themeLabels[opposite], exact: true })).toBeChecked();
					const system = page.getByRole("radio", { name: ar ? "النظام" : "System", exact: true });
					await system.click();
					await expect(system).toBeChecked();
					await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
					await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBeNull();
					await page.keyboard.press("Escape");
					await page.locator('[data-slot="workflow-canvas"]').focus();
					await page.keyboard.press("ControlOrMeta+Shift+T");
					await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBe(opposite);
					await page.goto(`${route}?locale=${locale}&theme=system`);
					await openSiteMenu();
					await expect(system).toBeChecked();
					await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
					await expect.poll(() => page.evaluate(() => localStorage.getItem("tensquads.theme"))).toBeNull();
					await page.emulateMedia({ colorScheme: opposite });
					await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
					await page.reload();
					await openSiteMenu();
					await expect(system).toBeChecked();
					await expect(page.locator("html")).toHaveAttribute("data-theme", opposite);
					await page.emulateMedia({ colorScheme: systemTheme });
					await expect(page.locator("html")).toHaveAttribute("data-theme", systemTheme);
					await page.keyboard.press("Escape");
				}
			});
		}
	}
	test(`Distant command destinations retain focus and visibility in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		const ar = locale === "ar";
		await openPreview(page, { locale, direction: ar ? "rtl" : "ltr", theme: "light" }, "/nodes");
		await page.waitForLoadState("networkidle");
		const faq = step(page, "faq");
		const start = step(page, "start");
		await faq.focus();
		await page.keyboard.press("Enter");
		for (let count = 0; count < 80; count++) {
			await page.keyboard.press(ar ? "Shift+ArrowLeft" : "Shift+ArrowRight");
		}
		const title = ar ? "البحث في مسار العمل" : "Search workflow";
		for (const [label, destination] of [
			[ar ? "إجابة من الأسئلة الشائعة" : "Answer from FAQ", faq],
			[ar ? "تحويل" : "Transform", step(page, "step-1")],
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
		test(`Inspector deletion preserves focus in ${locale} at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			const ar = locale === "ar";
			await openPreview(page, { locale, direction: ar ? "rtl" : "ltr", theme: "light" }, "/nodes");
			await page.waitForLoadState("networkidle");
			const inspector = page.getByRole("button", { name: ar ? "لوحة الخصائص" : "Inspector", exact: true });
			if (width === 390) await inspector.click();
			const canvas = page.locator('[data-slot="workflow-canvas"]');
			const panel = page.locator("#builder-inspector");
			const remove = panel.getByRole("button", { name: ar ? "حذف الخطوة" : "Delete step" });
			const duplicate = panel.getByRole("button", { name: ar ? "تكرار" : "Duplicate" });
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
	test(`Builder minimap opens at the inline start in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1200, height: 900 });
		await openPreview(page, { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" }, "/nodes");
		const canvas = page.locator('[data-slot="workflow-canvas"]');
		const minimap = canvas.getByRole("region", { name: locale === "ar" ? "خريطة مصغّرة" : "Minimap" });
		await expect(minimap).toHaveCount(0);
		await expect(canvas.locator(".ts-canvas__world")).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
		await canvas.focus();
		for (let count = 0; count < 8; count++) await page.keyboard.press("+");
		await expect(minimap).toHaveAttribute("data-placement", "start");
		const surface = (await canvas.boundingBox())!;
		const map = (await minimap.boundingBox())!;
		const inset = locale === "ar" ? surface.x + surface.width - map.x - map.width : map.x - surface.x;
		expect(inset).toBeLessThan(20);
	});
	for (const theme of ["light", "dark"] as const) {
		const ar = locale === "ar";
		const direction = ar ? "rtl" : "ltr";
		test(`Nodes builder in ${locale} ${theme}`, async ({ page }, testInfo) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await openPreview(page, { locale, direction, theme }, "/nodes");
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(ar ? "فرز طلبات الدعم" : "Support triage");
			await expect(page.locator(".site-header")).toHaveCount(0);
			await page.getByRole("button", { name: ar ? "تنقّل الموقع" : "Site navigation", exact: true }).click();
			await expect(
				page.locator(".builder-site-menu__nav").getByRole("link", { name: ar ? "العُقَد" : "Nodes" }),
			).toHaveAttribute("aria-current", "page");
			await page.keyboard.press("Escape");
			const start = (await step(page, "start").boundingBox())!;
			const end = (await step(page, "end").boundingBox())!;
			expect(ar ? start.x > end.x : start.x < end.x).toBe(true);
			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `nodes-${locale}-${direction}-${theme}`);
			await expectNoHorizontalScroll(page);

			const palette = page.getByRole("button", { name: ar ? "إضافة خطوة" : "Add a step", exact: true });
			const inspector = page.getByRole("button", { name: ar ? "لوحة الخصائص" : "Inspector", exact: true });
			await palette.click();
			await expect(palette).toHaveAttribute("aria-expanded", "true");
			await expect(page.locator("#builder-palette").getByRole("button", { name: "MCP" })).toBeVisible();
			await inspector.click();
			await expect(palette).toHaveAttribute("aria-expanded", "false");
			await expect(inspector).toHaveAttribute("aria-expanded", "true");
			await expect(page.getByRole("textbox", { name: ar ? "العنوان" : "Title" })).toBeVisible();
			await expectAccessible(page);
		});
	}
}

test("build a flow with keys, then undo the move and connection", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/nodes");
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
	const palette = page.getByRole("toolbar", { name: "Add a step" });
	await drag(page, palette.getByRole("button", { name: "Transform" }), { x: 433, y: 635 });
	const inserted = step(page, "step-1");
	await expect(inserted).toHaveAttribute("aria-selected", "true");
	const end = (await step(page, "end").boundingBox())!;
	await drag(page, inserted.locator('[data-port="out"]'), { x: end.x + end.width / 2, y: end.y + end.height / 2 });
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
	const before = await positions(page);
	const box = (await inserted.boundingBox())!;
	await drag(page, inserted, { x: box.x + box.width / 2 + 40, y: box.y + box.height / 2 - 40 });
	await expect.poll(() => positions(page)).not.toEqual(before);
	await page.getByRole("button", { name: "Undo (⌘Z)" }).click();
	await expect.poll(() => positions(page)).toEqual(before);
});

test("jump and tidy from commands and shortcut, with one undo per layout", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/nodes");
	const guide = page.getByRole("button", { name: "Guide", exact: true });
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
	await openPreview(page, { locale: "en", direction: "ltr", theme: "dark" }, "/nodes");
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
	await expect(page).toHaveURL(/\/workflows\?locale=en&dir=ltr&theme=dark$/);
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
	await page.getByRole("button", { name: "Duplicate" }).click();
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
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
	await page.goto("/nodes");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const locale of ["en", "ar"] as const) {
	const ar = locale === "ar";
	const direction = ar ? "rtl" : "ltr";

	test(`one full-width app-mode header row on /nodes/support in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale, direction, theme: "light" }, "/nodes/support");

		await expect(page.locator(".site-header")).toHaveCount(0);
		await expect(page.locator(".site-shell > header, main > header")).toHaveCount(1);

		const header = page.locator("header.builder-header");
		const headerBox = (await header.boundingBox())!;
		expect(headerBox.width).toBe(1440);
		expect(headerBox.height).toBeLessThanOrEqual(56);

		const startBtn = header.getByRole("button", { name: ar ? "تنقّل الموقع" : "Site navigation", exact: true });
		const searchBtn = header.getByRole("button", { name: ar ? /بحث/ : /Search/ });
		const paletteBox = (await page.locator("#builder-palette").boundingBox())!;
		const inspectorBox = (await page.locator("#builder-inspector").boundingBox())!;
		const startBtnBox = (await startBtn.boundingBox())!;
		const searchBtnBox = (await searchBtn.boundingBox())!;

		if (ar) {
			expect(Math.abs(startBtnBox.x + startBtnBox.width - (paletteBox.x + paletteBox.width))).toBeLessThanOrEqual(2);
			expect(Math.abs(searchBtnBox.x - inspectorBox.x)).toBeLessThanOrEqual(2);
		} else {
			expect(Math.abs(startBtnBox.x - paletteBox.x)).toBeLessThanOrEqual(2);
			expect(
				Math.abs(searchBtnBox.x + searchBtnBox.width - (inspectorBox.x + inspectorBox.width)),
			).toBeLessThanOrEqual(2);
		}

		// Only one ⌘K hint in the header and palette area (palette uses A).
		await expect(header.locator("kbd", { hasText: "⌘K" })).toHaveCount(1);
		await expect(page.locator("#builder-palette .builder-palette-search kbd")).toHaveText("A");

		// Guide reflects A for Add and ⌘K for Commands.
		const guide = page.locator(".builder-guide");
		await expect(guide.locator("kbd", { hasText: /^A$/ })).toHaveCount(1);
		await expect(guide.locator("kbd", { hasText: "⌘K" })).toHaveCount(1);

		// At 390px builder actions collapse into the overflow menu with zero overflow.
		await page.setViewportSize({ width: 390, height: 844 });
		await expect(page.locator(".builder-header__actions")).toBeHidden();
		const overflow = header.getByRole("button", {
			name: ar ? "إجراءات مسار العمل" : "Workflow actions",
			exact: true,
		});
		await expect(overflow).toBeVisible();
		expect((await header.boundingBox())!.height).toBeLessThanOrEqual(56);
		await expectNoHorizontalScroll(page);
		await overflow.click();
		await expect(page.getByRole("menuitem", { name: ar ? /بحث/ : /Search/ })).toBeVisible();
		await expect(page.getByRole("menuitem", { name: ar ? /ترتيب الخطوات/ : /Tidy layout/ })).toBeVisible();
		await page.keyboard.press("Escape");
		await expectAccessible(page);
	});
}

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

	const afterClick = await componentsLink.evaluate((el) => {
		const style = getComputedStyle(el);
		return { outlineStyle: style.outlineStyle, backgroundColor: style.backgroundColor };
	});
	expect(afterClick.outlineStyle).toBe("none");
	expect(afterClick.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");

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
