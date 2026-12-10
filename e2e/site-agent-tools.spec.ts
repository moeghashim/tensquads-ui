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

for (const width of [1000, 390]) {
	test(`Watch Petra build completes with closed sheets at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
		const palette = page.getByRole("button", { name: "Add a step", exact: true });
		const inspector = page.getByRole("button", { name: "Inspector", exact: true });
		await expect(palette).toHaveAttribute("aria-expanded", "false");
		await expect(inspector).toHaveAttribute("aria-expanded", "false");
		await page.getByRole("button", { name: "Workflow actions" }).click();
		await page.getByRole("menuitem", { name: "Watch Petra build" }).click();

		const panel = page.getByRole("complementary", { name: "Petra build log" });
		const dialog = page.getByRole("alertdialog", { name: "Confirm step deletion" });
		await expect(dialog).toBeVisible();
		await expect(step(page, "step-1")).toContainText("Order follow-up");
		await expect(edge(page, "step-1", "end")).toHaveCount(1);
		await expect(step(page, "faq")).toHaveCount(1);
		await dialog.getByRole("button", { name: "Confirm delete" }).click();
		await expect(dialog).toBeHidden();
		await expect(panel).toHaveAttribute("data-phase", "done");
		await expect(step(page, "step-1")).toContainText("Order follow-up");
		await expect(step(page, "faq")).toHaveCount(0);
		await expect(panel).toContainText("Confirmed — deleted “Answer from FAQ”");
		await expect(palette).toHaveAttribute("aria-expanded", "false");
		await expect(inspector).toHaveAttribute("aria-expanded", "false");

		if (width === 390) {
			await panel.getByRole("button", { name: "Close Petra run" }).click();
			await page.getByRole("button", { name: "Order follow-up Agent", exact: true }).click();
			await inspector.click();
			await expect(page.getByRole("region", { name: "Connections", exact: true })).toContainText("To End");
			await inspector.click();
		} else {
			await expect(edge(page, "step-1", "end")).toHaveCount(1);
		}
		await expectAccessible(page);
		await expectNoHorizontalScroll(page);
	});
}

test("Watch Petra build restores an already open Inspector sheet", async ({ page }) => {
	await page.setViewportSize({ width: 1000, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/nodes");
	const inspector = page.getByRole("button", { name: "Inspector", exact: true });
	await inspector.click();
	await page.getByRole("button", { name: "Workflow actions" }).click();
	await page.getByRole("menuitem", { name: "Watch Petra build" }).click();
	const dialog = page.getByRole("alertdialog", { name: "Confirm step deletion" });
	await expect(dialog).toBeVisible();
	await dialog.getByRole("button", { name: "Cancel" }).click();
	await expect(page.getByRole("complementary", { name: "Petra build log" })).toHaveAttribute("data-phase", "done");
	await expect(inspector).toHaveAttribute("aria-expanded", "true");
	await expect(page.getByRole("button", { name: "Add a step", exact: true })).toHaveAttribute(
		"aria-expanded",
		"false",
	);
	await expect(step(page, "faq")).toHaveCount(1);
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
	const panel = page.getByRole("complementary", { name: "Petra build log" });
	await expect(panel).toBeVisible();
	const dialog = page.getByRole("alertdialog", { name: "Confirm step deletion" });
	await expect(dialog).toBeVisible();
	await dialog.getByRole("button", { name: "Cancel" }).click();
	await expect(panel).toHaveAttribute("data-phase", "done");
	await expectAccessible(page);
	await expectNoHorizontalScroll(page);
});
