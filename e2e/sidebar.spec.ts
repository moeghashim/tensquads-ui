import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Sidebar navigation and mobile sheet alignment in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Sidebar");
	await page.setViewportSize({ width: 1440, height: 900 });
	await expect(page.locator(".ts-sidebar-shell > .ts-sidebar")).toBeVisible();
	await expect(page.locator(".ts-sidebar-item--disabled")).toHaveAttribute("aria-disabled", "true");
	const desktopNav = page.locator(".ts-sidebar-shell > .ts-sidebar");
	const overviewName = "Overview";
	const companiesName = "Companies 8";
	const squadsName = "Squads";
	const overview = desktopNav.getByRole("button", { name: overviewName, exact: true });
	const companies = desktopNav.getByRole("button", { name: companiesName, exact: true });
	const squads = desktopNav.getByRole("link", { name: squadsName, exact: true });

	await overview.focus();
	await page.keyboard.press("Tab");
	await expect(companies).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(squads).toBeFocused();
	await page.keyboard.press("Tab");
	await expect.poll(() => desktopNav.evaluate((nav) => nav.contains(document.activeElement))).toBe(false);
	await page.keyboard.press("Shift+Tab");
	await expect(squads).toBeFocused();
	await page.keyboard.press("Shift+Tab");
	await expect(companies).toBeFocused();
	await page.keyboard.press("Shift+Tab");
	await expect(overview).toBeFocused();

	await page.setViewportSize({ width: 390, height: 844 });
	await expect(desktopNav).toBeHidden();
	await page.locator(".sidebar-preview").scrollIntoViewIfNeeded();
	const menu = page.getByRole("button", { name: "Open navigation" });
	await menu.focus();
	await page.keyboard.press("Enter");
	const sheet = page.getByRole("dialog");
	await expect(sheet).toBeVisible();
	await expect(sheet.getByRole("button", { name: overviewName, exact: true })).toBeFocused();
	await expect
		.poll(async () => {
			const bounds = await sheet.boundingBox();
			if (!bounds) return Number.POSITIVE_INFINITY;
			return Math.abs(bounds.x);
		})
		.toBeLessThanOrEqual(1);
	await page.keyboard.press("Tab");
	await expect(sheet.getByRole("button", { name: companiesName, exact: true })).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(sheet.getByRole("link", { name: squadsName, exact: true })).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(sheet.getByRole("button", { name: overviewName, exact: true })).toBeFocused();
	await page.keyboard.press("Shift+Tab");
	await expect(sheet.getByRole("link", { name: squadsName, exact: true })).toBeFocused();
	await expect(sheet.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(menu).toBeFocused();
	await expectNoHorizontalScroll(page);
});

test("Sidebar mobile sheet aligns to inline-start in RTL", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, arLight, "/components/Sidebar");
	await page.getByRole("button", { name: "فتح التنقل" }).click();
	const sheet = page.getByRole("dialog");
	await expect
		.poll(async () => {
			const box = await sheet.boundingBox();
			return box ? Math.abs(box.x + box.width - 390) : Infinity;
		})
		.toBeLessThanOrEqual(1);
});
