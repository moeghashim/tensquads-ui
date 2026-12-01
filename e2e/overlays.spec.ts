import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectThemeFocusRing, openPreview, type PreviewState } from "./helpers/preview";

const states: PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

for (const state of states) {
	test(`Popover covers open/closed states, RTL, overflow, and axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Popover");
		const ar = state.locale === "ar";
		const trigger = page
			.getByRole("region", { name: ar ? "أمثلة النافذة المنبثقة" : "Popover examples" })
			.getByRole("button", { name: ar ? "تعيين المندوب" : "Assign courier" });
		const fixtureTrigger = page
			.getByRole("region", { name: ar ? "عينة OpenUI" : "OpenUI fixture" })
			.getByRole("button", { name: ar ? "تعيين المندوب" : "Assign courier" });
		await expect(trigger).toBeVisible();
		await expect(fixtureTrigger).toBeVisible();
		await expectThemeFocusRing(page, state.theme);
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await trigger.click();
			const popover = page.getByRole("dialog", { name: ar ? "إعدادات التوصيل" : "Dispatch settings" });
			await expect(popover).toBeVisible();
			await expect(popover).not.toHaveAttribute("data-starting-style");
			await expect(popover).toHaveCSS("opacity", "1");
			const axe = await new AxeBuilder({ page }).analyze();
			expect(axe.violations).toEqual([]);
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
			await capturePreviewScreenshots(page, testInfo, `popover-${state.locale}-${state.theme}-open`, [width]);
			await page.keyboard.press("Escape");
			await expect(popover).toHaveCount(0);
			await expect(trigger).toBeFocused();
		}
	});

	test(`HoverCard opens on hover/focus, passes axe, and avoids overflow in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/HoverCard");
		const ar = state.locale === "ar";
		const trigger = page
			.getByRole("region", { name: ar ? "أمثلة بطاقة التمرير" : "HoverCard examples" })
			.getByRole("link", { name: ar ? /بيزا/ : /Pisa/ });
		const fixtureLink = page
			.getByRole("region", { name: ar ? "عينة OpenUI" : "OpenUI fixture" })
			.getByRole("link", { name: ar ? "بيزا" : "Pisa" });
		await expect(trigger).toBeVisible();
		await expect(fixtureLink).toBeVisible();
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await page.mouse.move(0, 0);
			await trigger.hover();
			const card = page.locator('[data-slot="hover-card-content"]');
			await expect(card).toBeVisible();
			await expect(card).not.toHaveAttribute("data-starting-style");
			await expect(card).toHaveCSS("opacity", "1");
			const axe = await new AxeBuilder({ page }).analyze();
			expect(axe.violations).toEqual([]);
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
			await capturePreviewScreenshots(page, testInfo, `hover-card-${state.locale}-${state.theme}-open`, [width]);
			await page.keyboard.press("Escape");
			await expect(card).toHaveCount(0);
		}
	});

	test(`Drawer opens inline-end on desktop, mirrors in RTL, and becomes a bottom sheet on phones in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Drawer");
		const ar = state.locale === "ar";
		const trigger = page.getByRole("button", { name: ar ? "عرض تفاصيل الطلب" : "View order details", exact: true });
		const fixtureTrigger = page
			.getByRole("region", { name: ar ? "عينة OpenUI" : "OpenUI fixture" })
			.getByRole("button", { name: ar ? "تفاصيل الطلب" : "Order details" });
		await expect(trigger).toBeVisible();
		await expect(fixtureTrigger).toBeVisible();
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await trigger.click();
			const drawer = page.getByRole("dialog", { name: ar ? "الطلب #1044" : "Order #1044" });
			await expect(drawer).toBeVisible();
			if (width === 1440) {
				await expect(drawer).toHaveAttribute("data-side", ar ? "left" : "right");
			} else {
				await expect(drawer).toHaveAttribute("data-side", "bottom");
			}
			const axe = await new AxeBuilder({ page }).analyze();
			expect(axe.violations).toEqual([]);
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
			await capturePreviewScreenshots(page, testInfo, `drawer-${state.locale}-${state.theme}-open`, [width]);
			await page.keyboard.press("Escape");
			await expect(drawer).toHaveCount(0);
			await expect(trigger).toBeFocused();
		}
	});

	test(`AlertDialog focuses safe action, carries data-agent-confirm, and passes axe in ${state.locale} ${state.theme}`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/AlertDialog");
		const ar = state.locale === "ar";
		const trigger = page.getByRole("button", { name: ar ? "استرداد مبلغ الطلب" : "Refund order #1044", exact: true });
		const fixtureTrigger = page
			.getByRole("region", { name: ar ? "عينة OpenUI" : "OpenUI fixture" })
			.getByRole("button", { name: ar ? "استرداد الطلب" : "Refund order" });
		await expect(trigger).toBeVisible();
		await expect(fixtureTrigger).toBeVisible();
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await trigger.click();
			const dialog = page.getByRole("alertdialog", {
				name: ar ? "استرداد مبلغ الطلب #1044؟" : "Refund order #1044?",
			});
			await expect(dialog).toBeVisible();
			await expect(dialog).not.toHaveAttribute("data-starting-style");
			await expect(dialog).toHaveCSS("opacity", "1");
			const safeButton = dialog.getByRole("button", { name: ar ? "الإبقاء على الطلب" : "Keep order" });
			const confirmButton = dialog.getByRole("button", { name: ar ? "تأكيد الاسترداد" : "Confirm refund" });
			await expect(safeButton).toBeFocused();
			await expect(confirmButton).toHaveAttribute("data-agent-confirm", /.+/);
			const axe = await new AxeBuilder({ page }).analyze();
			expect(axe.violations).toEqual([]);
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
			await capturePreviewScreenshots(page, testInfo, `alert-dialog-${state.locale}-${state.theme}-open`, [width]);
			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);
			await expect(trigger).toBeFocused();
		}
	});
}

test("AlertDialog traps Tab inside and returns focus on Escape", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/AlertDialog");
	const trigger = page.getByRole("button", { name: "Refund order #1044", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Refund order" });
	await expect(fixtureTrigger).toBeVisible();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const dialog = page.getByRole("alertdialog", { name: "Refund order #1044?" });
	await expect(dialog).toBeVisible();
	const safeButton = dialog.getByRole("button", { name: "Keep order" });
	const confirmButton = dialog.getByRole("button", { name: "Confirm refund" });
	await expect(safeButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(confirmButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(safeButton).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test("Drawer traps Tab inside and returns focus on Escape", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Drawer");
	const trigger = page.getByRole("button", { name: "View order details", exact: true });
	const fixtureTrigger = page
		.getByRole("region", { name: "OpenUI fixture" })
		.getByRole("button", { name: "Order details" });
	await expect(fixtureTrigger).toBeVisible();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const drawer = page.getByRole("dialog", { name: "Order #1044" });
	await expect(drawer).toBeVisible();
	const closeButton = drawer.getByRole("button", { name: "Close" });
	const contactButton = drawer.getByRole("button", { name: "Contact customer" });
	await expect(closeButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(contactButton).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(closeButton).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(drawer).toHaveCount(0);
	await expect(trigger).toBeFocused();
});
