import { expect, type Page, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const step = (page: Page, id: string) => page.locator(`[data-node-id="${id}"]`);
const edge = (page: Page, from: string, to: string) => page.locator(`[data-edge-from="${from}"][data-edge-to="${to}"]`);

type WebMcpLog = { registered: string[]; unregistered: string[] };

async function stubModelContext(page: Page) {
	await page.addInitScript(() => {
		const log: WebMcpLog = { registered: [], unregistered: [] };
		(window as Window & { __webmcp?: WebMcpLog }).__webmcp = log;
		Object.defineProperty(document, "modelContext", {
			configurable: true,
			value: {
				registerTool(tool: { name: string }, options?: { signal?: AbortSignal }) {
					log.registered.push(tool.name);
					options?.signal?.addEventListener(
						"abort",
						() => {
							log.unregistered.push(tool.name);
						},
						{ once: true },
					);
					return Promise.resolve();
				},
				unregisterTool(name: string) {
					log.unregistered.push(name);
				},
			},
		});
	});
}

test("Watch Petra build runs agent.act steps, confirms delete, updates the graph, and uses undo history", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");

	await expect(step(page, "faq")).toBeVisible();
	await page.getByRole("button", { name: "Watch Petra build" }).click();

	const panel = page.getByRole("complementary", { name: "Petra build log" });
	await expect(panel).toBeVisible();

	const dialog = page.getByRole("alertdialog", { name: "Confirm step deletion" });
	await expect(dialog).toBeVisible();
	await expect(dialog).toContainText("Answer from FAQ");
	await expect(step(page, "faq")).toBeVisible();
	await expect(step(page, "step-1")).toContainText("Order follow-up");
	await expect(edge(page, "step-1", "end")).toHaveCount(1);

	await dialog.getByRole("button", { name: "Confirm delete" }).click();
	await expect(dialog).toBeHidden();
	await expect(panel).toHaveAttribute("data-phase", "done");

	await expect(step(page, "step-1")).toContainText("Order follow-up");
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
	await expect(step(page, "faq")).toHaveCount(0);
	await expect(panel).toContainText("Confirmed — deleted “Answer from FAQ”");

	await page.getByRole("button", { name: "Undo (⌘Z)" }).click();
	await expect(step(page, "faq")).toBeVisible();

	await expectAccessible(page);
	await expectNoHorizontalScroll(page);
});

test("Watch Petra build delete waits for confirmation, Cancel keeps the node, and reduced motion runs immediately", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");

	await page.getByRole("button", { name: "Watch Petra build" }).click();

	const panel = page.getByRole("complementary", { name: "Petra build log" });
	await expect(panel).toBeVisible();
	await expect(panel).toHaveAttribute("data-reduced-motion", "true");

	const dialog = page.getByRole("alertdialog", { name: "Confirm step deletion" });
	await expect(dialog).toBeVisible();
	await expect(step(page, "faq")).toBeVisible();

	await dialog.getByRole("button", { name: "Cancel" }).click();
	await expect(dialog).toBeHidden();
	await expect(panel).toHaveAttribute("data-phase", "done");

	await expect(step(page, "faq")).toBeVisible();
	await expect(step(page, "step-1")).toContainText("Order follow-up");
	await expect(edge(page, "step-1", "end")).toHaveCount(1);
	await expect(panel).toContainText("Cancelled — kept “Answer from FAQ”");

	await expectAccessible(page);
	await expectNoHorizontalScroll(page);
});

test("Watch Petra build can be stopped mid-run", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");

	await page.getByRole("button", { name: "Watch Petra build" }).click();

	const panel = page.getByRole("complementary", { name: "Petra build log" });
	await expect(panel).toBeVisible();
	await panel.getByRole("button", { name: "Stop run" }).click();

	await expect(panel).toHaveAttribute("data-phase", "stopped");
	const start = page.getByRole("button", { name: "Watch Petra build" });
	await expect(start).toBeEnabled();
	await expect(start).toHaveAttribute("aria-pressed", "false");
	await start.click();
	await expect(start).toHaveAttribute("aria-pressed", "true");
	await panel.getByRole("button", { name: "Stop run" }).click();
	await expect(panel).toHaveAttribute("data-phase", "stopped");
});

test("WebMCP tools register on /nodes and /dashboards/home and clean up on navigation", async ({ page }) => {
	await stubModelContext(page);
	await page.setViewportSize({ width: 1440, height: 900 });

	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	await expect
		.poll(() => page.evaluate(() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.registered.length ?? 0))
		.toBeGreaterThanOrEqual(3);

	const builderRegisteredCount = await page.evaluate(
		() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.registered.length ?? 0,
	);
	await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Nodes" }).click();
	await expect(page).toHaveURL(/\/workflows/);
	await expect
		.poll(() => page.evaluate(() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.unregistered.length ?? 0))
		.toBe(builderRegisteredCount);

	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/home");
	await expect(
		page.getByText(
			"In a WebMCP browser, an assistant can read this dashboard and answer questions. It cannot approve money without you.",
		),
	).toBeVisible();
	await expect
		.poll(() => page.evaluate(() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.registered.length ?? 0))
		.toBeGreaterThanOrEqual(3);

	const dashboardRegisteredCount = await page.evaluate(
		() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.registered.length ?? 0,
	);
	await page.getByRole("link", { name: "Admin dashboard" }).click();
	await expect(page).toHaveURL(/\/dashboards\/admin/);
	await expect
		.poll(() => page.evaluate(() => (window as Window & { __webmcp?: WebMcpLog }).__webmcp?.unregistered.length ?? 0))
		.toBe(dashboardRegisteredCount);
});

test("390 px builder Petra log and store dashboard pass axe with no horizontal overflow", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });

	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/home");
	await expect(
		page.getByText(
			"In a WebMCP browser, an assistant can read this dashboard and answer questions. It cannot approve money without you.",
		),
	).toBeVisible();
	await expectAccessible(page);
	await expectNoHorizontalScroll(page);

	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	await page.getByRole("button", { name: "Workflow actions" }).click();
	await page.getByRole("menuitem", { name: "Watch Petra build" }).click();
	await expect(page.getByRole("complementary", { name: "Petra build log" })).toBeVisible();
	await expectAccessible(page);
	await expectNoHorizontalScroll(page);
});
