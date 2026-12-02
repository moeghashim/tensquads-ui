import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const reducedMotion of ["no-preference", "reduce"] as const) {
	test(`documentation copy keeps its width with ${reducedMotion} motion`, async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.emulateMedia({ reducedMotion });
		await openPreview(page, enLight, "/components/Button");
		const codeBlock = page.locator(".copyable-code").first();
		const button = codeBlock.getByRole("button");
		const code = await codeBlock.locator("code").textContent();
		const width = await button.evaluate((element) => element.getBoundingClientRect().width);
		await button.click();
		await expect(button).toHaveAccessibleName("Copied");
		await expect(codeBlock.getByRole("status")).toHaveText("Copied");
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
		// D36 requires icon-swap controls to keep their width in both label states.
		expect(await button.evaluate((element) => element.getBoundingClientRect().width)).toBeCloseTo(width, 1);
		await expect(button).toHaveAccessibleName("Copy");
		expect(await button.evaluate((element) => element.getBoundingClientRect().width)).toBeCloseTo(width, 1);
	});
}
