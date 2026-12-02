import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Checkbox supports keyboard toggle and indeterminate state", async ({ page }) => {
	await openPreview(page, enLight, "/components/Checkbox");
	const region = page.getByRole("region", { name: "Checkbox states" });
	const first = region.getByRole("checkbox").nth(0);
	const indet = region.getByRole("checkbox").nth(2);
	await expect(first).toHaveAttribute("aria-checked", "false");
	await expect(indet).toHaveAttribute("aria-checked", "mixed");
	await first.focus();
	await expect(first).toBeFocused();
	await page.keyboard.press("Space");
	await expect(first).toHaveAttribute("aria-checked", "true");
});

test("Radio supports keyboard navigation", async ({ page }) => {
	await openPreview(page, enLight, "/components/Radio");
	const region = page.getByRole("region", { name: "Radio states" });
	const radios = region.getByRole("radio");
	await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
	await radios.nth(0).focus();
	await page.keyboard.press("ArrowDown");
	await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
});

test("Select opens via keyboard and closes on Escape", async ({ page }) => {
	await openPreview(page, enLight, "/components/Select");
	const region = page.getByRole("region", { name: "Select states" });
	const trigger = region.getByRole("combobox").nth(0);
	await trigger.focus();
	await page.keyboard.press("ArrowDown");
	await expect(trigger).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("Escape");
	await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("Combobox filters options via keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/Combobox");
	const region = page.getByRole("region", { name: "Combobox states" });
	const input = region.getByRole("combobox").nth(0);
	await input.fill("zzzz");
	await expect(region.getByRole("option")).toHaveCount(0);
	await input.fill("Jed");
	await expect(region.getByRole("option")).toHaveCount(1);
	await expect(input).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await expect(input).toHaveValue("Jeddah");
});

test("Autocomplete suggests items via keyboard", async ({ page }) => {
	await openPreview(page, enLight, "/components/Autocomplete");
	const region = page.getByRole("region", { name: "Autocomplete states" });
	const input = region.getByRole("combobox").nth(0);
	await input.fill("zzzz");
	await expect(region.getByRole("option")).toHaveCount(0);
	await input.fill("sand");
	await expect(region.getByRole("option")).toHaveCount(1);
	await expect(input).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("Escape");
	await expect(input).toHaveAttribute("aria-expanded", "false");
});

test("Slider fills from inline-start and responds to keyboard in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Slider");
	const region = page.getByRole("region", {
		name: "Slider states",
	});
	const track = region.locator('[data-slot="slider-track"]').nth(0);
	const indicator = region.locator('[data-slot="slider-indicator"]').nth(0);
	const slider = region.getByRole("slider").nth(0);

	const trackBox = await track.boundingBox();
	const fillBox = await indicator.boundingBox();
	expect(trackBox).not.toBeNull();
	expect(fillBox).not.toBeNull();
	expect(Math.abs(fillBox!.x - trackBox!.x)).toBeLessThanOrEqual(2);

	await slider.focus();
	await page.keyboard.press("ArrowRight");
	await expect(slider).toHaveValue("550");
});

test("Rating supports directional keyboard selection in en", async ({ page }) => {
	await openPreview(page, enLight, "/components/Rating");
	const region = page.getByRole("region", {
		name: "Rating states",
	});
	const radios = region.getByRole("radiogroup").nth(0).getByRole("radio");
	await expect(radios).toHaveCount(5);
	await expect(radios.nth(3)).toHaveAttribute("aria-checked", "true");
	await radios.nth(3).focus();
	await page.keyboard.press("ArrowRight");
	await expect(radios.nth(4)).toHaveAttribute("aria-checked", "true");
});

for (const component of ["Combobox", "Autocomplete"]) {
	test(`streamed ${component} hides unmatched options`, async ({ page }) => {
		await openPreview(page, enLight, `/components/${component}`);
		const fixture = page.getByRole("region", { name: "OpenUI fixture" });
		const input = fixture.getByRole("combobox");
		await input.fill("zzzz");
		await expect(fixture.getByRole("option")).toHaveCount(0);
		await input.fill(component === "Combobox" ? "Jed" : "sand");
		await expect(fixture.getByRole("option")).toHaveCount(1);
	});
}

test("Slider increments with ArrowLeft in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Slider");
	const slider = page.getByRole("region", { name: "حالات شريط التمرير" }).getByRole("slider").first();
	await slider.focus();
	await page.keyboard.press("ArrowLeft");
	await expect(slider).toHaveValue("550");
});

test("Rating advances with ArrowLeft in RTL", async ({ page }) => {
	await openPreview(page, arLight, "/components/Rating");
	const radios = page
		.getByRole("region", { name: "حالات التقييم" })
		.getByRole("radiogroup")
		.first()
		.getByRole("radio");
	await radios.nth(3).focus();
	await page.keyboard.press("ArrowLeft");
	await expect(radios.nth(4)).toHaveAttribute("aria-checked", "true");
});
