import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("AgentRun and Chat attribution render states and handle actions", async ({ page }) => {
	await openPreview(page, enLight, "/components/AgentRun");

	// All four states render in the preview card.
	await expect(page.locator('[data-slot="agent-run"][data-state="working"]').first()).toBeVisible();
	await expect(page.locator('[data-slot="agent-run"][data-state="paused"]').first()).toBeVisible();
	await expect(page.locator('[data-slot="agent-run"][data-state="done"]').first()).toBeVisible();
	await expect(page.locator('[data-slot="agent-run"][data-state="failed"]').first()).toBeVisible();

	// Drawn-mark checkmarks exist on completed steps.
	await expect(page.locator(".ts-motion-mark[data-ts-play] [data-ts-stroke]").first()).toBeVisible();

	// Attribution pill renders inside the ChatAssistantMessage carrying an AgentRun.
	const attribution = page.locator('[data-slot="message-attribution"]').first();
	await expect(attribution).toHaveText("via Moe");

	// Interactive step ticking and keyboard action on done state.
	const shipBtn = page.getByRole("button", { name: "Ship" }).first();
	await shipBtn.focus();
	await expect(shipBtn).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.getByText("Dispatch confirmation shipped.")).toBeVisible();

	// OpenUI fixture D23 action turn emits feedback.
	const fixtureRegion = page.getByRole("region", { name: "OpenUI fixture" });
	await fixtureRegion.getByRole("button", { name: "Ship" }).click();
	await expect(fixtureRegion.getByText("OpenUI action: Ship")).toBeVisible();
});

test("AgentRun prop table keeps union types in one cell on mobile", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, enLight, "/components/AgentRun");
	const tables = page.locator(".markdown-document table");
	await expect(tables.first()).toBeVisible();
	// A union type written with "|" must not split its row into more cells.
	for (const table of await tables.all()) {
		const columns = await table.getByRole("columnheader").count();
		for (const row of await table.locator("tbody tr").all()) {
			await expect(row.getByRole("cell")).toHaveCount(columns);
		}
	}
	await expectNoHorizontalScroll(page);
});
