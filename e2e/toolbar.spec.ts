import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Toolbar preview renders pressed and disabled states", async ({ page }) => {
	await openPreview(page, enLight, "/components/Toolbar");
	const toolbar = page.getByRole("toolbar");
	await expect(toolbar).toBeVisible();
	await expect(toolbar.getByRole("button", { name: "Pan" })).toHaveAttribute("aria-pressed", "true");
	await expect(toolbar.getByRole("button", { name: "Redo" })).toHaveAttribute("aria-disabled", "true");
});

test("Toolbar demo modes are exclusive and activate history", async ({ page }) => {
	await openPreview(page, enLight, "/components/Toolbar");
	const toolbar = page.getByRole("toolbar", { name: "Canvas tools" });
	const pan = toolbar.getByRole("button", { name: "Pan" });
	const select = toolbar.getByRole("button", { name: "Select" });
	await select.click();
	await expect(select).toHaveAttribute("aria-pressed", "true");
	await expect(pan).toHaveAttribute("aria-pressed", "false");
	await expect(toolbar.getByRole("button", { name: "Undo" })).toBeEnabled();
});
