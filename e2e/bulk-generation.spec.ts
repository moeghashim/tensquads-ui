import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const route = "/components/BulkGeneration";
const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("BulkGeneration renders review status and agent confirm metadata", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, route);

	const firstCard = page.locator('[data-slot="bulk-generation"]').first();
	await expect(firstCard).toBeVisible();
	await expect(firstCard).toHaveAttribute("data-status", "review");

	const applyBtn = firstCard.getByRole("button", { name: "Apply 1" });
	await expect(applyBtn).toBeVisible();
	await expect(applyBtn).toHaveAttribute("data-agent-confirm", /Apply 1 change/);
});

test("BulkGeneration keyboard toggle, retry, apply, undo, and reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, route);

	const card = page.locator('[data-slot="bulk-generation"]').first();
	const runnerCheckbox = card.getByRole("checkbox", { name: "Include Linen table runner" });

	await runnerCheckbox.focus();
	await page.keyboard.press("Shift+Tab");
	await page.keyboard.press("Tab");
	await expect(runnerCheckbox).toBeFocused();
	await expect(runnerCheckbox).toHaveAttribute("aria-checked", "false");

	await page.keyboard.press("Space");
	await expect(runnerCheckbox).toHaveAttribute("aria-checked", "true");

	const applyTwo = card.getByRole("button", { name: "Apply 2" });
	await expect(applyTwo).toBeVisible();

	const retryBtn = card.getByRole("button", { name: "Retry 1 failed" });
	await retryBtn.focus();
	await page.keyboard.press("Enter");

	const applyThree = card.getByRole("button", { name: "Apply 3" });
	await expect(applyThree).toBeVisible();
	await applyThree.focus();
	await page.keyboard.press("Enter");

	const undoBtn = card.getByRole("button", { name: "Undo" });
	await expect(undoBtn).toBeVisible();
	await expect(card).toHaveAttribute("data-status", "applied");

	await undoBtn.focus();
	await page.keyboard.press("Enter");
	await expect(card).toHaveAttribute("data-status", "review");
	await expect(applyThree).toBeVisible();
});
