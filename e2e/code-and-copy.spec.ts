import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

test("CopyButton copies with fixed width and announces clipboard errors", async ({ page }) => {
	await openPreview(page, enLight, "/components/CopyButton");
	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async (text: string) => sessionStorage.setItem("copied-val", text) },
		});
	});
	const button = page.locator(".component-example").first().locator("[data-copy-button]").first();
	const before = await button.boundingBox();
	await button.click();
	await expect(button).toHaveAttribute("data-copied", "");
	await expect(button).toHaveText("Copied");
	const after = await button.boundingBox();
	expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThanOrEqual(2);
	expect(await page.evaluate(() => sessionStorage.getItem("copied-val"))).toBe(
		"https://api.tensquads.com/v1/webhooks/orders",
	);

	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async () => Promise.reject(new Error("Denied")) },
		});
	});
	const secondButton = page.locator(".component-example").first().locator("[data-copy-button]").nth(1);
	await secondButton.click();
	await expect(secondButton).toHaveAttribute("data-copy-error", "");
	await expect(page.locator(".component-example").first().getByRole("status").nth(1)).toHaveText("Copy failed");
});

for (const state of [enLight, arLight]) {
	const ar = state.locale === "ar";

	test(`CodeBlock and CopyField keep code and endpoints LTR in ${state.locale}`, async ({ page }) => {
		await openPreview(page, state, "/components/CodeBlock");
		const block = page.locator('[data-slot="code-block"]').first();
		await expect(block).toHaveAttribute("dir", "ltr");
		await expect(block.locator("pre")).toHaveCSS("direction", "ltr");

		await openPreview(page, state, "/components/CopyField");
		const input = page.getByRole("textbox", { name: ar ? "رابط الويبهوك" : "Webhook URL" }).first();
		await expect(input).toHaveAttribute("dir", "ltr");
		await expect(input).toHaveAttribute("readonly", "");
	});
}

test("SplitButton keyboard menu and primary action", async ({ page }) => {
	await openPreview(page, enLight, "/components/SplitButton");
	const preview = page.locator(".component-list").first();
	const primary = preview.getByRole("button", { name: "Export", exact: true }).first();
	await primary.click();
	await expect(preview.getByRole("status")).toHaveText("Last action: Export");

	const trigger = preview.getByRole("button", { name: "More export options" }).first();
	await expect(async () => {
		await trigger.focus();
		await page.keyboard.press("Enter");
		await expect(trigger).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
	}).toPass({ timeout: 5_000 });
	const pdfItem = page.getByRole("menuitem", { name: "Export PDF" });
	await expect(pdfItem).toBeVisible();
	await expectAccessible(page);
	await pdfItem.click();
	await expect(preview.getByRole("status")).toHaveText("Last action: Export PDF");
});

test("InlineEdit keyboard edit, validation, commit and Escape cancel", async ({ page }) => {
	await openPreview(page, enLight, "/components/InlineEdit");
	const trigger = page.getByRole("button", { name: /Packing note/ }).first();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const input = page.getByRole("textbox", { name: "Packing note" });
	await expect(input).toBeFocused();

	// Validation error on empty input
	await input.fill("   ");
	await page.keyboard.press("Enter");
	await expect(input).toHaveAttribute("aria-invalid", "true");
	await expect(page.getByRole("alert")).toHaveText("Note cannot be empty.");

	// Escape restores previous value
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();

	// Enter commits valid edit
	await page.keyboard.press("Enter");
	const reopened = page.getByRole("textbox", { name: "Packing note" });
	await reopened.fill("Add thank-you card");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("button", { name: /Add thank-you card/ })).toBeFocused();
});
