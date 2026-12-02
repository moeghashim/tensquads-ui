import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const name of ["ApprovalCard", "OwnerMessageView"] as const) {
	test(`${name} platform contract preview`, async ({ page }) => {
		await openPreview(page, enLight, `/components/${name}`);
		if (name === "ApprovalCard") {
			const cards = page.locator(".ts-approval-card");
			await expect(cards).toHaveCount(6);
			// Card 0: backward-compatible default Approve / Decline.
			await cards.nth(0).getByRole("button", { name: "Approve" }).click();
			await expect(cards.nth(0).locator(".ts-approval-card__outcome")).toHaveText("Approved");
			// Card 1: medium risk with Allow once / Always allow / Deny.
			await cards.nth(1).getByRole("button", { name: "Always allow" }).click();
			await expect(cards.nth(1).locator(".ts-approval-card__outcome")).toHaveText("Always allowed · rule saved");
			// Card 2: high risk hides Always allow automatically and marks urgent expiry.
			await expect(cards.nth(2).getByRole("button", { name: "Always allow" })).toHaveCount(0);
			await expect(cards.nth(2).locator(".ts-approval-card__expiry")).toHaveAttribute("data-state", "urgent");
			// Card 4: expired card is locked.
			await expect(cards.nth(4).locator(".ts-approval-card__outcome")).toHaveText("Expired · action canceled");
			await expect(cards.nth(4).getByRole("button", { name: "Allow once" })).toBeDisabled();
			// Card 5: OpenUI fixture card.
			await cards.nth(5).getByRole("button", { name: "Allow once" }).click();
		} else {
			await expect(page.locator(".ts-owner-messages > *")).toHaveCount(6);
			const status = page.locator(".ts-owner-messages").getByRole("status");
			await expect(status).toContainText("Checking the order");
			await expect(status.getByRole("img", { includeHidden: true })).toHaveCount(0);
			await expect(page.getByRole("button", { name: "Urgent" })).toBeDisabled();
			await expect(page.locator(".ts-approval-card__outcome")).toHaveText("Approved");
		}
		const sentCommands = page.getByRole("region", { name: "Sent commands" });
		if (name === "ApprovalCard") {
			await expect(sentCommands).toContainText("ApprovalDecision");
			await expect(sentCommands).toContainText("contentHash");
			await expect(sentCommands).toContainText('"scope": "always"');
		} else {
			await expect(sentCommands.locator("pre")).toHaveText("[]");
		}
	});
}
