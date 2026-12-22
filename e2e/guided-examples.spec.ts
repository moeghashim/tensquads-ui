import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectAccessible, openPreview } from "./helpers/preview";

async function openExample(page: Page, name: string, id: string, title: string) {
	await page.goto(`/components/${name}?example=${id}&locale=en&theme=light`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const guide = page.getByRole("region", { name: title, exact: true });
	await expect(guide.getByRole("heading", { name: title })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Full example", exact: true })).toBeVisible();
	return guide;
}
async function reset(guide: Locator) {
	const button = guide.getByRole("button", { name: "Reset", exact: true });
	await button.press("Enter");
	await expect(button).toBeFocused();
}
test("Enter saves a price and moves down, Retry saves the retained draft", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const guide = await openExample(page, "RecordTable", "edit-price", "Edit a price");
	const grid = guide.getByRole("grid");
	await expect(grid.getByRole("columnheader")).toHaveCount(2);
	const rose = grid.getByRole("row", { name: /Taif Rose/ }).locator('[data-col="price"]');
	const silk = grid.getByRole("row", { name: /Silk Abaya/ }).locator('[data-col="price"]');
	const status = guide.locator('p[role="status"][aria-live="polite"]');
	await rose.click();
	await grid.getByRole("textbox").fill("620");
	await page.keyboard.press("Enter");
	await expect(silk).toBeFocused();
	await expect(rose).toContainText("620");
	await expect(rose.getByRole("status", { name: "Saved" })).toBeAttached();
	await expect(status).toHaveText("Saved Taif Rose locally at SAR 620.");
	await page.keyboard.press("Enter");
	await grid.getByRole("textbox").fill("490");
	await page.keyboard.press("Enter");
	await expect(status).toContainText("save failed. Draft: SAR 490");
	await expect(silk).toContainText("490");
	await guide.getByRole("button", { name: "Retry" }).click();
	await expect(status).toHaveText("Saved Silk Abaya locally at SAR 490.");
	await expect(silk.getByRole("status", { name: "Saved" })).toBeAttached();
	await reset(guide);
	await expect(rose).toContainText("640");
	await expect(silk).toContainText("520");
	await expect(status).toContainText("Edit Silk Abaya");
});
test("a corrected price saves with Enter after the first failure", async ({ page }) => {
	const guide = await openExample(page, "RecordTable", "edit-price", "Edit a price");
	const grid = guide.getByRole("grid");
	const silk = grid.getByRole("row", { name: /Silk Abaya/ }).locator('[data-col="price"]');
	const status = guide.locator('p[role="status"]');
	await silk.click();
	await grid.getByRole("textbox").fill("490");
	await page.keyboard.press("Enter");
	await expect(status).toContainText("save failed. Draft: SAR 490");
	await silk.click();
	await grid.getByRole("textbox").fill("480");
	await page.keyboard.press("Enter");
	await expect(status).toHaveText("Saved Silk Abaya locally at SAR 480.");
	await expect(silk).toContainText("480");
	await expect(guide.getByRole("button", { name: "Retry" })).toHaveCount(0);
});

test("Try it opens Preview when the same guide is already selected", async ({ page }) => {
	const guide = await openExample(page, "Button", "submit-once", "Submit once");
	const stage = page.locator(".stage-box");
	await stage.getByRole("radio", { name: "Code", exact: true }).click();
	await expect(guide).toBeHidden();
	await page.keyboard.press("ControlOrMeta+k");
	const palette = page.getByRole("dialog", { name: "Search", exact: true });
	await palette.getByRole("combobox").fill("Button");
	await palette.getByRole("link", { name: "Try it" }).click();
	await expect(stage.getByRole("radio", { name: "Preview", exact: true })).toBeChecked();
	await expect(guide).toBeVisible();
});

test("pending Submit ignores a second press and Reset restores the count", async ({ page }) => {
	await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
	const guide = await openExample(page, "Button", "submit-once", "Submit once");
	const submit = guide.getByRole("button", { name: "Submit", exact: true });
	const status = guide.locator('p[role="status"][aria-live="polite"]');
	await page.clock.pauseAt(new Date("2026-01-01T01:00:00Z"));
	await submit.press("Enter");
	await expect(status).toHaveText("Submitting…");
	await page.keyboard.press("Enter");
	await page.clock.runFor(2000);
	await expect(status).toHaveText("Submissions: 1");
	await page.clock.resume();
	await reset(guide);
	await expect(status).toHaveText("Submissions: 0");
	await guide.getByRole("link", { name: "Next example" }).click();
	await expect(page).toHaveURL(/AgentRun\?.*example=finish-step/);
	await expect(page.getByRole("region", { name: "Finish a step" })).toBeVisible();
});
test("finishing the last step completes the run and Reset returns to working", async ({ page }) => {
	const guide = await openExample(page, "AgentRun", "finish-step", "Finish a step");
	const status = guide.locator('p[role="status"][aria-live="polite"]');
	await expect(status).toHaveText("2 of 3 steps complete.");
	await guide.getByRole("button", { name: "Attach label" }).press("Enter");
	await expect(guide.getByRole("article")).toHaveAttribute("data-state", "done");
	await expect(status).toHaveText("Label attached. Run complete.");
	await reset(guide);
	await expect(guide.getByRole("article")).toHaveAttribute("data-state", "working");
	await expect(status).toHaveText("2 of 3 steps complete.");
});
test("stage source and stream describe the selected guide", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openExample(page, "Button", "submit-once", "Submit once");
	const stage = page.locator(".stage-box");
	const view = stage.getByRole("button", { name: "View", exact: true });
	await view.click();
	await stage.getByRole("radio", { name: "English" }).press("Escape");
	await expect(view).toBeFocused();
	await expect(view).toHaveAttribute("aria-expanded", "false");
	await stage.getByRole("radio", { name: "Code" }).click();
	await expect(stage.locator("code")).toContainText("function SubmitOnce");
	await stage.getByRole("radio", { name: "OpenUI" }).click();
	await expect(stage.locator("code")).toContainText('Button("Submit"');
});

