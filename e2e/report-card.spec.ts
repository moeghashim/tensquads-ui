import { expect, test } from "@playwright/test";
import { axeBuilder } from "./helpers/axe";
import { expectNoHorizontalScroll, openPreview } from "./helpers/preview";

test("a report card opens from the keyboard, also in a locked reply", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ReportCard");
	const name = "Open full report: Burger places near you";
	const old = page.getByRole("region", { name: "An old, locked reply" });
	const open = old.getByRole("button", { name, exact: true });
	await expect(old.getByText("Sent", { exact: true })).toBeVisible();
	await expect(old.getByRole("button", { name: "Approve", exact: true })).toBeDisabled();
	await expect(open).toBeEnabled();
	await open.focus();
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status").filter({ hasText: "Opened:" })).toHaveText("Opened: olaya-burgers");
	await expect(open).toBeFocused();
	await expect(page.getByRole("region", { name: "An id that the app does not have" })).toHaveText(
		"This report is not available.",
	);
	await expectNoHorizontalScroll(page);
	expect((await axeBuilder(page).analyze()).violations).toEqual([]);

	await page.getByRole("link", { name, exact: true }).click();
	await expect(page).toHaveURL(
		(url) =>
			url.pathname === "/components/CompetitorReport" &&
			url.searchParams.get("locale") === "en" &&
			url.searchParams.get("dir") === "ltr" &&
			url.searchParams.get("theme") === "light",
	);
	await expect(page.getByRole("heading", { level: 1, name: "Burger places near you" })).toBeVisible();
});
