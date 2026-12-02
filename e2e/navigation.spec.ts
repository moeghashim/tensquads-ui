import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Tabs supports keyboard navigation in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Tabs");

	const region = page.getByRole("region", { name: "Tabs examples" });
	const first = region.getByRole("tab", { name: "Overview" });
	const second = region.getByRole("tab", { name: "Fulfillment" });
	const disabled = region.getByRole("tab", { name: "Audit log" });

	await expect(first).toHaveAttribute("aria-selected", "true");
	await expect(disabled).toHaveAttribute("aria-disabled", "true");

	await expect(async () => {
		await first.focus();
		await page.keyboard.press("ArrowRight");
		await expect(second).toBeFocused({ timeout: 750 });
		await expect(second).toHaveAttribute("aria-selected", "true", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
	const activePanel = region.locator('[data-slot="tabs-panel"][data-selected]');
	await expect(activePanel).toBeVisible();
	await expect(activePanel).not.toHaveAttribute("data-starting-style");
});

test("Tabs indicator stays aligned with first-row tab when wrapped", async ({ page }) => {
	await page.setViewportSize({ width: 280, height: 844 });
	await openPreview(page, enLight, "/components/Tabs");
	const region = page.getByRole("region", { name: "Tabs examples" });
	const first = region.getByRole("tab", { name: "Overview" });
	const third = region.getByRole("tab", { name: "Returns" });
	const last = region.getByRole("tab", { name: "Audit log" });
	const indicator = region.locator('[data-slot="tabs-indicator"]');

	await expect(indicator).toBeVisible();

	const firstInitialBox = await first.boundingBox();
	const lastInitialBox = await last.boundingBox();
	expect(firstInitialBox).not.toBeNull();
	expect(lastInitialBox).not.toBeNull();
	expect((lastInitialBox as { y: number }).y).toBeGreaterThan((firstInitialBox as { y: number }).y + 4);

	await third.click();
	await expect(third).toHaveAttribute("aria-selected", "true");
	await first.click();
	await expect(first).toHaveAttribute("aria-selected", "true");

	await expect(async () => {
		const tabBox = await first.boundingBox();
		const indicatorBox = await indicator.boundingBox();
		expect(tabBox).not.toBeNull();
		expect(indicatorBox).not.toBeNull();
		const tabBottom = (tabBox as { y: number; height: number }).y + (tabBox as { y: number; height: number }).height;
		const indicatorBottom =
			(indicatorBox as { y: number; height: number }).y + (indicatorBox as { y: number; height: number }).height;
		expect(Math.abs(indicatorBottom - tabBottom)).toBeLessThanOrEqual(2);
	}).toPass({ timeout: 5_000 });
});

test("Accordion toggles panels by keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/Accordion");
	const region = page.getByRole("region", { name: "Accordion examples" });
	const first = region.getByRole("button", { name: "Express dispatch cutoff" });
	const second = region.getByRole("button", { name: "Payout review threshold" });
	const disabled = region.getByRole("button", { name: "International customs (disabled)" });

	await expect(first).toHaveAttribute("aria-expanded", "true");
	await expect(disabled).toHaveAttribute("aria-disabled", "true");

	await expect(async () => {
		if ((await second.getAttribute("aria-expanded")) !== "true") {
			await second.focus();
			await page.keyboard.press("Enter");
		}
		await expect(second).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
	await expect(first).toHaveAttribute("aria-expanded", "false");
	const openPanel = region.locator('[data-slot="accordion-panel"][data-open]');
	await expect(openPanel).toBeVisible();
	await expect(openPanel).not.toHaveAttribute("data-starting-style");
	await expect(region.locator("[data-ending-style]")).toHaveCount(0);
});

test("Pagination steps pages and disables ends", async ({ page }) => {
	await openPreview(page, enLight, "/components/Pagination");
	const nav = page.getByRole("navigation", { name: "Interactive orders pagination" });
	const startNav = page.getByRole("navigation", { name: "First page pagination" });

	await expect(startNav.getByRole("button", { name: "Previous page" })).toHaveAttribute("aria-disabled", "true");
	await expect(nav.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");

	const page4 = nav.getByRole("button", { name: "4" });
	await expect(async () => {
		if ((await page4.getAttribute("aria-current")) !== "page") {
			await nav.getByRole("button", { name: "Next page" }).click();
		}
		await expect(page4).toHaveAttribute("aria-current", "page", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
});

test("Tree expands branches and mirrors arrows in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Tree");

	const tree = page.getByRole("tree", { name: "Interactive catalog tree" });
	const home = tree.getByRole("treeitem", { name: "Home textiles" });
	const mugs = tree.getByRole("treeitem", { name: "Stoneware mugs" });
	const archived = tree.getByRole("treeitem", {
		name: "Archived seasonal (disabled)",
	});

	await expect(mugs).toHaveAttribute("aria-selected", "true");
	await expect(archived).toHaveAttribute("aria-disabled", "true");
	await expect(home).toHaveAttribute("aria-expanded", "false");

	await mugs.focus();
	await page.keyboard.press("Shift+Tab");
	await page.keyboard.press("Tab");
	await expect(mugs).toBeFocused();

	await expect(async () => {
		if ((await home.getAttribute("aria-expanded")) !== "true") {
			await home.focus();
			await page.keyboard.press("ArrowRight");
		}
		await expect(home).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
	await expect(home).toBeFocused();
});

test("Breadcrumbs marks current page and renders separators", async ({ page }) => {
	await openPreview(page, enLight, "/components/Breadcrumbs");
	const nav = page.getByRole("navigation", { name: "Order breadcrumb" });

	await expect(nav.locator("ol")).toHaveCount(1);
	await expect(nav.getByText("#1044").locator("..")).toHaveAttribute("aria-current", "page");
	await expect(nav.locator('[data-slot="breadcrumbs-separator"][aria-hidden="true"]')).toHaveCount(2);
});

test("Tabs advance with ArrowLeft in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Tabs");
	const region = page.getByRole("region", { name: "أمثلة التبويبات" });
	await region.getByRole("tab", { name: "نظرة عامة" }).focus();
	await page.keyboard.press("ArrowLeft");
	await expect(region.getByRole("tab", { name: "التنفيذ" })).toBeFocused();
});

test("Tree expands with ArrowLeft and collapses with ArrowRight in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Tree");
	const item = page
		.getByRole("tree", { name: "شجرة الكتالوج التفاعلية" })
		.getByRole("treeitem", { name: "منسوجات المنزل" });
	await item.focus();
	await page.keyboard.press("ArrowLeft");
	await expect(item).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("ArrowRight");
	await expect(item).toHaveAttribute("aria-expanded", "false");
});
