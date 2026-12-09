import { expect, type Page, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

// PLAN.md D57 allows computed font-size assertions here because the 16 px touch size
// (preventing iOS Safari auto-zoom) vs 14 px desktop size is the behavior under test.

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

async function expectFontSize(locator: ReturnType<Page["locator"]>, expected: string) {
	await expect(locator).toBeVisible();
	const fontSize = await locator.evaluate((el) => getComputedStyle(el).fontSize);
	expect(fontSize).toBe(expected);
}

function registerControlChecks(mode: "touch" | "desktop") {
	const expected = mode === "touch" ? "16px" : "14px";

	test(`Input, Field, Textarea, and Chat composer use ${expected}`, async ({ page }) => {
		await openPreview(page, enLight, "/components/Input");
		await expectFontSize(page.locator('main [data-slot="input"].ts-input').first(), expected);
		if (mode === "touch") await expectNoHorizontalScroll(page);

		await openPreview(page, enLight, "/components/Field");
		await expectFontSize(page.locator('main [data-slot="input"].ts-input').first(), expected);

		await openPreview(page, enLight, "/components/Textarea");
		await expectFontSize(page.locator('main [data-slot="textarea"].ts-textarea').first(), expected);

		await openPreview(page, enLight, "/components/Chat");
		await expectFontSize(page.locator("main .ts-chat__textarea").first(), expected);
		if (mode === "touch") await expectNoHorizontalScroll(page);
	});

	test(`Combobox, Autocomplete, NumberInput, CurrencyInput, PhoneInput, and PasswordInput use ${expected}`, async ({
		page,
	}) => {
		await openPreview(page, enLight, "/components/Combobox");
		await expectFontSize(page.locator('main [data-slot="combobox-input"]').first(), expected);

		await openPreview(page, enLight, "/components/Autocomplete");
		await expectFontSize(page.locator('main [data-slot="autocomplete-input"]').first(), expected);

		await openPreview(page, enLight, "/components/NumberInput");
		await expectFontSize(page.locator('main [data-slot="number-input-control"]').first(), expected);

		await openPreview(page, enLight, "/components/CurrencyInput");
		await expectFontSize(page.locator("main .ts-currency-input__control").first(), expected);

		await openPreview(page, enLight, "/components/PhoneInput");
		await expectFontSize(page.locator("main .ts-phone-input__control").first(), expected);

		await openPreview(page, enLight, "/components/PasswordInput");
		await expectFontSize(page.locator('main [data-slot="password-input-control"]').first(), expected);
	});

	test(`OtpInput, TimeInput, TokenInput, InlineEdit, CommandPalette, DateRangePicker, Inspector, and Feedback use ${expected}`, async ({
		page,
	}) => {
		// OtpInput (native hidden input inside otp-input receives focus on iOS Safari)
		await openPreview(page, enLight, "/components/OtpInput");
		const otpInput = page.locator('main [data-slot="otp-input"] input').first();
		const otpFontSize = await otpInput.evaluate((el) => getComputedStyle(el).fontSize);
		if (mode === "touch") {
			expect(otpFontSize).toBe("16px");
		}

		await openPreview(page, enLight, "/components/TimeInput");
		await expectFontSize(page.locator('main [data-slot="time-input-segment"][data-type="hour"]').first(), expected);

		await openPreview(page, enLight, "/components/TokenInput");
		await expectFontSize(page.locator('main [data-slot="token-input-editor"]').first(), expected);

		await openPreview(page, enLight, "/components/InlineEdit");
		await page
			.getByRole("button", { name: /Packing note/ })
			.first()
			.click();
		await expectFontSize(page.getByRole("textbox", { name: "Packing note" }), expected);

		// CommandPalette already uses --ts-text-md-font-size (16 px) on desktop and stays 16 px on touch.
		await openPreview(page, enLight, "/components/CommandPalette");
		await page.getByRole("button", { name: "Open search" }).click();
		const dialog = page.getByRole("dialog");
		await expect(dialog).toBeVisible();
		await expectFontSize(dialog.locator(".ts-command-palette__search input"), "16px");
		await page.keyboard.press("Escape");

		await openPreview(page, enLight, "/components/DateRangePicker");
		const drpInput = page.locator("main .ts-date-range-picker__input input").first();
		const drpFontSize = await drpInput.evaluate((el) => getComputedStyle(el).fontSize);
		expect(drpFontSize).toBe(expected);
		if (mode === "touch") await expectNoHorizontalScroll(page);

		await openPreview(page, enLight, "/components/Inspector");
		await expectFontSize(page.locator('main .ts-inspector [data-slot="input"]').first(), expected);
		await expectFontSize(
			page.locator('main .ts-inspector [data-slot="textarea"].ts-inspector__textarea').first(),
			expected,
		);

		await openPreview(page, enLight, "/components/Feedback");
		await page.locator("main").getByRole("button", { name: "Not helpful" }).nth(1).click();
		await expectFontSize(page.locator('main [data-slot="feedback-note"] [data-slot="input"]').first(), expected);
	});

	test(`RecordTable search, cell editors, and filter value field use ${expected}`, async ({ page }) => {
		await openPreview(page, enLight, "/components/RecordTable");
		const card = page.getByTestId("record-table-products-card");
		const grid = card.getByRole("grid", { name: "Products", exact: true });

		const priceCell = grid.locator("tbody tr[data-row-id]").first().locator('[data-col="price"]');
		await priceCell.click();
		await expectFontSize(priceCell.locator('[data-slot="input"].ts-rt-editor__input'), expected);
		await page.keyboard.press("Escape");

		const statusCell = grid.locator("tbody tr[data-row-id]").first().locator('[data-col="status"]');
		await statusCell.click();
		await expectFontSize(statusCell.locator('[data-slot="combobox-input"].ts-rt-editor__input'), expected);
		await page.keyboard.press("Escape");

		await card.getByRole("button", { name: /^Filter/ }).click();
		await expectFontSize(page.getByLabel("Value for Product"), expected);
		await page.keyboard.press("Escape");
		if (mode === "touch") await expectNoHorizontalScroll(page);

		await page.goto("/templates/products?locale=en&dir=ltr&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		const search = page.getByRole("searchbox", { name: "Search products" });
		await expectFontSize(search, expected);
		if (mode === "touch") await expectNoHorizontalScroll(page);
	});
}

test.describe("Touch screens (pointer: coarse)", () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

	test("emulates coarse pointer and keeps user zoom in viewport meta", async ({ page }) => {
		await openPreview(page, enLight, "/components/Input");

		const isCoarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
		expect(isCoarse).toBe(true);

		const viewportContent = await page.locator('meta[name="viewport"]').first().getAttribute("content");
		expect(viewportContent).toBeTruthy();
		expect(viewportContent).not.toMatch(/maximum-scale|user-scalable\s*=\s*no/i);
	});

	registerControlChecks("touch");

	test("Chat demo store-plan field uses 16px", async ({ page }) => {
		await openPreview(page, enLight, "/chat");
		await expectFontSize(page.getByRole("textbox", { name: "Store name" }), "16px");
		await expectNoHorizontalScroll(page);
	});
});

test.describe("Desktop screens (pointer: fine)", () => {
	test("emulates fine pointer", async ({ page }) => {
		await openPreview(page, enLight, "/components/Input");
		const isFine = await page.evaluate(() => matchMedia("(pointer: fine)").matches);
		expect(isFine).toBe(true);
	});

	registerControlChecks("desktop");
});
