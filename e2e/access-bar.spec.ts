import { expect, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

test("AccessBar changes mode, stays in view and leaves", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 600 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/AccessBar");
	const example = page.locator(".comp-stage-fit");
	const bar = example.getByRole("region", { name: "Viewing as owner" });
	const approve = example.getByRole("button", { name: "Approve" });
	await expect(bar).toContainText("Viewing Harbor Grill as its owner, Daniel Reyes");
	await expect(bar).toContainText("View only");
	await expect(approve).toBeDisabled();

	// The bar sticks while the workspace scrolls under it.
	const viewport = example.getByRole("region", { name: "Owner workspace" });
	await viewport.scrollIntoViewIfNeeded();
	await viewport.evaluate((element) => {
		element.scrollTop = element.scrollHeight;
	});
	await expect(bar).toBeInViewport({ ratio: 1 });

	await bar.getByRole("button", { name: "Allow changes" }).click();
	await expect(bar).toContainText("Changes are on");
	await expect(bar.getByRole("button", { name: "Allow changes" })).toHaveCount(0);
	await expect(example.getByRole("status")).toHaveText("Changes are on");
	await expect(approve).toBeEnabled();

	await bar.getByRole("button", { name: "Leave" }).click();
	await expect(example.getByText("You left the store.")).toBeVisible();
});
