import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("Citation opens popover via keyboard and returns focus on Escape", async ({ page }) => {
	await openPreview(page, enLight, "/components/Citation");
	const trigger = page.getByRole("button", { name: "Source 2" }).first();
	const dialog = page.getByRole("dialog", { name: "Order #1043 · Return note" });
	await expect(async () => {
		await trigger.focus();
		await page.keyboard.press("Enter");
		await expect(dialog).toBeVisible({ timeout: 750 });
	}).toPass({ timeout: 5_000 });
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test("Feedback opt-in note drawer and toggle", async ({ page }) => {
	await openPreview(page, enLight, "/components/Feedback");
	const groups = page.getByRole("group", { name: "Rate reply" });
	const firstDown = groups.nth(0).getByRole("button", { name: "Not helpful" });
	// First example has no onNoteSubmit: clicking Not helpful toggles without opening a note field.
	await expect(async () => {
		if ((await firstDown.getAttribute("aria-pressed")) !== "true") {
			await firstDown.click();
		}
		await expect(firstDown).toHaveAttribute("aria-pressed", "true", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
	await expect(page.getByRole("textbox")).toHaveCount(0);

	// Second example has onNoteSubmit: clicking Not helpful opens the note drawer.
	const secondDown = groups.nth(1).getByRole("button", { name: "Not helpful" });
	const noteInput = page.getByRole("textbox", { name: "Add a short note (optional)" });
	await expect(async () => {
		if ((await secondDown.getAttribute("aria-pressed")) !== "true") {
			await secondDown.click();
		}
		await expect(noteInput).toBeVisible({ timeout: 750 });
	}).toPass({ timeout: 5_000 });
	await noteInput.fill("Missing order number");
	await page.getByRole("button", { name: "Send feedback" }).click();
	await expect(noteInput).toHaveCount(0);
	await expect(page.getByText("Submitted note: Missing order number")).toBeVisible();
});

test("Suggestions and StarterCards keyboard selection", async ({ page }) => {
	await openPreview(page, enLight, "/components/Suggestions");
	const firstSuggestion = page
		.getByRole("group", { name: "Suggestions" })
		.first()
		.getByRole("button", { name: "Draft the carrier claim" });
	await expect(async () => {
		await firstSuggestion.focus();
		await page.keyboard.press("Enter");
		await expect(page.getByText("Selected: Draft the carrier claim")).toBeVisible({ timeout: 750 });
	}).toPass({ timeout: 5_000 });

	await openPreview(page, enLight, "/components/StarterCards");
	const firstCard = page
		.getByRole("group", { name: "Starter prompts" })
		.first()
		.getByRole("button", { name: /Review this week's revenue/ });
	await expect(async () => {
		await firstCard.focus();
		await page.keyboard.press("Enter");
		await expect(page.getByText("Selected: Review this week's revenue")).toBeVisible({ timeout: 750 });
	}).toPass({ timeout: 5_000 });
});

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";

	test(`BranchSwitcher keyboard and boundaries in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/BranchSwitcher");
		const interactive = page.getByRole("group", { name: ar ? "نسخ الرد" : "Reply versions" }).first();
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
		const nextBtn = interactive.getByRole("button", { name: ar ? "النسخة التالية" : "Next version" });
		const prevBtn = interactive.getByRole("button", { name: ar ? "النسخة السابقة" : "Previous version" });

		await expect(async () => {
			if (await nextBtn.isEnabled()) {
				await nextBtn.focus();
				await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
			}
			await expect(interactive).toContainText(ar ? "٣ من ٣" : "3 of 3", { timeout: 750 });
		}).toPass({ timeout: 5_000 });
		await expect(nextBtn).toBeDisabled();
		await expect(prevBtn).toBeFocused();

		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
		await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
		await expect(interactive).toContainText(ar ? "١ من ٣" : "1 of 3");
		await expect(prevBtn).toBeDisabled();
		await expect(nextBtn).toBeFocused();
		await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
		await expect(interactive).toContainText(ar ? "٢ من ٣" : "2 of 3");
	});
}
