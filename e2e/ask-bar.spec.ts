import { expect, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";

test("AskBar sends from the page and never hides the focused control", async ({ page }, testInfo) => {
	await page.setViewportSize({ width: 390, height: 600 });
	// The framed preview is a long page of its own, with the bar floating over it.
	await page.goto("/components/AskBar?locale=en&dir=ltr&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const field = page.getByRole("textbox", { name: "Ask Petra" });
	const bar = page.locator('[data-slot="ask-bar"]');
	const status = page.getByRole("status");
	await expect(bar).toBeInViewport({ ratio: 1 });
	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);

	await field.fill("Who is open late?");
	await field.press("Shift+Enter");
	await field.pressSequentially("And what do they charge?");
	await expect(field).toHaveValue("Who is open late?\nAnd what do they charge?");
	await field.press("Enter");
	await expect(field).toHaveValue("");
	await expect(status).toContainText("Who is open late?");

	// Tab through the page. No control ends under the bar.
	await page.evaluate(() => {
		(document.activeElement as HTMLElement).blur();
		window.scrollTo(0, 0);
	});
	const actions = page.getByRole("button", { name: /^Plan it: / });
	const count = await actions.count();
	expect(count).toBeGreaterThan(3);
	const expectClear = async (action: typeof actions) => {
		await expect
			.poll(async () => {
				const control = await action.boundingBox();
				const cover = await bar.boundingBox();
				return !!control && !!cover && control.y >= 0 && control.y + control.height <= cover.y;
			})
			.toBe(true);
		await expect(action).toBeFocused();
	};
	await actions.first().focus();
	for (let index = 1; index < count; index++) {
		await page.keyboard.press("Tab");
		await expectClear(actions.nth(index));
	}
	await page.keyboard.press("Tab");
	await expect(field).toBeFocused();
	await page.keyboard.press("Shift+Tab");
	const lastAction = actions.last();
	await expectClear(lastAction);

	await lastAction.evaluate((button) => window.scrollBy(0, button.getBoundingClientRect().bottom - 512));
	await expectClear(lastAction);
	await page.setViewportSize({ width: 390, height: 550 });
	await expectClear(lastAction);
	await page.setViewportSize({ width: 390, height: 600 });

	// A pointer click on a half-covered button does not move the page under the pointer.
	const half = actions.nth(3);
	const scrolled = await half.evaluate((button) => {
		(document.activeElement as HTMLElement).blur();
		const box = button.getBoundingClientRect();
		const cover = document.querySelector('[data-slot="ask-bar"]')?.getBoundingClientRect();
		window.scrollBy(0, box.top + box.height / 2 - (cover?.top ?? 0));
		return window.scrollY;
	});
	const control = await half.boundingBox();
	const cover = await bar.boundingBox();
	if (!control || !cover) throw new Error("The button and the bar must be on the page.");
	expect(control.y).toBeLessThan(cover.y);
	expect(control.y + control.height).toBeGreaterThan(cover.y);
	await page.mouse.click(control.x + control.width / 2, (control.y + cover.y) / 2);
	await expect(half).toBeFocused();
	await expect(status).toContainText("What guests like");
	expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);

	// Scrolled to the end, the last content is above the bar, also with three rows of text.
	const initialHeight = await page.evaluate(() => document.documentElement.scrollHeight);
	await field.fill("One\nTwo\nThree");
	const atEnd = () =>
		status.evaluate((output, before) => {
			const height = document.documentElement.scrollHeight;
			window.scrollTo(0, height);
			const last = output.getBoundingClientRect();
			const cover = document.querySelector('[data-slot="ask-bar"]')?.getBoundingClientRect();
			return height > before && !!cover && last.bottom <= cover.top;
		}, initialHeight);
	await expect.poll(atEnd).toBe(true);

	const question = "A".repeat(200);
	await field.fill(question);
	await field.press("Enter");
	await expect(status).toContainText(question);
	const report = page.getByRole("main");
	expect(await report.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

	await page.emulateMedia({ media: "print" });
	await expect(bar).toBeHidden();
	await page.emulateMedia({ media: "screen" });
	await expect(bar).toBeVisible();
	// Back from print the bar enters again. Scan it only after that fade.
	await expect.poll(() => bar.evaluate((element) => element.getAnimations().length)).toBe(0);

	const results = await axeBuilder(page).analyze();
	await testInfo.attach("axe", { body: JSON.stringify(results.violations), contentType: "application/json" });
	expect(results.violations).toEqual([]);
});
