import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("ChatReply renders OpenUI replies", async ({ page }) => {
	await openPreview(page, enLight, "/components/ChatReply");
	await expect(page.getByRole("heading", { name: "Deployment status" })).toBeVisible();
	await expect(page.locator(".ts-chat-reply__openui").getByText("Ready", { exact: true })).toBeVisible();
	await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
});
