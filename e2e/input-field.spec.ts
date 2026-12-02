import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const component of ["Input", "Field"] as const) {
	test(`${component} previews documented states`, async ({ page }) => {
		await openPreview(page, enLight, `/components/${component}`);
		await expect(page.getByRole("heading", { name: component, level: 1, exact: true })).toBeVisible();
		const inputs = page.getByRole("textbox");
		await expect(inputs).toHaveCount(component === "Input" ? 6 : 8);
		if (component === "Field") {
			await expect(page.locator('[data-slot="field"][data-invalid]')).toHaveCount(1);
			await expect(page.locator('.input-preview__item [data-slot="field-error"]')).toContainText(
				"This field is required.",
			);
		}
		const first = inputs.first();
		if (component === "Field") {
			await page.getByText("Empty").first().click();
			await expect(first).toBeFocused();
		}
		await first.focus();
		await page.keyboard.type("Hello");
		await expect(first).toHaveValue("Hello");
	});
}
