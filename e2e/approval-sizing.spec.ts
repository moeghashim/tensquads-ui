import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

// Agent-UI's Button contract specifies a 32px medium control.
for (const name of ["ApprovalCard", "OwnerMessageView"] as const) {
	test(`${name} medium controls and spacing`, async ({ page }) => {
		await openPreview(page, enLight, `/components/${name}`);
		const preview = page.locator(".owner-message-preview");
		const cards = preview.locator(".ts-approval-card");
		await expect(cards).toHaveCount(name === "ApprovalCard" ? 6 : 1);
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			for (const button of await preview.locator("button").all()) {
				expect((await button.boundingBox())?.height).toBe(32);
			}
			for (const card of await cards.all()) {
				const gaps = await card.evaluate((element) => {
					const header = element.querySelector("header")!.getBoundingClientRect();
					const body =
						element.querySelector(".ts-approval-card__details") ?? element.querySelector(".ts-card__body")!;
					const children = [...body.children];
					const rects = children.map((child) => child.getBoundingClientRect());
					const footerIndex = children.findIndex((child) => child.classList.contains("ts-approval-card__footer"));
					return {
						header: rects[0].top - header.bottom,
						body: rects[1].top - rects[0].bottom,
						footer: rects[footerIndex].top - rects[footerIndex - 1].bottom,
					};
				});
				// The header shares the body rhythm; the decision row has double separation.
				expect(gaps.header).toBe(gaps.body);
				expect(gaps.footer).toBe(2 * gaps.body);
			}
		}
		await expectNoHorizontalScroll(page);
		const commands = page.getByRole("region", { name: "Sent commands" });
		if (name === "OwnerMessageView") {
			const options = preview.locator(".ts-owner-message__options button");
			await expect(options.nth(1)).toBeDisabled();
			await expect(options.nth(1)).toHaveAttribute("aria-pressed", "false");
			for (const option of await options.all()) await expect(option).toBeDisabled();
			await expect(commands).not.toContainText('"type": "OwnerAnswer"');
			const card = cards.first();
			await expect(card.locator(".ts-approval-card__outcome")).toHaveText("Approved");
			for (const button of await card.getByRole("button").all()) await expect(button).toBeDisabled();
		} else {
			// Keyboard-decide the default card (index 0) and the OpenUI fixture card (index 5).
			const firstButtons = cards.nth(0).getByRole("button");
			await firstButtons.nth(0).focus();
			await page.keyboard.press("Space");
			await expect(cards.nth(0).locator(".ts-approval-card__outcome")).toHaveText("Approved");
			for (const button of await firstButtons.all()) await expect(button).toBeDisabled();
			await expect(commands).toContainText('"approvalId": "approval_42"');
			await expect(commands).toContainText('"contentHash": "sha256:42"');
			await expect(commands).toContainText('"decision": "approve"');

			const fixtureButtons = cards.nth(5).getByRole("button");
			await fixtureButtons.nth(2).focus();
			await page.keyboard.press("Space");
			await expect(cards.nth(5).locator(".ts-approval-card__outcome")).toHaveText("Denied");
			for (const button of await fixtureButtons.all()) await expect(button).toBeDisabled();
			await expect(commands).toContainText('"decision": "reject"');
		}
		await expectNoHorizontalScroll(page);
	});
}
