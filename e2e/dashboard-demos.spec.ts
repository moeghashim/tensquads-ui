import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

test("admin dashboard shows the stores and keeps Squad images", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/admin");
	await expect(page.getByRole("heading", { level: 2, name: "Stores", exact: true })).toBeVisible();
	await expect(page.locator(".super-admin__table tbody tr")).toHaveCount(9);
	await expect(page.getByRole("button", { name: "Usage and billing" })).toHaveCount(0);
	await expect(page.getByRole("button", { name: "Admin users" })).toHaveCount(0);
	await expectAccessible(page);
	await page.getByRole("button", { name: "View as owner: Harbor Grill" }).first().click();
	await expect(page.locator(".ts-access-bar__who")).toBeFocused();
	await page.getByRole("button", { name: "Leave" }).click();
	await expect(page.getByRole("heading", { level: 2, name: /Harbor Grill/ })).toBeFocused();
	await page.getByRole("button", { name: /^Squad images/ }).click();
	await expect(page).toHaveURL(/view=images/);
	await page.getByRole("button", { name: "With bugs" }).click();
	await expect(page.getByRole("row")).toHaveCount(5);
	await page.getByRole("button", { name: "All", exact: true }).click();
	await page.getByRole("row", { name: /registry\.agents\.example\/orders:1\.8\.2/ }).click();
	await expect(page.locator(".template-detail-rows")).toContainText("registry.agents.example/orders:1.8.2");
	await expect(page.locator(".dashboard-stack .ts-card").nth(1).locator(".dashboard-inset-row")).toHaveCount(2);
	await expect(page.locator(".dashboard-stack .ts-card").nth(2).locator(".dashboard-inset-row")).toHaveCount(2);
	await page.getByRole("button", { name: "With requests" }).click();
	await expect(page.getByRole("row")).toHaveCount(6);
	await page.getByRole("row", { name: /registry\.agents\.example\/analytics:1\.1\.2/ }).click();
	await expect(page.locator(".template-detail-rows")).toContainText("registry.agents.example/analytics:1.1.2");
	await expect(page.locator(".dashboard-stack .ts-card").nth(1)).toContainText("No open bugs");
	await expect(page.locator(".dashboard-stack .ts-card").nth(2).locator(".dashboard-inset-row")).toHaveCount(4);
	await expectAccessible(page);
	await page.getByRole("button", { name: /^Stores/ }).click();
	await expect(page).not.toHaveURL(/view=/);
	await expect(page.getByRole("heading", { level: 2, name: "Stores", exact: true })).toBeVisible();
	await expectNoHorizontalScroll(page);
});

test("admin image records and reference totals agree in en", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/admin");
	await page.getByRole("button", { name: /^Squad images/ }).click();
	await expect(page.locator(".ts-stat-tile__value [aria-live]")).toHaveText(["7", "127", "8", "15", "4"]);
	await expect(page.locator(".ts-stat-tile__footer")).toHaveText([
		"3 stable · 2 beta or draft",
		"16 behind the latest version",
		"2 high severity",
		"3 in progress",
		"of 7 images",
	]);
	const records = [
		["orders", "Orders", "Order processing and fulfillment", "6 hours ago", 34, 2, 2, "22 of 34 (65%)"],
		["support", "Support", "Customer support and triage", "1 day ago", 21, 2, 3, "20 of 21 (95%)"],
		["marketing", "Marketing", "Campaign planning and reporting", "2 days ago", 18, 2, 3, "17 of 18 (94%)"],
		["finance", "Finance", "Payout reconciliation and reporting", "5 days ago", 15, 0, 3, "14 of 15 (93%)"],
		["inventory", "Inventory", "Stock monitoring and replenishment", "9 days ago", 14, 2, 0, "13 of 14 (93%)"],
		["analytics", "Analytics", "Store performance insights", "16 days ago", 13, 0, 4, "13 of 13 (100%)"],
		["people", "People", "Hiring and team operations", "21 days ago", 12, 0, 0, "12 of 12 (100%)"],
	] as const;
	for (const [id, name, role, age, deployed, bugs, requests, latest] of records) {
		const row = page.getByRole("row").filter({ hasText: `registry.agents.example/${id}:` });
		await expect(row.locator("strong")).toHaveText(name);
		await expect(row.getByRole("cell").nth(2)).toHaveText(age);
		await expect(row.getByRole("cell").nth(3)).toHaveText(String(deployed));
		await expect(row.getByRole("cell").nth(4)).toHaveText(String(bugs));
		await row.click();
		const cards = page.locator(".dashboard-stack .ts-card");
		await expect(cards.first().getByRole("heading")).toHaveText(name);
		await expect(cards.first().locator("p")).toHaveText(role);
		await expect(page.locator(".template-detail-rows")).toContainText(age);
		await expect(page.locator(".template-detail-rows")).toContainText(latest);
		await expect(cards.nth(1).locator(".dashboard-inset-row")).toHaveCount(bugs);
		await expect(cards.nth(2).locator(".dashboard-inset-row")).toHaveCount(requests);
		if (!bugs) await expect(cards.nth(1).locator(".dashboard-empty-line")).toBeVisible();
		if (!requests) await expect(cards.nth(2).locator(".dashboard-empty-line")).toBeVisible();
		for (const title of await cards.locator(".dashboard-inset-title strong").allTextContents()) {
			expect(title).toMatch(/[A-Za-z]/);
		}
	}
	await page.getByRole("row").filter({ hasText: "registry.agents.example/orders:" }).click();
	await expect(page.locator(".dashboard-inset-title strong")).toHaveText([
		"Retry can duplicate a shipment",
		"Status may lag after a refund",
		"Add split shipment support",
		"Add gift order notes",
	]);
});

