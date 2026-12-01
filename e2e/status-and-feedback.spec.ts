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
	test(`Meter renders thresholds, tone override, RTL, overflow, and axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Meter");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة المقياس" : "Meter examples" });
		const sla = region.getByRole("meter", {
			name: ar ? "الالتزام بتوصيل اليوم نفسه" : "Same-day SLA compliance",
		});
		const capacity = region.getByRole("meter", {
			name: ar ? "سعة مركز الرياض" : "Riyadh hub capacity",
		});
		const refund = region.getByRole("meter", {
			name: ar ? "ميزانية الاسترداد اليومية" : "Daily refund budget",
		});
		const quota = region.getByRole("meter", {
			name: ar ? "حصة واجهة البرمجة الشهرية" : "Monthly API quota",
		});

		await expect(sla).toHaveAttribute("data-tone", "success");
		await expect(capacity).toHaveAttribute("data-tone", "warning");
		await expect(refund).toHaveAttribute("data-tone", "danger");
		await expect(quota).toHaveAttribute("data-tone", "neutral");

		await expectThemeFocusRing(page, state.theme);
		await region.getByRole("button", { name: ar ? "تحديث الحصة" : "Cycle quota" }).click();
		await expect(quota).toHaveAttribute("aria-valuenow", "78");

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `meter-${state.locale}-${state.theme}`);
	});

	test(`Skeleton resolves content, avoids overflow, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Skeleton");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة الهيكل المؤقت" : "Skeleton examples" });
		const resolve = region.locator('[data-slot="skeleton-resolve"]');
		await expect(resolve).toHaveAttribute("data-ts-resolving", "");

		await region.getByRole("button", { name: ar ? "إظهار المحتوى" : "Resolve content" }).click();
		await expect(resolve).toHaveAttribute("data-ts-resolved", "");
		const resolvedContent = resolve.locator("[data-ts-content]");
		await expect(resolvedContent).toHaveCSS("opacity", "1");
		await expect(resolvedContent).toHaveCSS("filter", "none");
		await expect(region.getByText(ar ? "الطلب #1044 · يوسف ناصر" : "Order #1044 · Yousef Nasser")).toBeVisible();

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `skeleton-${state.locale}-${state.theme}`);
	});

	test(`Kbd stays LTR-isolated in ${state.locale} ${state.theme} with no overflow and clean axe`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Kbd");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة مفاتيح الاختصار" : "Kbd examples" });
		const combo = region.locator('[data-slot="kbd-group"]').first();
		await expect(combo).toHaveAttribute("dir", "ltr");
		await expect(combo).toHaveCSS("direction", "ltr");

		const firstKey = combo.locator("kbd").nth(0);
		const secondKey = combo.locator("kbd").nth(1);
		const firstBox = await firstKey.boundingBox();
		const secondBox = await secondKey.boundingBox();
		expect(firstBox).not.toBeNull();
		expect(secondBox).not.toBeNull();
		expect((secondBox as { x: number }).x).toBeGreaterThan((firstBox as { x: number }).x);

		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `kbd-${state.locale}-${state.theme}`);
	});

	test(`AlertBanner supports tones, keyboard dismiss, overflow, and axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/AlertBanner");
		const ar = state.locale === "ar";
		const region = page.getByRole("region", { name: ar ? "أمثلة شريط التنبيه" : "AlertBanner examples" });

		await expect(region.locator('[data-slot="alert-banner"][data-tone="info"]')).toBeVisible();
		await expect(region.locator('[data-slot="alert-banner"][data-tone="success"]')).toBeVisible();
		await expect(region.locator('[data-slot="alert-banner"][data-tone="warning"]')).toBeVisible();
		await expect(region.locator('[data-slot="alert-banner"][data-tone="danger"]')).toHaveAttribute("role", "alert");

		await expectThemeFocusRing(page, state.theme);
		await expectNoHorizontalScroll(page);
		const axe = await new AxeBuilder({ page }).analyze();
		expect(axe.violations).toEqual([]);
		await capturePreviewScreenshots(page, testInfo, `alert-banner-${state.locale}-${state.theme}`);

		const infoDismiss = region
			.locator('[data-slot="alert-banner"][data-tone="info"]')
			.getByRole("button", { name: ar ? "إغلاق" : "Dismiss" });
		await infoDismiss.focus();
		await page.keyboard.press("Enter");
		await expect(region.locator('[data-slot="alert-banner"][data-tone="info"]')).toHaveCount(0);
	});
}
