import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Locator, type Route, test } from "@playwright/test";
import { isRouteSelected } from "./helpers/e2e-filters";
import { expectAccessible } from "./helpers/preview";

const route = "/templates/live-chat";

// The check that the template README gives to an agent runs here as it is written, so it stays true. It clicks a
// first question directly after the page opens.
test("the README check of the live chat passes", async ({ page }, testInfo) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	const readme = readFileSync(join(process.cwd(), "templates/live-chat/README.md"), "utf8");
	const code = readme.match(/### Check it with Playwright\n\n```ts\n([\s\S]*?)```/)?.[1]?.trim();
	if (!code) throw new Error("The live chat README must include a nonempty Playwright example.");
	expect(code.split("\n").length).toBeLessThanOrEqual(12);
	const run = code
		.replace('"/"', JSON.stringify(`${route}?locale=en&theme=light&frame=true`))
		.replace('"chat.png"', JSON.stringify(testInfo.outputPath("chat.png")));
	const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
	await new AsyncFunction("page", "expect", run)(page, expect);
	await expectAccessible(page);
});

test("the server page offers no dead button or field", async ({ browser, baseURL }) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto(`${route}?locale=en&theme=light&frame=true`);
	const first = page.getByRole("button", { name: "How did sales go this week?" });
	await expect(first).toBeDisabled();
	await expect(page.getByRole("textbox", { name: "Message" })).toBeDisabled();
	// Its place down the page. The width changes when the web font arrives.
	const place = async (button: Locator) => {
		const box = await button.boundingBox();
		return [box?.y, box?.height];
	};
	const before = await place(first);
	await context.close();

	// Nothing moves when React takes the page over.
	const live = await browser.newContext({ baseURL });
	const after = await live.newPage();
	await after.goto(`${route}?locale=en&theme=light&frame=true`);
	const ready = after.getByRole("button", { name: "How did sales go this week?" });
	await expect(ready).toBeEnabled();
	await expect.poll(() => place(ready)).toEqual(before);
	await expectAccessible(after);
	await live.close();
});

// The preview Worker answers /api/chat with the route of the template and no model, so no test calls one.
test("the live chat draws UI, locks an approval and a form, and retries after an error", async ({ page }) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	await page.goto(`${route}?locale=en&theme=light&frame=true`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const log = page.getByRole("log");
	const ask = (question: string) => page.getByRole("button", { name: question, exact: true }).click();
	const blocks = log.locator(".ts-chat-reply__openui");

	await ask("How did sales go this week?");
	await expect(log.getByText("Sales by day in SAR").first()).toBeVisible();
	await expect(log.getByText("These are sample replies.")).toBeVisible();
	// The asked question leaves the suggestions.
	const suggestions = page.getByRole("group", { name: "Suggestions" });
	await expect(suggestions.getByRole("button")).toHaveCount(3);
	// The row scrolls sideways, and the keyboard brings its last question fully into view.
	await suggestions.getByRole("button").first().focus();
	await page.keyboard.press("Tab");
	await page.keyboard.press("Tab");
	await expect(suggestions.getByRole("button").last()).toBeFocused();
	await expect(suggestions.getByRole("button").last()).toBeInViewport({ ratio: 1 });

	await ask("Can we refund order 1042? Let me decide.");
	await log.getByRole("button", { name: "Approve" }).click();
	await expect(log.getByText("This is a sample: I noted your approval, but no money moved.")).toBeVisible();
	const approval = blocks.filter({ hasText: "Refund SAR 142 for order 1042" });
	await expect(approval).toHaveAttribute("data-locked", "");
	await expect(approval.getByText("Sent", { exact: true })).toBeVisible();
	await expect(approval.getByRole("button", { name: "Approve" })).toBeDisabled();
	await expect(approval.getByRole("button", { name: "Decline" })).toBeDisabled();

	await ask("I want to add a new product to the menu. Show me the form.");
	const name = log.getByRole("textbox", { name: "Product name" });
	await name.fill("Mushroom melt");
	await log.getByRole("button", { name: "Add to menu" }).click();
	await expect(log.getByText("This is a sample: I received your details, but nothing was saved.")).toBeVisible();
	await expect(name).toBeDisabled();
	await expect(name).toHaveValue("Mushroom melt");

	await page.route("**/api/chat", (request) => request.fulfill({ status: 500, json: { error: "server_error" } }), {
		times: 1,
	});
	await ask("Which orders are waiting?");
	const error = page.getByRole("alert").filter({ hasText: /The reply did not load|تعذّر تحميل الرد/ });
	await expect(error).toBeVisible();
	await expect(error).toContainText("The reply did not load.");
	await page.getByRole("button", { name: "العربية", exact: true }).click();
	await error.getByRole("button", { name: "إعادة المحاولة" }).click();
	await expect(log.getByText("أربعة طلبات تنتظر", { exact: false })).toBeVisible();
	await expect(log.getByRole("table")).toBeVisible();
	await expect(error).toHaveCount(0);
	await expect(log.getByText("These are sample replies.")).toHaveCount(1);

	await expect(page.getByRole("button", { name: "كيف كانت المبيعات هذا الأسبوع؟" })).toHaveCount(0);
	await page.getByRole("button", { name: "English", exact: true }).click();
	await expect(suggestions).toHaveCount(0);
	await expectAccessible(page);

	await page.getByRole("button", { name: "New chat" }).click();
	await expect(page.getByText("Ask about your store")).toBeVisible();
	await expect(suggestions.getByRole("button")).toHaveCount(4);
});

