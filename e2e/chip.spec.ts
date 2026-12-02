import { expect, test } from "@playwright/test";
import { expectThemeFocusRing, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("OpenUI Chip fixtures show the supplied icon and open their object", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chip");
	const chip = page.locator(".component-list").getByRole("link", { name: "response_schema" });
	await expect(chip.locator(".ts-chip__icon")).toHaveText("◇");
	await expect(chip).toHaveAttribute("href", "#response_schema");
	await chip.click();
	await expect(page).toHaveURL(/#response_schema$/);
	await page.evaluate(() => history.replaceState(null, "", location.pathname + location.search));
	await chip.focus();
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/#response_schema$/);
});

test("Chip previews icon, no icon, disabled, and long identifier states", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chip");
	await expect(page.getByRole("heading", { name: "Chip" })).toBeVisible();
	const gallery = page.locator(".chip-preview__grid");
	await expect(gallery.getByRole("button", { name: "response_schema" })).toBeVisible();
	await expect(gallery.getByRole("button", { name: "tool_search" })).toBeVisible();
	await expect(gallery.getByRole("button", { name: "output_format" })).toBeVisible();
	await expect(gallery.getByRole("button", { name: "disabled_object" })).toBeDisabled();
	const longName = "this_is_a_long_object_identifier_that_stays_visible";
	await expect(gallery.getByRole("button", { name: longName })).toBeVisible();
	const first = gallery.getByRole("button", { name: "response_schema" });
	await first.focus();
	await expect(first).toBeFocused();
	await page.evaluate(() => {
		(window as typeof window & { chipActivations?: number }).chipActivations = 0;
		document.addEventListener("click", (event) => {
			if ((event.target as HTMLElement).closest(".ts-chip")) {
				const target = window as typeof window & { chipActivations?: number };
				target.chipActivations = (target.chipActivations ?? 0) + 1;
			}
		});
	});
	await page.keyboard.press("Enter");
	await page.keyboard.press("Space");
	expect(await page.evaluate(() => (window as typeof window & { chipActivations?: number }).chipActivations)).toBe(2);
	await expectThemeFocusRing(page, "light");
});
