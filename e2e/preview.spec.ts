import { expect, test } from "@playwright/test";
import {
	capturePreviewScreenshots,
	expectAccessible,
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
	for (const failure of ["denied", "unavailable"] as const) {
		test(`install copy handles ${failure} clipboard in ${state.locale} ${state.theme}`, async ({ page }) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await openPreview(page, state);
			await page.evaluate((mode) => {
				Object.defineProperty(navigator, "clipboard", {
					configurable: true,
					value:
						mode === "unavailable"
							? undefined
							: {
									writeText: async () => {
										throw new DOMException("Permission denied", "NotAllowedError");
									},
								},
				});
			}, failure);
			const card = page.locator(".install-card");
			const button = card.getByRole("button");
			await button.click();
			await expect(card.getByRole("status")).toHaveText(
				state.locale === "ar"
					? "تعذّر النسخ. يمكن تحديد الأمر أعلاه ونسخه يدوياً."
					: "Could not copy. Select and copy the command above.",
			);
			await expect(button).toHaveText(state.locale === "ar" ? "نسخ" : "Copy");
			await expect(card.locator("code")).toHaveText("npm install github:moeghashim/tensquads-ui#<commit-sha>");
			await page.evaluate(() => {
				Object.defineProperty(navigator, "clipboard", {
					configurable: true,
					value: {
						writeText: async (text: string) => {
							sessionStorage.setItem("copied-command", text);
						},
					},
				});
			});
			await button.click();
			await expect(button).toHaveText(state.locale === "ar" ? "تم النسخ" : "Copied");
			await expect(card.getByRole("status")).toHaveText(state.locale === "ar" ? "تم النسخ" : "Copied");
			expect(await page.evaluate(() => sessionStorage.getItem("copied-command"))).toBe(
				"npm install github:moeghashim/tensquads-ui#<commit-sha>",
			);
			await expect(button).toHaveText(state.locale === "ar" ? "نسخ" : "Copy");
			expect(errors).toEqual([]);
		});
	}
}

test("home works in both directions and themes", async ({ page }, testInfo) => {
	for (const state of states) {
		await openPreview(page, state);
		await expect(page.getByRole("main")).toBeVisible();
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await expect(
			page.getByRole("navigation", { name: state.locale === "ar" ? "التنقل الرئيسي" : "Primary navigation" }),
		).toBeVisible();
		await expect(page.locator(".design-home__systems section")).toHaveCount(2);
		const squad = page.locator(".brand-specimen__squad");
		await expect(squad.getByRole("img")).toHaveCount(3);
		await expect(squad.locator("[data-animated]")).toHaveCount(1);
		await expect(
			squad.getByRole("img", { name: state.locale === "ar" ? "بترا، في استراحة" : "Petra, Idle" }),
		).toHaveAttribute("data-animated", "");
		await expect(
			page.getByRole("button", { name: state.locale === "ar" ? "اعتماد الخطة" : "Approve plan" }),
		).toBeVisible({ timeout: 5000 });
		await capturePreviewScreenshots(page, testInfo, `${state.locale}-${state.direction}-${state.theme}`);
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await expectThemeFocusRing(page, state.theme);
	}
});

test("site routes render in English and Arabic", async ({ page }) => {
	for (const locale of ["en", "ar"] as const) {
		const direction = locale === "ar" ? "rtl" : "ltr";
		for (const route of ["/", "/components", "/foundations", "/get-started"]) {
			await openPreview(page, { locale, direction, theme: "light" }, route);
			await expect(page.getByRole("main")).toBeVisible();
			await expect(
				page.getByRole("navigation", { name: locale === "ar" ? "التنقل الرئيسي" : "Primary navigation" }),
			).toBeVisible();
		}
	}
});

