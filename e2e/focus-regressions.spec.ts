import { expect, type Locator, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

for (const route of ["/nodes", "/nodes/support"]) {
	test(`Hiding the guide restores visible focus on ${route}`, async ({ page }) => {
		for (const width of [390, 800, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			await openPreview(page, enLight, route);
			await page.getByRole("button", { name: width <= 800 ? "Workflow actions" : "Guide", exact: true }).click();
			if (width <= 800) await page.getByRole("menuitemcheckbox", { name: "Guide" }).click();
			await expect(page.getByRole("menu")).toHaveCount(0);
			const hide = page.getByRole("button", { name: "Hide guide" });
			await hide.focus();
			await page.keyboard.press("Enter");
			await expect(hide).toHaveCount(0);
			const trigger = page.getByRole("button", {
				name: width <= 800 ? "Workflow actions" : "Guide",
				exact: true,
			});
			await expect(trigger).toBeVisible();
			await expect(trigger).toBeFocused();
			await page.keyboard.press("Enter");
			if (width <= 800) {
				await page.getByRole("menuitemcheckbox", { name: "Guide", exact: true }).click();
			}
			await expect(hide).toBeVisible();
		}
	});
}

const ringColor = { light: "rgb(1, 105, 204)", dark: "rgb(2, 133, 255)" } as const;

/** The computed colour of `--ts-text` where the chat box sits. */
function textTokenColor(box: Locator) {
	return box.evaluate((element) => {
		const probe = document.createElement("span");
		probe.style.color = "var(--ts-text)";
		element.append(probe);
		const color = getComputedStyle(probe).color;
		probe.remove();
		return color;
	});
}

async function expectButtonRing(button: Locator, theme: "light" | "dark") {
	await expect(button).toBeFocused();
	await expect(button).toHaveCSS("outline-style", "solid");
	await expect(button).toHaveCSS("outline-width", "2px");
	await expect(button).toHaveCSS("outline-offset", "2px");
	await expect(button).toHaveCSS("outline-color", ringColor[theme]);
}

for (const theme of ["light", "dark"] as const) {
	test(`Chat box shows field focus with a dark edge in ${theme}`, async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme }, "/components/Chat");
		const composer = page.locator(".ts-chat__composer").first();
		const attach = composer.getByRole("button", { name: "Attach file" });
		const input = composer.getByRole("textbox");
		const restBorder = await composer.evaluate((element) => getComputedStyle(element).borderColor);
		const restWidth = await composer.evaluate((element) => getComputedStyle(element).borderTopWidth);
		const text = await textTokenColor(composer);
		expect(restBorder).not.toBe(text);

		await attach.click();
		await expect(attach).toBeFocused();
		await expect(attach).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("outline-style", "none");

		await input.click();
		await page.keyboard.type("Hello");
		await expect(input).toHaveValue("Hello");
		await expect(input).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("border-color", text);
		await expect(composer).toHaveCSS("border-top-width", restWidth);

		await page.keyboard.press("Tab");
		await expectButtonRing(attach, theme);
		await expect(composer).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("border-color", restBorder);
	});

	test(`Ask Petra box shows field focus with a dark edge in ${theme}`, async ({ page }) => {
		await page.goto(`/templates/onboarding?locale=en&theme=${theme}&frame=true&stage=market`);
		await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		const input = page.getByRole("textbox", { name: "Ask Petra" });
		const composer = page.locator(".ob-composer").filter({ has: input });
		const conversation = composer.getByRole("button", { name: "Conversation", exact: true });
		const send = composer.getByRole("button", { name: "Send" });
		const restBorder = await composer.evaluate((element) => getComputedStyle(element).borderColor);
		const restWidth = await composer.evaluate((element) => getComputedStyle(element).borderTopWidth);
		const text = await textTokenColor(composer);
		expect(restBorder).not.toBe(text);

		await input.click();
		await expect(input).toBeFocused();
		await expect(input).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("border-color", text);
		await expect(composer).toHaveCSS("border-top-width", restWidth);

		await page.keyboard.press("Tab");
		await expectButtonRing(send, theme);
		await expect(composer).toHaveCSS("outline-style", "none");
		await expect(composer).toHaveCSS("border-color", restBorder);

		await input.focus();
		await page.keyboard.press("Shift+Tab");
		await expectButtonRing(conversation, theme);
		await expect(composer).toHaveCSS("outline-style", "none");
	});
}
