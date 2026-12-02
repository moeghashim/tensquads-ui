import { expect, test } from "@playwright/test";
import { expectThemeFocusRing, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Button previews variants, sizes, and interaction states", async ({ page }) => {
	await openPreview(page, enLight, "/components/Button");
	await expect(page.getByRole("heading", { name: "Button", level: 1, exact: true })).toBeVisible();
	await expect(
		page.locator('.button-preview__row > [data-slot="button"], .component-list [data-slot="button"]'),
	).toHaveCount(31);
	await expect(page.getByRole("button", { name: "Add" })).toHaveCount(5);
	await expect(page.locator('.button-preview__row > [data-slot="button"][data-disabled]')).toHaveCount(5);
	const first = page.getByRole("button", { name: "Continue" }).first();
	await page.evaluate(() => {
		(window as typeof window & { buttonActivationCount?: number }).buttonActivationCount = 0;
		document.addEventListener("click", () => {
			const target = window as typeof window & { buttonActivationCount?: number };
			target.buttonActivationCount = (target.buttonActivationCount ?? 0) + 1;
		});
	});
	await first.focus();
	await page.keyboard.press("Enter");
	expect(
		await page.evaluate(() => (window as typeof window & { buttonActivationCount?: number }).buttonActivationCount),
	).toBe(1);
	await first.focus();
	await page.keyboard.press("Space");
	expect(
		await page.evaluate(() => (window as typeof window & { buttonActivationCount?: number }).buttonActivationCount),
	).toBe(2);
	await page.keyboard.press("Tab");
	await expectThemeFocusRing(page, "light");
});

test("danger button text stays white in light, explicit dark, and system dark themes", async ({ page }) => {
	const danger = page.locator('[data-slot="button"].ts-button--danger').first();
	for (const theme of ["light", "dark"] as const) {
		await page.goto(`/components/Button?locale=en&dir=ltr&theme=${theme}`);
		await expect(danger).toHaveCSS("color", "rgb(255, 255, 255)");
	}

	await page.emulateMedia({ colorScheme: "dark" });
	await page.goto("/components/Button?locale=en&dir=ltr&theme=system");
	await expect(page.locator("html")).not.toHaveAttribute("data-theme");
	await expect(danger).toHaveCSS("color", "rgb(255, 255, 255)");
});
