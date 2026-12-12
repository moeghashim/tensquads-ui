import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const route of ["/nodes", "/nodes/support"]) {
	test(`Hiding the guide restores visible focus on ${route}`, async ({ page }) => {
		for (const width of [390, 800, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			await openPreview(page, enLight, route);
			await page.getByRole("button", { name: width <= 800 ? "Workflow actions" : "Guide", exact: true }).click();
			if (width <= 800) await page.getByRole("menuitemcheckbox", { name: "Guide" }).click();
			await expect(page.getByRole("menu")).toHaveCount(0);
			const hide = page.getByRole("button", { name: "Hide guide" });
			await hide.focus();
			await page.keyboard.press("Enter");
			await expect(hide).toHaveCount(0);
			const trigger = page.getByRole("button", {
				name: width <= 800 ? "Workflow actions" : "Guide",
				exact: true,
			});
			await expect(trigger).toBeVisible();
			await expect(trigger).toBeFocused();
			await page.keyboard.press("Enter");
			if (width <= 800) {
				await page.getByRole("menuitemcheckbox", { name: "Guide", exact: true }).click();
			}
			await expect(hide).toBeVisible();
		}
	});
}

for (const theme of ["light", "dark"] as const) {
	test(`Chat ancestor ring follows focus visibility in ${theme}`, async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme }, "/components/Chat");
		const composer = page.locator(".ts-chat__composer");
		const attach = composer.getByRole("button", { name: "Attach file" });
		const input = composer.getByRole("textbox");
		await attach.click();
		await expect(attach).toBeFocused();
		await expect(composer).toHaveCSS("outline-style", "none");
		await input.click();
		await page.keyboard.type("Hello");
		await expect(input).toHaveValue("Hello");
		await expect(composer).toHaveCSS("outline-width", "2px");
		await expect(composer).toHaveCSS("outline-color", theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)");
		await page.keyboard.press("Tab");
		await expect(attach).toBeFocused();
		await expect(composer).toHaveCSS("outline-style", "solid");
		await expect(composer).toHaveCSS("outline-width", "2px");
	});
}