test("store approvals send a command and the ask bar preserves URL state", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/home");
	await expect(page.getByRole("heading", { name: /Moe/ })).toBeVisible();
	await expect(page.getByRole("button", { name: "Approve" }).first()).toBeEnabled();
	await page.getByRole("button", { name: "Approve" }).first().click();
	await expect(page.locator(".ts-card__count")).toHaveText("3");
	await expect(page.locator(".sent-commands")).toBeVisible();
	await expect(page.locator(".sent-commands")).not.toHaveAttribute("open", "");
	await page.getByText("Sent commands", { exact: true }).click();
	await expect(page.locator(".sent-commands pre")).toContainText('"type": "ApprovalDecision"');
	await expect(page.locator(".ts-approval-card__agent").first()).toContainText("Rio");
	await expectAccessible(page);
	await expectNoHorizontalScroll(page);
	const field = page.getByRole("textbox", { name: "Ask Petra" });
	await field.fill("What did we sell today?");
	await field.press("Enter");
	await expect(page).toHaveURL(/\/chat\?.*locale=en.*dir=ltr.*theme=light/);
	expect(decodeURIComponent(page.url())).not.toContain("today");
	const conversation = page.getByRole("log");
	await expect(conversation.getByText("What did we sell today?", { exact: true })).toHaveCount(1);
	// The sample does not pretend to know, and it shows no scripted work for this question.
	await expect(conversation.getByText("This site has no live model.", { exact: false })).toBeVisible();
	await expect(conversation.getByRole("region", { name: "Work steps" })).toHaveCount(0);
	await expect(conversation.getByText("Set up a store for me")).toHaveCount(0);
	await expect(page.locator(".chat-guide-chip__num, .chat-guide__number")).toHaveText(["1", "6", "1", "6"]);
});

test("the store ask bar sits in the content panel in Arabic", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/dashboards/home");
	const [bar, panel, sidebar] = await Promise.all(
		[".ts-ask-bar", ".dashboard-panel--home", ".dashboard-window > .ts-sidebar-shell"].map((part) =>
			page.locator(part).boundingBox(),
		),
	);
	expect(bar!.x).toBeGreaterThanOrEqual(panel!.x);
	expect(bar!.x + bar!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
	expect(bar!.x + bar!.width).toBeLessThanOrEqual(sidebar!.x);
	await expectAccessible(page);
});