test("a pending reply pauses earlier approvals and forms without losing a draft", async ({ page }) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	await page.goto(`${route}?locale=en&theme=light&frame=true`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const log = page.getByRole("log");
	const approve = log.getByRole("button", { name: "Approve" });
	const decline = log.getByRole("button", { name: "Decline" });
	const name = log.getByRole("textbox", { name: "Product name" });
	const submit = log.getByRole("button", { name: "Add to menu" });
	await page.route(
		"**/api/chat",
		(request) =>
			request.fulfill({
				contentType: "text/plain",
				body: "```openui\nroot = LiveRuns([])\n```",
			}),
		{ times: 1 },
	);
	await page.getByRole("button", { name: "Which orders are waiting?" }).click();
	const empty = log.getByText("No runs right now");
	await expect(empty).toBeVisible();
	await page.getByRole("button", { name: "Can we refund order 1042? Let me decide." }).click();
	await expect(approve).toBeEnabled();
	await page.getByRole("button", { name: "I want to add a new product to the menu. Show me the form." }).click();
	await name.fill("Mushroom melt");

	const pending = Promise.withResolvers<Route>();
	await page.route("**/api/chat", pending.resolve, { times: 1 });
	await page.getByRole("button", { name: "How did sales go this week?" }).click();
	const request = await pending.promise;
	const controls = [approve, decline, name, submit];
	for (const control of controls) await expect(control).toBeDisabled();
	await expect(log.getByText("Sent", { exact: true })).toHaveCount(0);
	await expect(empty).toBeVisible();
	await request.continue();
	await expect(log.getByText("Sales by day in SAR").first()).toBeVisible();
	for (const control of controls) await expect(control).toBeEnabled();
	await expect(name).toHaveValue("Mushroom melt");
	await expectAccessible(page);
});

test("a suggestion inside a reply also takes its question out of the row", async ({ page }) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	await page.goto(`${route}?locale=en&theme=light&frame=true`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.route(
		"**/api/chat",
		(request) =>
			request.fulfill({
				contentType: "text/plain",
				body: '```openui\nroot = Suggestions([{ label: "Which orders are waiting?" }])\n```',
			}),
		{ times: 1 },
	);
	await page.getByRole("button", { name: "How did sales go this week?" }).click();
	const inReply = page.getByRole("log").getByRole("button", { name: "Which orders are waiting?" });
	const row = page.getByRole("button", { name: "Which orders are waiting?" }).and(page.locator(":enabled"));
	await inReply.click();
	// The row holds the two questions that were not asked. The one in the reply stays, locked.
	await expect(page.getByRole("group", { name: "Suggestions" }).last().getByRole("button")).toHaveCount(2);
	await expect(row).toHaveCount(0);
	await expectAccessible(page);
});

test("on a phone the suggestion row starts at its start again after each turn", async ({ page }) => {
	test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${route}?locale=en&theme=light&frame=true`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const suggestions = page.getByRole("group", { name: "Suggestions" }).getByRole("button");
	await page.getByRole("button", { name: "How did sales go this week?", exact: true }).click();
	await expect(suggestions).toHaveCount(3);
	// The last one is off the edge, so choosing it scrolls the row.
	await suggestions.last().click();
	await expect(suggestions).toHaveCount(2);
	await expect(page.getByRole("textbox", { name: "Product name" })).toBeVisible();
	await expect(suggestions.first()).toBeInViewport({ ratio: 1 });
	await expectAccessible(page);
});
