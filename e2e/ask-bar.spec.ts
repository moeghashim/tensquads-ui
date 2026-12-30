import { expect, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";

test("AskBar sends from the page and never hides the focused control", async ({ page }, testInfo) => {
	await page.setViewportSize({ width: 390, height: 600 });
	// The framed preview is a long page of its own, with the bar floating over it.
	await page.goto("/components/AskBar?locale=en&dir=ltr&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const field = page.getByRole("textbox", { name: "Ask Petra" });
	const bar = page.locator('[data-slot="ask-bar"]');
	await expect(bar).toBeInViewport({ ratio: 1 });
	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);

	await field.fill("Who is open late?");
	await field.press("Shift+Enter");
	await field.pressSequentially("And what do they charge?");
	await expect(field).toHaveValue("Who is open late?\nAnd what do they charge?");
	await field.press("Enter");
	await expect(field).toHaveValue("");
	await expect(page.getByRole("status")).toContainText("Who is open late?");

	// Tab through the page. No control ends under the bar.
	await page.evaluate(() => {
		(document.activeElement as HTMLElement).blur();
		window.scrollTo(0, 0);
	});
	const actions = page.getByRole("button", { name: /^Plan it: / });
	const count = await actions.count();
	expect(count).toBeGreaterThan(3);
	await actions.first().focus();
	for (let index = 1; index < count; index++) {
		await page.keyboard.press("Tab");
		const action = actions.nth(index);
		await expect(action).toBeFocused();
		await expect
			.poll(async () => {
				const control = await action.boundingBox();
				const cover = await bar.boundingBox();
				return !!control && !!cover && control.y >= 0 && control.y + control.height <= cover.y;
			})
			.toBe(true);
	}
	await page.keyboard.press("Tab");
	await expect(field).toBeFocused();

	// Scrolled to the end, the last content is above the bar, also with three rows of text.
	await field.fill("One\nTwo\nThree");
	const atEnd = () =>
		page.evaluate(() => {
			window.scrollTo(0, document.documentElement.scrollHeight);
			const last = document.querySelector("output")?.previousElementSibling?.getBoundingClientRect();
			const cover = document.querySelector('[data-slot="ask-bar"]')?.getBoundingClientRect();
			return !!last && !!cover && last.bottom <= cover.top;
		});
	await expect.poll(atEnd).toBe(true);

	await page.emulateMedia({ media: "print" });
	await expect(bar).toBeHidden();
	await page.emulateMedia({ media: "screen" });
	await expect(bar).toBeVisible();

	const results = await axeBuilder(page).analyze();
	await testInfo.attach("axe", { body: JSON.stringify(results.violations), contentType: "application/json" });
	expect(results.violations).toEqual([]);
});