for (const [name, id, title] of [
	["Button", "submit-once", "Submit once"],
	["RecordTable", "edit-price", "Edit a price"],
	["AgentRun", "finish-step", "Finish a step"],
] as const) {
	test(`${name} copies the same short guided prompt from the rail and More`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openExample(page, name, id, title);
		await page.evaluate(() =>
			Object.defineProperty(navigator, "clipboard", {
				value: { writeText: async (text: string) => sessionStorage.setItem("copy", text) },
			}),
		);
		const readCopy = () => page.evaluate(() => sessionStorage.getItem("copy") ?? "");
		await page.getByRole("button", { name: "Copy prompt" }).click();
		await expect
			.poll(readCopy)
			.toContain(`https://tensquads-ui-preview.moe-678.workers.dev/components/${name}.md#${id}`);
		const prompt = await readCopy();
		expect(prompt).toContain(title);
		expect(prompt.length).toBeLessThan(1000);

		await page.setViewportSize({ width: 390, height: 844 });
		const row = page.locator(".doc-actions");
		await expect(row.getByRole("button", { name: "Copy code" })).toBeVisible();
		await expect(row.getByRole("button", { name: "Copy page" })).toBeVisible();
		await expect(page.getByRole("button", { name: "Copy prompt" })).toHaveCount(0);
		await page.evaluate(() => sessionStorage.removeItem("copy"));
		const more = row.getByRole("button", { name: "More", exact: true });
		await more.click();
		await page.getByRole("button", { name: "Copy prompt" }).click();
		await expect.poll(readCopy).toBe(prompt);
		await page.keyboard.press("Escape");
		await expect(more).toBeFocused();
	});
}
test("task jumps and rail content fit behind site search", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
	await expect(page.getByRole("link", { name: "Edit a price" })).toHaveAttribute("href", /example=edit-price/);
	await page.getByRole("button", { name: "Search ⌘K" }).click();
	const dialog = page.getByRole("dialog", { name: "Search" });
	await dialog.getByRole("combobox").fill("RecordTable — Edit a price");
	await expect(dialog.getByRole("link", { name: "Try it" })).toBeVisible();
	await expectAccessible(page);
	await dialog.getByRole("link", { name: "Try it" }).click();
	await expect(page).toHaveURL(/RecordTable\?.*example=edit-price/);
});

test("Next example in a phone preview preserves the site settings", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/components/Button?example=submit-once&locale=en&dir=ltr&theme=system");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const stage = page.locator(".stage-box");
	await stage.getByRole("radio", { name: "العربية" }).click();
	await stage.getByRole("radio", { name: "390px" }).click();
	await page.frameLocator("iframe.comp-stage-phone").getByRole("link", { name: "المثال التالي" }).click();
	await expect(page).toHaveURL(
		(url) =>
			url.pathname === "/components/AgentRun" &&
			url.searchParams.get("example") === "finish-step" &&
			url.searchParams.get("locale") === "en" &&
			url.searchParams.get("dir") === "ltr" &&
			url.searchParams.get("theme") === "system",
	);
});

test("RecordTable documents single-click editing alongside keyboard controls", async ({ request }) => {
	const response = await request.get("/components/RecordTable.md");
	expect(await response.text()).toMatch(/Single click.*Open the cell editor.*\n.*Enter.*F2/);
});

test("section links follow the fragment in the rail and phone More menu", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/components/Button?locale=en&theme=light#props");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const rail = page.locator(".sl-rail .doc-toc");
	const current = rail.locator('[aria-current="location"]');
	await expect(current).toHaveAttribute("href", "#props");
	await rail.locator('a[href="#description"]').click();
	await expect(current).toHaveAttribute("href", "#description");
	await page.goBack();
	await expect(current).toHaveAttribute("href", "#props");
	await page.setViewportSize({ width: 390, height: 844 });
	const more = page.getByRole("button", { name: "More", exact: true });
	await more.click();
	const phone = page.locator('.comp-more-panel [aria-current="location"]');
	await expect(phone).toHaveAttribute("href", "#props");
	await page.keyboard.press("Escape");
	await page.evaluate(() => {
		location.hash = "missing";
	});
	await more.click();
	await expect(phone).toHaveAttribute("href", "#overview");
});
