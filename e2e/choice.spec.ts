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
	const suffix = `${state.locale}-${state.direction}-${state.theme}`;

	test(`Checkbox supports keyboard toggle, indeterminate state, accessibility, and responsive layout (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Checkbox");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات مربع الاختيار" : "Checkbox states",
		});
		const first = region.getByRole("checkbox").nth(0);
		const indet = region.getByRole("checkbox").nth(2);
		await expect(first).toHaveAttribute("aria-checked", "false");
		await expect(indet).toHaveAttribute("aria-checked", "mixed");
		await capturePreviewScreenshots(page, testInfo, `checkbox-${suffix}`);
		await first.focus();
		await expect(first).toBeFocused();
		await page.keyboard.press("Space");
		await expect(first).toHaveAttribute("aria-checked", "true");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await first.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`Radio supports keyboard navigation, accessibility, and responsive layout (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Radio");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات زر الاختيار" : "Radio states",
		});
		const radios = region.getByRole("radio");
		await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
		await capturePreviewScreenshots(page, testInfo, `radio-${suffix}`);
		await radios.nth(0).focus();
		await page.keyboard.press("ArrowDown");
		await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await radios.nth(1).focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`Select opens via keyboard, selects option, and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Select");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات القائمة المنسدلة" : "Select states",
		});
		const trigger = region.getByRole("combobox").nth(0);
		await capturePreviewScreenshots(page, testInfo, `select-${suffix}`);
		await trigger.focus();
		await page.keyboard.press("ArrowDown");
		await expect(trigger).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press("Escape");
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await trigger.focus();
		await expectThemeFocusRing(page, state.theme);
	});

	test(`Combobox filters options via keyboard and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Combobox");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات قائمة البحث والاختيار" : "Combobox states",
		});
		const input = region.getByRole("combobox").nth(0);
		await capturePreviewScreenshots(page, testInfo, `combobox-${suffix}`);
		await input.fill("zzzz");
		await expect(region.getByRole("option")).toHaveCount(0);
		await input.fill(state.locale === "ar" ? "جدة" : "Jed");
		await expect(region.getByRole("option")).toHaveCount(1);
		await expect(input).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press("ArrowDown");
		await page.keyboard.press("Enter");
		await expect(input).toHaveValue(state.locale === "ar" ? "جدة" : "Jeddah");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});

	test(`Autocomplete suggests items via keyboard and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Autocomplete");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات الإكمال التلقائي" : "Autocomplete states",
		});
		const input = region.getByRole("combobox").nth(0);
		await capturePreviewScreenshots(page, testInfo, `autocomplete-${suffix}`);
		await input.fill("zzzz");
		await expect(region.getByRole("option")).toHaveCount(0);
		await input.fill(state.locale === "ar" ? "رملي" : "sand");
		await expect(region.getByRole("option")).toHaveCount(1);
		await expect(input).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press("Escape");
		await expect(input).toHaveAttribute("aria-expanded", "false");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});

	test(`Slider fills from inline-start in LTR and RTL and responds to keyboard (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Slider");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات شريط التمرير" : "Slider states",
		});
		const track = region.locator('[data-slot="slider-track"]').nth(0);
		const indicator = region.locator('[data-slot="slider-indicator"]').nth(0);
		const slider = region.getByRole("slider").nth(0);

		const trackBox = await track.boundingBox();
		const fillBox = await indicator.boundingBox();
		expect(trackBox).not.toBeNull();
		expect(fillBox).not.toBeNull();
		if (state.direction === "ltr") {
			expect(Math.abs(fillBox!.x - trackBox!.x)).toBeLessThanOrEqual(2);
		} else {
			expect(Math.abs(fillBox!.x + fillBox!.width - (trackBox!.x + trackBox!.width))).toBeLessThanOrEqual(2);
		}

		await capturePreviewScreenshots(page, testInfo, `slider-${suffix}`);
		await slider.focus();
		await page.keyboard.press(state.direction === "ltr" ? "ArrowRight" : "ArrowLeft");
		await expect(slider).toHaveValue("550");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});

	test(`Rating renders neutral stars, supports keyboard selection, and passes a11y and overflow (${suffix})`, async ({
		page,
	}, testInfo) => {
		await openPreview(page, state, "/components/Rating");
		const region = page.getByRole("region", {
			name: state.locale === "ar" ? "حالات التقييم" : "Rating states",
		});
		const radios = region.getByRole("radiogroup").nth(0).getByRole("radio");
		await expect(radios).toHaveCount(5);
		await expect(radios.nth(3)).toHaveAttribute("aria-checked", "true");
		await capturePreviewScreenshots(page, testInfo, `rating-${suffix}`);
		await radios.nth(3).focus();
		await page.keyboard.press(state.direction === "ltr" ? "ArrowRight" : "ArrowLeft");
		await expect(radios.nth(4)).toHaveAttribute("aria-checked", "true");
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});
}

for (const locale of ["en", "ar"] as const) {
	for (const component of ["Combobox", "Autocomplete"]) {
		test(`streamed ${component} hides unmatched options (${locale})`, async ({ page }) => {
			await openPreview(
				page,
				{ locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" },
				`/components/${component}`,
			);
			const fixture = page.getByRole("region", {
				name: locale === "ar" ? "عينة OpenUI" : "OpenUI fixture",
			});
			const input = fixture.getByRole("combobox");
			await input.fill("zzzz");
			await expect(fixture.getByRole("option")).toHaveCount(0);
			const match = component === "Combobox" ? { en: "Jed", ar: "جدة" } : { en: "sand", ar: "رملي" };
			await input.fill(match[locale]);
			await expect(fixture.getByRole("option")).toHaveCount(1);
		});
	}
}
