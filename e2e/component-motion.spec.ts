import { expect, type Page, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

async function expectReducedTokens(page: Page) {
	const tokens = await page.evaluate(() => {
		const style = getComputedStyle(document.documentElement);
		return {
			pressProperty: style.getPropertyValue("--motion-press-property").trim(),
			pressScale: style.getPropertyValue("--motion-press-scale").trim(),
			iconScale: style.getPropertyValue("--motion-icon-scale").trim(),
			popupOffset: style.getPropertyValue("--motion-popup-offset").trim(),
			dialogScale: style.getPropertyValue("--motion-dialog-scale").trim(),
			sheetOffset: style.getPropertyValue("--motion-sheet-offset").trim(),
			launcherOffset: style.getPropertyValue("--motion-launcher-offset").trim(),
			markAnimation: style.getPropertyValue("--motion-mark-animation").trim(),
			wheelsDisplay: style.getPropertyValue("--motion-wheels-display").trim(),
			revealAnimation: style.getPropertyValue("--motion-reveal-animation").trim(),
			contentAnimation: style.getPropertyValue("--motion-content-animation").trim(),
			resolveAnimation: style.getPropertyValue("--motion-resolve-animation").trim(),
			loadingAnimation: style.getPropertyValue("--motion-loading-animation").trim(),
		};
	});
	expect(tokens).toEqual({
		pressProperty: "opacity",
		pressScale: "none",
		iconScale: "none",
		popupOffset: "none",
		dialogScale: "1",
		sheetOffset: "0",
		launcherOffset: "none",
		markAnimation: "ts-motion-fade",
		wheelsDisplay: "none",
		revealAnimation: "ts-motion-fade",
		contentAnimation: "none",
		resolveAnimation: "ts-motion-fade",
		loadingAnimation: "ts-motion-pulse",
	});
}

test.describe("existing components under reduced motion", () => {
	test.use({ reducedMotion: "reduce" });

	test("press and icon swap controls avoid scale under reduced motion", async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Button");
		await expectReducedTokens(page);
		const button = page.getByRole("main").locator(".ts-button.ts-motion-press").first();
		await expect(button).toBeVisible();
		expect(await button.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain("scale");
		const spinner = button.locator(".ts-button__spinner");
		expect(
			await spinner.evaluate((el) => getComputedStyle(el).getPropertyValue("--motion-loading-animation").trim()),
		).toBe("ts-motion-pulse");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Chip");
		const chip = page.locator(".ts-chip.ts-motion-press").first();
		await expect(chip).toBeVisible();
		expect(await chip.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain("scale");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Toolbar");
		const toolbarBtn = page.locator(".ts-toolbar__control.ts-motion-press").first();
		await expect(toolbarBtn).toBeVisible();
		expect(await toolbarBtn.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain("scale");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ThemeToggle");
		const toggle = page.locator(".ts-theme-toggle").first();
		await expect(toggle.locator(".ts-motion-swap--icon")).toBeVisible();
		const sun = toggle.locator(".ts-theme-toggle__sun");
		expect(await sun.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/get-started");
		const install = page.getByRole("region", { name: "Install the released package" });
		const copyBtn = install.locator(".ts-motion-swap--icon");
		await expect(copyBtn).toBeVisible();
		expect(
			await copyBtn
				.locator("> span")
				.first()
				.evaluate((el) => getComputedStyle(el).transitionProperty),
		).toBe("opacity");
	});

	test("popups, dialogs, date range picker, chat launcher, and mobile sidebar fade without travel", async ({
		page,
	}) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Menu");
		const initiallyOpenTrigger = page.locator('[data-slot="menu-trigger"].ts-button--soft');
		await initiallyOpenTrigger.click();
		await expect(initiallyOpenTrigger).toHaveAttribute("aria-expanded", "false");
		await page.locator('[data-slot="menu-trigger"]').first().click();
		const menu = page.getByRole("menu").first();
		await expect(menu).toBeVisible();
		expect(await menu.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");
		const menuItem = menu.locator('[data-slot="menu-item"]').first();
		expect(await menuItem.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain("scale");
		await page.keyboard.press("Escape");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Dialog");
		await page.locator(".ts-dialog__trigger").first().click();
		const dialog = page.locator('[data-slot="dialog-content"]').first();
		await expect(dialog).toBeVisible();
		expect(await dialog.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");
		await page.keyboard.press("Escape");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Tooltip");
		await page.getByRole("button", { name: "Add item" }).first().hover();
		const tooltip = page.locator('[data-slot="tooltip-content"]').first();
		await expect(tooltip).toBeVisible();
		expect(await tooltip.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/CommandPalette");
		await page.getByRole("button", { name: "Open search" }).click();
		const palette = page.locator(".ts-command-palette");
		await expect(palette).toBeVisible();
		expect(await palette.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");
		await page.keyboard.press("Escape");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/DateRangePicker");
		await page.locator('[data-slot="date-picker-trigger"]').first().click();
		const picker = page.locator(".ts-date-range-picker__popup").first();
		await expect(picker).toBeVisible();
		expect(await picker.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity");
		await page.keyboard.press("Escape");

		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ChatLauncher");
		const launcher = page.locator(".ts-chat-launcher").first();
		await expect(launcher).toBeVisible();
		expect(await launcher.evaluate((el) => getComputedStyle(el).transitionProperty)).toContain("opacity");
		expect(
			await launcher.evaluate((el) => getComputedStyle(el).getPropertyValue("--motion-launcher-offset").trim()),
		).toBe("none");

		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Sidebar");
		await page.locator(".ts-sidebar-menu").first().click();
		const sheet = page.locator(".ts-sidebar-dialog");
		await expect(sheet).toBeVisible();
		expect(await sheet.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity, opacity");
		const sidebarItem = sheet.locator(".ts-sidebar-item.ts-motion-press").first();
		await expect(sidebarItem).toBeVisible();
		expect(await sidebarItem.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain("scale");
		await page.keyboard.press("Escape");
	});

	test("SegmentedControl indicator fades without travel under reduced motion", async ({ page }) => {
		await page.addInitScript(() => {
			(window as unknown as { layoutFrames: string[] }).layoutFrames = [];
			const orig = Element.prototype.animate;
			Element.prototype.animate = function (frames, options) {
				if (this.hasAttribute("data-ts-layout-key") && Array.isArray(frames)) {
					(window as unknown as { layoutFrames: string[] }).layoutFrames.push(
						Object.hasOwn(frames[0] as object, "transform") ? "flip" : "fade",
					);
				}
				return orig.call(this, frames, options);
			};
		});
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/SegmentedControl");
		const group = page.locator('main [data-slot="segmented-control"]').first();
		const radios = group.getByRole("radio");
		await radios.nth(0).click();
		await expect(radios.nth(0)).toBeChecked();
		const recorded = await page.evaluate(() => (window as unknown as { layoutFrames: string[] }).layoutFrames);
		expect(recorded).not.toContain("flip");
	});

	test("ApprovalCard drawn marks fade under reduced motion", async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ApprovalCard");
		const card = page.locator(".ts-approval-card").first();
		await card.getByRole("button", { name: "Approve" }).click();
		const outcome = card.locator(".ts-approval-card__outcome");
		await expect(outcome).toHaveAttribute("data-ts-play", "");
		const animationName = await outcome
			.locator("[data-ts-stroke]")
			.first()
			.evaluate((el) => getComputedStyle(el).animationName);
		expect(animationName).toBe("ts-motion-fade");
	});

	test("StatTile rolling digits, sparkline, BarChart, Bars, and Distribution fade under reduced motion", async ({
		page,
	}) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/StatTile");
		const tile = page.locator(".ts-stat-tile").first();
		await expect(tile.locator(".ts-motion-wheels")).toBeHidden();
		await expect(tile.locator(".ts-motion-rolling-text")).toBeVisible();
		const sparkPlot = tile.locator(".ts-stat-tile__sparkline-plot");
		await page.locator(".ts-stat-tile__sparkline-plot:is([data-ts-pending], [data-ts-play])").first().waitFor();
		await sparkPlot.scrollIntoViewIfNeeded();
		await expect(sparkPlot).toHaveAttribute("data-ts-play", "");
		expect(await sparkPlot.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-motion-fade");

		for (const [route, selector] of [
			["/components/BarChart", ".ts-bar-chart__stack.ts-motion-reveal"],
			["/components/Bars", ".ts-bars__fill.ts-motion-reveal"],
			["/components/Distribution", ".ts-distribution__segment.ts-motion-reveal"],
		] as const) {
			await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
			await page.locator(`${selector}:is([data-ts-pending], [data-ts-play])`).first().waitFor();
			const reveal = page.locator(selector).first();
			await reveal.scrollIntoViewIfNeeded();
			await expect(reveal).toHaveAttribute("data-ts-play", "");
			expect(await reveal.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-motion-fade");
		}
	});

	test("DataTable rows carry layout keys and ChatReply resolves with fade under reduced motion", async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/DataTable");
		const firstRow = page.locator(".ts-data-table tbody tr[data-ts-layout-key]").first();
		await expect(firstRow).toBeVisible();

		await page.emulateMedia({ reducedMotion: "no-preference" });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
		const resolved = page.locator(".ts-chat-reply.ts-motion-resolve").first();
		await expect(resolved).toBeVisible();
		const block = resolved.locator("[data-ts-content]").first();
		expect(await block.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-motion-unblur");

		await page.emulateMedia({ reducedMotion: "reduce" });
		expect(await resolved.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-motion-fade");
		expect(await block.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
	});
});
