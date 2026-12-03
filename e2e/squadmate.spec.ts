import { expect, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Squadmate previews every character and state", async ({ page }) => {
	await openPreview(page, enLight, "/components/Squadmate");
	await expect(page.getByRole("heading", { name: "Squadmate", level: 1, exact: true })).toBeVisible();
	const gallery = page.getByRole("region", { name: "Squadmates and states" });
	await expect(gallery.getByRole("img")).toHaveCount(130);
	await expect(gallery.getByRole("img", { name: "Petra, Idle" })).toBeVisible();
	const fixture = page.getByRole("region", { name: "OpenUI fixture" });
	const fixtureImage = fixture.getByRole("img", { name: "Petra, Planning" });
	await expect(fixtureImage).toBeVisible();
	await expect(fixtureImage).toHaveAttribute("width", "64");
	await expect(fixtureImage).toHaveAttribute("height", "64");
});
