import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Chat docs show the surface", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	await expect(page.getByRole("log")).toBeVisible();
	await expect(page.getByText("Help me plan the project")).toBeVisible();
	await expect(page.getByText("I will break the work into clear steps.")).toBeVisible();
	await expect(page.getByRole("button", { name: "New chat" })).toBeVisible();
});

test("Chat composer inserts a newline with Shift+Enter and sends with Enter", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	const input = page.getByRole("textbox", { name: "Message" });
	await input.fill("First line");
	await input.press("End");
	await input.press("Shift+Enter");
	await expect(input).toHaveValue("First line\n");
	await input.press("Enter");
	await expect(input).toHaveValue("");
});

test("Chat action advances a turn and locks its control", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeEnabled();
	await page.getByRole("button", { name: "Approve plan" }).click();
	await expect(page.getByText("Approve plan", { exact: true })).toBeVisible();
	await expect(page.getByText("Approval recorded. I will start the next step.", { exact: true })).toBeVisible();
	await expect(page.getByRole("button", { name: "Approved" })).toBeDisabled();
	await expectAccessible(page);
});
