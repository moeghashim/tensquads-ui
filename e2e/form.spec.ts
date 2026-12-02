import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Form submits current values and locks", async ({ page }) => {
	await openPreview(page, enLight, "/components/Form");
	const example = page.getByTestId("form-example");
	const name = example.getByRole("textbox", { name: "Project name" });
	const owner = example.getByRole("textbox", { name: "Owner" });
	const updates = example.getByRole("switch", { name: "Email updates" });
	const selectedLayout = example.getByRole("radio", { name: "List" });
	const alternateLayout = example.getByRole("radio", { name: "Grid" });
	const submit = example.getByRole("button", { name: "Save project" });
	await name.focus();
	await expect(name).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(owner).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(updates).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(selectedLayout).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(submit).toBeFocused();
	await name.fill("New project");
	await owner.fill("Sarah");
	await expect(updates).toHaveAttribute("aria-checked", "true");
	await updates.click();
	await selectedLayout.click();
	await alternateLayout.click();
	await expect(alternateLayout).toHaveAttribute("aria-checked", "true");
	await owner.press("Enter");
	await expect(example.getByText("Project saved.")).toBeVisible();
	await expect(example.locator(".ts-chat__user-message")).toHaveText("Save project");
	const submitted = JSON.parse(
		(await example.locator(".ts-chat__user-message").getAttribute("data-values")) ?? "{}",
	) as Record<string, unknown>;
	expect(submitted).toMatchObject({
		Project: {
			project: { value: "New project", componentType: "Field" },
			owner: { value: "Sarah", componentType: "Input" },
			emailUpdates: { value: false, componentType: "Switch" },
			layout: { value: "Grid", componentType: "SegmentedControl" },
		},
	});
	await expect(name).toHaveValue("New project");
	await expect(owner).toHaveValue("Sarah");
	for (const control of [name, owner, updates, selectedLayout, alternateLayout, submit]) {
		await expect(control).toBeDisabled();
	}
	await expectAccessible(page);
});