test("locale and theme controls update the URL state", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.getByRole("button", { name: "العربية", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
	await expect(page).toHaveURL(/locale=ar/);
	await expect(page).toHaveURL(/dir=rtl/);
	await page.getByRole("radio", { name: "داكنة" }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect(page).toHaveURL(/theme=dark/);
});

test("stream demo replays localized OpenUI fixtures", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible({ timeout: 5000 });
	await expect(page.getByRole("textbox", { name: "Store name" })).toBeVisible();
	await expect(page.getByRole("switch", { name: "Email me when done" })).toBeVisible();
	await expect(page.getByRole("radio", { name: "Weekly" })).toBeVisible();
	await expect(page.locator(".stream-screen__agent [data-slot='badge']")).toHaveText("Checking");
	await page.getByRole("radio", { name: "العربية" }).click();
	await expect(page.getByRole("button", { name: "اعتماد الخطة" })).toBeVisible({ timeout: 5000 });
	await expect(page.locator(".stream-screen")).toHaveAttribute("dir", "rtl");
});

for (const locale of ["en", "ar"] as const) {
	test(`stream demo replay resets edited controls in ${locale}`, async ({ page }) => {
		await openPreview(page, { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" });
		const pane = page.locator(".stream-screen");
		const field = pane.getByRole("textbox", { name: locale === "ar" ? "اسم المتجر" : "Store name" });
		const notifications = pane.getByRole("switch");
		const weekly = pane.getByRole("radio", { name: locale === "ar" ? "أسبوعي" : "Weekly", exact: true });
		const monthly = pane.getByRole("radio", { name: locale === "ar" ? "شهري" : "Monthly", exact: true });
		await expect(page.locator(".stream-code__footer")).toContainText(
			locale === "ar" ? "السطر 7 من 7" : "Line 7 of 7",
		);
		await field.fill("Edited store");
		await notifications.click();
		await monthly.click();
		await expect(field).toHaveValue("Edited store");
		await expect(notifications).not.toBeChecked();
		await expect(monthly).toBeChecked();
		await page.getByRole("button", { name: locale === "ar" ? "إعادة العرض" : "Replay", exact: true }).click();
		await expect(page.locator(".stream-code__footer")).toContainText(
			locale === "ar" ? "السطر 7 من 7" : "Line 7 of 7",
		);
		await expect(field).toHaveValue(locale === "ar" ? "متجر بنّاء" : "Bannaa Market");
		await expect(notifications).toBeChecked();
		await expect(weekly).toBeChecked();
	});
}

test("demo copy follows its own locale in both directions", async ({ page }) => {
	for (const locale of ["en", "ar"] as const) {
		await openPreview(page, { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" });
		const pane = page.locator(".stream-screen");
		const controls = page.locator(".stream-demo__controls");
		for (const selected of ["ar", "en"] as const) {
			await controls.getByRole("radio", { name: selected === "ar" ? "العربية" : "English", exact: true }).click();
			await expect(pane).toHaveAttribute("lang", selected);
			await expect(pane).toHaveAttribute("dir", selected === "ar" ? "rtl" : "ltr");
			await expect(pane.locator(".stream-screen__agent-copy strong")).toHaveText(
				selected === "ar" ? "إعداد المتجر مع بترا" : "Petra is setting up your store",
			);
			await expect(pane.locator(".stream-screen__agent-copy span")).toHaveText(
				selected === "ar" ? "قيد العمل" : "Running skill",
			);
			await expect(
				pane.getByRole("button", { name: selected === "ar" ? "اعتماد الخطة" : "Approve plan" }),
			).toBeVisible();
			await expect(page.locator("html")).toHaveAttribute("lang", locale);
		}
	}
});

test("homepage stream demo keeps its size while streaming", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.getByRole("button", { name: "Replay" }).click();
	const demo = page.locator(".stream-demo");
	const startHeight = (await demo.boundingBox())?.height ?? 0;
	await expect(page.locator(".stream-code__footer")).toContainText("Line 7 of 7");
	const endHeight = (await demo.boundingBox())?.height ?? 0;
	expect(Math.abs(endHeight - startHeight), "Stream demo height changed while streaming").toBeLessThanOrEqual(1);
});

test("homepage aligns the setup row and stream panes", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.setViewportSize({ width: 1440, height: 900 });
	const numbers = page.locator(".stream-code__number");
	await expect(numbers).toHaveText(["1", "2", "3", "4", "5", "6", "7"]);
	const installCommand = page.locator(".install-card code");
	await expect(installCommand).toHaveText("npm install github:moeghashim/tensquads-ui#<commit-sha>");
	expect(await installCommand.evaluate((element) => element.getClientRects().length)).toBe(1);
	await expect(page.locator(".design-setup").getByRole("link", { name: /Get started/ })).toBeVisible();
	const paneHeaders = page.locator(".stream-demo__pane-heading");
	const [code, rendered] = await paneHeaders.evaluateAll((headers) =>
		headers.map((header) => header.getBoundingClientRect().top),
	);
	expect(code).toBe(rendered);
	await expect(page.locator(".stream-code__line[data-current='true']")).toContainText("Approve plan");
	await expect(page.locator(".stream-screen__actions [data-current='true']")).toContainText("Approve plan");
});

test("catalog filters and links without interactive specimens", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "dark" }, "/components");
	const filter = page.getByRole("searchbox", { name: "Filter components" });
	const cards = page.locator(".component-card");
	await expect(cards).toHaveCount(54);
