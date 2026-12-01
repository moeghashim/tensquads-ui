import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
	capturePreviewScreenshots,
	expectNoHorizontalScroll,
	expectThemeFocusRing,
	openPreview,
	type PreviewState,
} from "./helpers/preview";

const states: PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

for (const state of states) {
	test(`Tabs supports keyboard navigation, RTL, overflow, and axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Tabs");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة التبويبات" : "Tabs examples" });
		const first = region.getByRole("tab", { name: ar ? "نظرة عامة" : "Overview" });
		const second = region.getByRole("tab", { name: ar ? "التنفيذ" : "Fulfillment" });
		const disabled = region.getByRole("tab", { name: ar ? "سجل التدقيق" : "Audit log" });

		await expect(first).toHaveAttribute("aria-selected", "true");
		await expect(disabled).toHaveAttribute("aria-disabled", "true");
		await expectThemeFocusRing(page, state.theme);

		await expect(async () => {
			await first.focus();
			await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
			await expect(second).toBeFocused({ timeout: 750 });
			await expect(second).toHaveAttribute("aria-selected", "true", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		const activePanel = region.locator('[data-slot="tabs-panel"][data-selected]');
		await expect(activePanel).toBeVisible();
		await expect(activePanel).not.toHaveAttribute("data-starting-style");
		await expect(activePanel).toHaveCSS("opacity", "1");

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `tabs-${state.locale}-${state.theme}`);
	});

	if (state.theme === "light") {
		test(`Tabs indicator stays aligned with first-row tab when wrapped in ${state.locale}`, async ({ page }) => {
			await page.setViewportSize({ width: 280, height: 844 });
			await openPreview(page, state, "/components/Tabs");
			const ar = state.locale === "ar";
			const region = page.getByRole("region", { name: ar ? "أمثلة التبويبات" : "Tabs examples" });
			const first = region.getByRole("tab", { name: ar ? "نظرة عامة" : "Overview" });
			const third = region.getByRole("tab", { name: ar ? "المرتجعات" : "Returns" });
			const last = region.getByRole("tab", { name: ar ? "سجل التدقيق" : "Audit log" });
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
				const tabBottom =
					(tabBox as { y: number; height: number }).y + (tabBox as { y: number; height: number }).height;
				const indicatorBottom =
					(indicatorBox as { y: number; height: number }).y +
					(indicatorBox as { y: number; height: number }).height;
				expect(Math.abs(indicatorBottom - tabBottom)).toBeLessThanOrEqual(2);
			}).toPass({ timeout: 5_000 });
		});
	}

	test(`Accordion toggles panels by keyboard, avoids overflow, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Accordion");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة القائمة المطوية" : "Accordion examples" });
		const first = region.getByRole("button", {
			name: ar ? "نافذة الشحن السريع في الرياض" : "Express dispatch cutoff",
		});
		const second = region.getByRole("button", {
			name: ar ? "مراجعة الاسترداد قبل الصرف" : "Payout review threshold",
		});
		const disabled = region.getByRole("button", {
			name: ar ? "الجمارك الدولية (معطّل)" : "International customs (disabled)",
		});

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
		await expect(openPanel).toHaveCSS("opacity", "1");
		await expect(region.locator("[data-ending-style]")).toHaveCount(0);

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `accordion-${state.locale}-${state.theme}`);
	});

	test(`Pagination steps pages, disables ends, avoids overflow, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Pagination");
		const ar = state.locale === "ar";
		const nav = page.getByRole("navigation", {
			name: ar ? "ترقيم صفحات الطلبات التفاعلي" : "Interactive orders pagination",
		});
		const startNav = page.getByRole("navigation", {
			name: ar ? "ترقيم الصفحات من البداية" : "First page pagination",
		});

		await expect(startNav.getByRole("button", { name: ar ? "الصفحة السابقة" : "Previous page" })).toHaveAttribute(
			"aria-disabled",
			"true",
		);
		await expect(nav.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");

		const page4 = nav.getByRole("button", { name: "4" });
		await expect(async () => {
			if ((await page4.getAttribute("aria-current")) !== "page") {
				await nav.getByRole("button", { name: ar ? "الصفحة التالية" : "Next page" }).click();
			}
			await expect(page4).toHaveAttribute("aria-current", "page", { timeout: 750 });
		}).toPass({ timeout: 5_000 });

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `pagination-${state.locale}-${state.theme}`);
	});

	test(`Tree expands branches, mirrors RTL arrows, avoids overflow, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Tree");
		const ar = state.locale === "ar";
		const tree = page.getByRole("tree", { name: ar ? "شجرة الكتالوج التفاعلية" : "Interactive catalog tree" });
		const home = tree.getByRole("treeitem", { name: ar ? "منسوجات المنزل" : "Home textiles" });
		const mugs = tree.getByRole("treeitem", { name: ar ? "الأكواب الفخارية" : "Stoneware mugs" });
		const archived = tree.getByRole("treeitem", {
			name: ar ? "موسمي مؤرشف (معطّل)" : "Archived seasonal (disabled)",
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
				await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
			}
			await expect(home).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await expect(home).toBeFocused();
		const focusedLabel = home.locator('[data-slot="tree-label"]');
		await expect(focusedLabel).toHaveCSS("outline-style", "solid");
		await expect(focusedLabel).toHaveCSS("outline-width", "2px");
		await expect(focusedLabel).toHaveCSS("outline-offset", "2px");
		await expect(focusedLabel).toHaveCSS(
			"outline-color",
			state.theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)",
		);

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `tree-${state.locale}-${state.theme}`);
	});

	test(`Breadcrumbs marks current page, mirrors separators, avoids overflow, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Breadcrumbs");
		const ar = state.locale === "ar";
		const nav = page.getByRole("navigation", { name: ar ? "مسار الطلب" : "Order breadcrumb" });

		await expect(nav.locator("ol")).toHaveCount(1);
		await expect(nav.getByText("#1044").locator("..")).toHaveAttribute("aria-current", "page");
		await expect(nav.locator('[data-slot="breadcrumbs-separator"][aria-hidden="true"]')).toHaveCount(2);

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `breadcrumbs-${state.locale}-${state.theme}`);
	});
}
