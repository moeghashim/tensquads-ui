import { expect, test } from "@playwright/test";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const [locale, direction, theme] of [
	["en", "ltr", "light"],
	["en", "ltr", "dark"],
	["ar", "rtl", "light"],
	["ar", "rtl", "dark"],
] as const) {
	for (const name of ["ApprovalCard", "OwnerMessageView"] as const) {
		test(`${name} platform contract preview in ${locale} ${theme}`, async ({ page }, testInfo) => {
			await openPreview(page, { locale, direction, theme }, `/components/${name}`);
			if (name === "ApprovalCard") {
				const cards = page.locator(".ts-approval-card");
				await expect(cards).toHaveCount(6);
				// Card 0: backward-compatible default Approve / Decline.
				await cards
					.nth(0)
					.getByRole("button", { name: locale === "ar" ? "موافقة" : "Approve" })
					.click();
				await expect(cards.nth(0).locator(".ts-approval-card__outcome")).toHaveText(
					locale === "ar" ? "تمت الموافقة" : "Approved",
				);
				// Card 1: medium risk with Allow once / Always allow / Deny.
				await cards
					.nth(1)
					.getByRole("button", { name: locale === "ar" ? "السماح دائمًا" : "Always allow" })
					.click();
				await expect(cards.nth(1).locator(".ts-approval-card__outcome")).toHaveText(
					locale === "ar" ? "مسموح دائمًا · حُفظت القاعدة" : "Always allowed · rule saved",
				);
				// Card 2: high risk hides Always allow automatically and marks urgent expiry.
				await expect(
					cards.nth(2).getByRole("button", { name: locale === "ar" ? "السماح دائمًا" : "Always allow" }),
				).toHaveCount(0);
				await expect(cards.nth(2).locator(".ts-approval-card__expiry")).toHaveAttribute("data-state", "urgent");
				// Card 4: expired card is locked.
				await expect(cards.nth(4).locator(".ts-approval-card__outcome")).toHaveText(
					locale === "ar" ? "انتهت المهلة · أُلغي الإجراء" : "Expired · action canceled",
				);
				await expect(
					cards.nth(4).getByRole("button", { name: locale === "ar" ? "السماح مرة واحدة" : "Allow once" }),
				).toBeDisabled();
				// Card 5: OpenUI fixture card.
				await cards
					.nth(5)
					.getByRole("button", { name: locale === "ar" ? "السماح مرة واحدة" : "Allow once" })
					.click();
			} else {
				await expect(page.locator(".ts-owner-messages > *")).toHaveCount(6);
				const status = page.locator(".ts-owner-messages").getByRole("status");
				await expect(status).toContainText(locale === "ar" ? "التحقق من الطلب" : "Checking the order");
				await expect(status.getByRole("img", { includeHidden: true })).toHaveCount(0);
				await expect(page.getByRole("button", { name: locale === "ar" ? "عاجل" : "Urgent" })).toBeDisabled();
				await expect(page.locator(".ts-approval-card__outcome")).toHaveText(
					locale === "ar" ? "تمت الموافقة" : "Approved",
				);
			}
			const sentCommands = page.getByRole("region", { name: locale === "ar" ? "الأوامر المرسلة" : "Sent commands" });
			if (name === "ApprovalCard") {
				await expect(sentCommands).toContainText("ApprovalDecision");
				await expect(sentCommands).toContainText("contentHash");
				await expect(sentCommands).toContainText('"scope": "always"');
			} else {
				await expect(sentCommands.locator("pre")).toHaveText("[]");
			}
			await expectAccessible(page);
			for (const width of [1440, 390]) {
				await page.setViewportSize({ width, height: 900 });
				await capturePreviewScreenshots(page, testInfo, `${name}-${locale}-${direction}-${theme}`, [width]);
			}
			await expectNoHorizontalScroll(page);
		});
	}
}