for (const view of ["home", "stores", "images"] as const) {
	test(`dashboard ${view} layout across responsive widths`, async ({ page }) => {
		for (const width of [1440, 1180, 760, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await openPreview(
				page,
				{ locale: "en", direction: "ltr", theme: "light" },
				`/dashboards/${view === "home" ? "home" : "admin"}`,
			);
			if (view === "images") {
				if (width <= 760) {
					await expect(page.locator(".ts-sidebar-mobile-bar")).toContainText("TenSquads admin");
					await page.getByRole("button", { name: "Open navigation" }).click();
				}
				await page.getByRole("button", { name: /^Squad images/ }).click();
				await expect(page).toHaveURL(/view=images/);
				await expect(page.getByRole("dialog")).toHaveCount(0);
				await expect(page.locator(".template-detail-rows")).toContainText("6 hours ago");
			}
			await expect(page.locator(".sl-demo-intro h1")).toBeVisible();
			await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
			if (view === "stores") {
				await expect(page.getByRole("button", { name: "View as owner: Harbor Grill" }).first()).toBeVisible();
			} else if (view === "home") {
				await expect(page.locator(".ts-bar-chart__legend li")).toHaveText(["Previous week", "This week"]);
				await expect(page.locator(".ts-stat-tile__delta")).toHaveCount(4);
				const chartBounds = await page.locator(".ts-bar-chart").evaluate((chart) => {
					const scroll = chart.querySelector<HTMLElement>(".ts-bar-chart__scroll")!;
					const canvas = chart.querySelector<HTMLElement>(".ts-bar-chart__canvas")!.getBoundingClientRect();
					const lastCol = chart
						.querySelectorAll<HTMLElement>(".ts-bar-chart__column")[13]!
						.getBoundingClientRect();
					const ticks = Array.from(chart.querySelectorAll(".ts-bar-chart__tick"), (el) => el.textContent);
					return {
						scrollable: scroll.scrollWidth > scroll.clientWidth,
						canvas,
						scroll: scroll.getBoundingClientRect(),
						lastCol,
						tickCount: ticks.filter(Boolean).length,
					};
				});
				expect(chartBounds.tickCount).toBe(14);
				expect(chartBounds.lastCol.left).toBeGreaterThanOrEqual(chartBounds.canvas.left - 1);
				expect(chartBounds.lastCol.right).toBeLessThanOrEqual(chartBounds.canvas.right + 1);
				if (!chartBounds.scrollable) {
					expect(chartBounds.lastCol.left).toBeGreaterThanOrEqual(chartBounds.scroll.left - 1);
					expect(chartBounds.lastCol.right).toBeLessThanOrEqual(chartBounds.scroll.right + 1);
				}
				if (width === 390) {
					await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
					const [bar, lastActions] = await Promise.all([
						page.locator(".ts-ask-bar").boundingBox(),
						page.locator(".ts-approval-card__footer").last().boundingBox(),
					]);
					expect(bar).not.toBeNull();
					expect(lastActions).not.toBeNull();
					expect(lastActions!.y + lastActions!.height).toBeLessThanOrEqual(bar!.y);
					// The site footer ends the page, and its last link clears the bar too.
					const lastLink = await page.locator(".site-footer a").last().boundingBox();
					expect(lastLink!.y + lastLink!.height).toBeLessThanOrEqual(bar!.y);
				}
			}
			const dimensions = await page.evaluate(() => ({
				viewport: document.documentElement.clientWidth,
				content: document.documentElement.scrollWidth,
			}));
			expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
		}
	});
}

test("approval decisions survive language changes while pending content is translated", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/dashboards/home");
	await page.getByRole("button", { name: "Approve", exact: true }).first().click();
	await expect(page.locator(".ts-card__count")).toHaveText("3");
	await page.getByRole("button", { name: "العربية", exact: true }).click();
	await expect(page.locator(".ts-approval-card__content")).toHaveText([
		"إبلاغ العميل بتحديث استبدال المنتج",
		"تقديم خصم ١٥٪ على الطلب التالي",
		"استرداد قيمة الطلب ١٠٨٨ بعد تكرار الدفع",
	]);
	await expect(page.locator(".ts-card__count")).toHaveText("٣");
	await page.getByRole("button", { name: "رفض", exact: true }).first().click();
	await page.getByRole("button", { name: "English", exact: true }).click();
	await expect(page.locator(".ts-approval-card__content")).toHaveText([
		"Offer a 15% discount on the next order",
		"Refund order 1088 after duplicate payment",
	]);
	await expect(page.locator(".ts-card__count")).toHaveText("2");
	await page.locator(".sent-commands summary").click();
	await expect(page.locator(".sent-commands pre")).toContainText('"decision": "reject"');
});

test("Arabic dashboard metrics, counts and chart labels use Arabic-Indic digits", async ({ page }) => {
	const state = { locale: "ar", direction: "rtl", theme: "light" } as const;
	for (const [path, expectedMetric, additionalValues] of [
		["/dashboards/home", "١٬٢٨٤", ".ts-card__count"],
		["/dashboards/admin", "٤٧", ".ts-bars__labels, .ts-sidebar-count"],
		["/templates/dashboard", "١٨٦", ".ts-bars__labels"],
	] as const) {
		await openPreview(page, state, path);
		const surface = path.startsWith("/templates/") ? page.frameLocator(".stage-frame") : page;
		const values = surface.locator(".ts-stat-tile__value");
		await expect(values.getByText(expectedMetric, { exact: true }).first()).toBeVisible();
		const numbers = surface.locator(
			`.ts-stat-tile__value, .ts-bar-chart__gridline, .ts-bar-chart__tick, ${additionalValues}`,
		);
		for (const value of await numbers.allTextContents()) {
			expect(value, path).not.toMatch(/[0-9]/);
		}
		for (const width of [1280, 1440, 1600]) {
			await page.setViewportSize({ width, height: 900 });
			const overflows = await values.evaluateAll((elements) =>
				elements
					.filter((el) => el.scrollWidth > el.clientWidth)
					.map((el) => ({
						text: el.textContent?.trim() ?? "",
						scrollWidth: el.scrollWidth,
						clientWidth: el.clientWidth,
					})),
			);
			expect(overflows, `${path} at ${width}px`).toEqual([]);
		}
	}
});

for (const route of ["home", "admin"]) {
	test(`Dashboard implementation notes start collapsed on ${route}`, async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/dashboards/${route}`);
		const summary = page.getByText("How it works", { exact: true });
		const notes = page.getByText(/Full-width demo/).first();
		await expect(notes).toBeHidden();
		if (route === "home")
			await expect(page.getByText("An assistant cannot approve money without you.")).toBeVisible();
		await summary.press("Enter");
		await expect(notes).toBeVisible();
		await summary.press("Space");
		await expect(notes).toBeHidden();
	});
}
