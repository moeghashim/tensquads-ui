import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
	featuredTemplateName,
	formatTemplateNumber,
	gridTemplateNames,
	templates as templateCatalog,
	templateGroupCopy,
	templateGroupOrder,
	templateNames,
	templatesByGroup,
} from "../apps/preview/src/template-catalog";
import { capturePreviewScreenshots, expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const templates = [
	["app-shell", "AppShell.tsx", "Workspace overview", "نظرة عامة على مساحة العمل"],
	["dashboard", "Dashboard.tsx", "Store overview", "نظرة عامة على المتجر"],
	["list", "List.tsx", "Accounts", "الحسابات"],
	["list-detail", "ListDetail.tsx", "Orders", "الطلبات"],
	["settings", "Settings.tsx", "Rules", "القواعد"],
	["chat", "ChatPage.tsx", "Petra", "بترا"],
	["team-board", "TeamBoard.tsx", "Team board", "لوحة الفريق"],
] as const;

for (const [locale, direction] of [
	["en", "ltr"],
	["ar", "rtl"],
] as const) {
	for (const theme of ["light", "dark"] as const) {
		test(`templates index renders featured card, 3x2 grid and group tabs in ${locale} / ${theme}`, async ({
			page,
		}, testInfo) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await openPreview(page, { locale, direction, theme }, "/templates");
			const main = page.getByRole("main");
			await expect(main.getByRole("heading", { level: 1 })).toHaveText(locale === "ar" ? "القوالب" : "Templates");

			const featured = main.locator(".tpl-featured");
			await expect(featured).toBeVisible();
			await expect(featured.getByRole("heading", { level: 2 })).toHaveText(
				templateCatalog[featuredTemplateName][locale].title,
			);
			await expect(featured.locator(".tpl-featured__stage")).toBeVisible();

			const cards = main.locator(".tpl-grid .tpl-card");
			await expect(cards).toHaveCount(gridTemplateNames.length);

			const boxes = await cards.evaluateAll((elements) =>
				elements.map((element) => {
					const rect = element.getBoundingClientRect();
					return { width: Math.round(rect.width), height: Math.round(rect.height) };
				}),
			);
			const firstWidth = boxes[0]?.width ?? 0;
			const firstHeight = boxes[0]?.height ?? 0;
			expect(firstWidth).toBeGreaterThan(200);
			expect(firstHeight).toBeGreaterThan(200);
			for (const box of boxes) {
				expect(Math.abs(box.width - firstWidth)).toBeLessThanOrEqual(2);
				expect(Math.abs(box.height - firstHeight)).toBeLessThanOrEqual(2);
			}

			await capturePreviewScreenshots(page, testInfo, `templates-index-${locale}-${theme}`);
			await expectAccessible(page);
			await expectNoHorizontalScroll(page);
		});
	}
}

test("templates index group tabs filter cards, derive counts and sync with the URL", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates");
	const tablist = page.getByRole("tablist", { name: "Template groups" });
	const allTab = tablist.getByRole("tab", { name: /All/ });
	await expect(allTab).toHaveAttribute("aria-selected", "true");
	await expect(allTab).toContainText(formatTemplateNumber(templateNames.length, "en"));

	for (const groupId of templateGroupOrder) {
		const label = templateGroupCopy.en[groupId];
		const expectedCount = templatesByGroup(groupId).length;
		const tab = tablist.getByRole("tab", { name: new RegExp(`^${label}`) });
		await expect(tab).toContainText(formatTemplateNumber(expectedCount, "en"));
		await tab.click();
		await expect(tab).toHaveAttribute("aria-selected", "true");
		await expect(page).toHaveURL(new RegExp(`[?&]group=${groupId}\\b`));
		await expect(page.locator(".tpl-grid .tpl-card")).toHaveCount(expectedCount);
	}

	const lastGroup = templateGroupOrder[templateGroupOrder.length - 1]!;
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(tablist.getByRole("tab", { name: new RegExp(`^${templateGroupCopy.en[lastGroup]}`) })).toHaveAttribute(
		"aria-selected",
		"true",
	);
	await expect(page.locator(".tpl-grid .tpl-card")).toHaveCount(templatesByGroup(lastGroup).length);

	await allTab.click();
	await expect(allTab).toHaveAttribute("aria-selected", "true");
	expect(new URL(page.url()).searchParams.has("group")).toBe(false);
	await expect(page.locator(".tpl-featured")).toBeVisible();
	await expect(page.locator(".tpl-grid .tpl-card")).toHaveCount(gridTemplateNames.length);
});

for (const [name, file, english, arabic] of templates) {
	for (const [locale, direction, title] of [
		["en", "ltr", english],
		["ar", "rtl", arabic],
	] as const) {
		for (const theme of ["light", "dark"] as const) {
			test(`${name} renders in ${locale} / ${theme}`, async ({ page }, testInfo) => {
				await openPreview(page, { locale, direction, theme }, `/templates/${name}`);
				await expect(page.locator(".doc-head h1")).toHaveText(templateCatalog[name][locale].title);
				await expect(page.locator(".stage-frame").getByRole("heading", { name: title, level: 1 })).toBeVisible();
				await expect(page.getByRole("link", { name: /GitHub/ }).first()).toHaveAttribute(
					"href",
					`https://github.com/moeghashim/tensquads-ui/blob/main/templates/${name}/${file}`,
				);
				const waitForTimeline = async () => {
					if (name !== "team-board") return;
					await expect
						.poll(() =>
							page
								.locator('[data-slot="timeline-item"]')
								.evaluateAll(
									(items) =>
										items.length > 0 &&
										items.every(
											(item) =>
												Number(getComputedStyle(item).opacity) === 1 &&
												item.getAnimations().every((animation) => animation.playState === "finished"),
										),
								),
						)
						.toBe(true);
				};
				await waitForTimeline();
				await capturePreviewScreenshots(page, testInfo, `template-${name}-${locale}-${theme}`);
				await waitForTimeline();
				await expectAccessible(page);
				await expectNoHorizontalScroll(page);
				await expectAccessible(page);
			});
		}
	}

	test(`${name} copies both source files and has a Markdown twin`, async ({ page, context, request }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/templates/${name}`);
		const base = new URL(`../templates/${name}/`, import.meta.url);
		for (const [button, filename] of [
			["Copy source", file],
			["Copy styles", `${name}.css`],
		] as const) {
			await page.getByRole("button", { name: button, exact: true }).click();
			const expected = await readFile(new URL(filename, base), "utf8");
			await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
		}
		const twin = await request.get(`/templates/${name}.md`);
		expect(twin.ok()).toBe(true);
		expect(twin.headers()["content-type"]).toBe("text/markdown; charset=utf-8");
		const markdown = await twin.text();
		expect(markdown).toContain((await readFile(new URL(file, base), "utf8")).trim());
		expect(markdown).toContain((await readFile(new URL(`${name}.css`, base), "utf8")).trim());
		await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
			"href",
			`/templates/${name}.md`,
		);
	});
}

test("template page provides breadcrumb, stage tabs, copy actions and On this page links", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");

	const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
	await expect(breadcrumb.getByRole("link", { name: "Templates", exact: true })).toBeVisible();
	await expect(breadcrumb.getByRole("link", { name: "Conversation", exact: true })).toBeVisible();
	await expect(breadcrumb.getByText("Team board")).toBeVisible();

	const toc = page.getByRole("navigation", { name: "On this page" });
	await expect(toc.getByRole("link", { name: "Overview" })).toBeVisible();
	await expect(toc.getByRole("link", { name: "When to use" })).toBeVisible();
	await expect(toc.getByRole("link", { name: "Components used" })).toBeVisible();
	await expect(toc.getByRole("link", { name: "Code" })).toBeVisible();
	await expect(toc.getByRole("link", { name: "Layout" })).toBeVisible();
	await expect(toc.getByRole("link", { name: "Motion" })).toBeVisible();

	const stageBar = page.locator(".stage-bar");
	await stageBar.getByRole("radio", { name: "Code", exact: true }).click();
	await expect(page.locator(".stage-box .code-card")).toBeVisible();
	await expect(page.locator(".stage-box .code-file.is-active")).toHaveText("TeamBoard.tsx");

	await stageBar.getByRole("radio", { name: "Components used", exact: true }).click();
	await expect(page.locator(".stage-box .doc-table tbody tr")).toHaveCount(
		templateCatalog["team-board"].components.length,
	);

	await stageBar.getByRole("radio", { name: "Preview", exact: true }).click();
	await expect(page.locator(".stage-frame")).toBeVisible();
	await stageBar.getByRole("radio", { name: "390px" }).click();
	await expect(page.locator(".stage-frame--phone")).toBeVisible();

	await page.getByRole("button", { name: "Copy prompt", exact: true }).click();
	await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("TeamBoard.tsx");
});

test("templates are discoverable from the site navigation and the agent index", async ({ page, request }) => {
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "dark" }, "/components");
	await page.getByRole("navigation").getByRole("link", { name: "القوالب", exact: true }).click();
	const index = page.getByRole("main");
	await expect(index.getByRole("heading", { name: "القوالب" })).toBeVisible();
	await expect(index.locator(".tpl-featured")).toBeVisible();
	await expect(index.locator(".tpl-grid .tpl-card")).toHaveCount(gridTemplateNames.length);
	await index.getByRole("link", { name: /لوحة المؤشرات/ }).click();
	await expect(page.locator(".doc-head h1")).toHaveText("لوحة المؤشرات");
	await expect(
		page.locator(".stage-frame").getByRole("heading", { name: "نظرة عامة على المتجر", level: 1 }),
	).toBeVisible();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	const llms = await (await request.get("/llms.txt")).text();
	expect(llms).toContain("## Templates");
	for (const [name] of templates) expect(llms).toContain(`/templates/${name}.md`);
	const markdown = await (await request.get("/templates.md?locale=ar")).text();
	expect(markdown).toContain("# القوالب");
	expect(markdown).toContain("/templates/dashboard.md?locale=ar");
	const unknown = await request.get("/templates/missing");
	expect(unknown.status()).toBe(404);
});

test("list search and status filters can be cleared from the empty state", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list");
	const table = page.getByRole("table", { name: "Companies" });
	await expect(table.getByText("Coast Supply")).toBeVisible();
	await page.getByRole("button", { name: "Active only" }).click();
	await expect(table.getByText("Coast Supply")).toHaveCount(0);
	const search = page.getByRole("searchbox", { name: "Search companies" });
	await search.fill("no match");
	await expect(page.locator(".stage-frame").getByText("No matching companies")).toBeVisible();
	await page.getByRole("button", { name: "Clear filters" }).click();
	await expect(search).toHaveValue("");
	await expect(table.getByText("Coast Supply")).toBeVisible();
});

test("orders clear combined filters with one pointer click", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list-detail");
	const search = page.getByRole("searchbox", { name: "Search orders" });
	await search.fill("#1044");
	await page.getByRole("button", { name: "Status: All" }).click();
	await page.getByRole("menuitemradio", { name: "Processing", exact: true }).click();
	await expect(page.getByText("No orders match", { exact: true })).toBeVisible();
	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
	await page.getByRole("button", { name: "Clear filters", exact: true }).click();
	await expect(search).toHaveValue("");
	await expect(page.getByRole("button", { name: "Status: All" })).toBeVisible();
	const orders = page.getByRole("table", { name: "Orders" });
	await expect(orders.getByRole("row").filter({ hasText: "#1044" })).toBeVisible();
	await expect(page.getByText("Showing 6 of 128", { exact: true })).toBeVisible();
	await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
	await expect(page.locator(".template-order__panel")).toHaveCount(0);
});

test("settings save the chosen approval mode and switch state", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/settings");
	const preview = page.locator(".stage-frame");
	const form = preview.getByRole("form", { name: "New rule" });
	await form.getByRole("textbox", { name: "Rule name" }).fill("Check incoming orders");
	await form.getByText("Within limit").click();
	await form.getByRole("switch", { name: "Enable this rule" }).click();
	await form.getByRole("button", { name: "Save rule" }).click();
	const newRule = preview.getByRole("listitem").filter({ hasText: "Check incoming orders" });
	await expect(newRule).toContainText("Within limit");
	await expect(newRule.getByRole("switch")).not.toBeChecked();
	await expect(preview.getByText("Rule saved")).toBeVisible();
});

test("chat submits an inline form and locks it until replay", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/chat");
	const preview = page.locator(".stage-frame");
	const instructions = preview.getByRole("textbox", { name: "Instructions for Kyoto" });
	await instructions.fill("Ask for the order number");
	await preview.getByRole("button", { name: "Send instructions" }).click();
	await expect(preview.getByText("Your instructions were sent to Kyoto in this demo.")).toBeVisible();
	await expect(instructions).toBeDisabled();
	await expect(instructions).toHaveValue("Ask for the order number");
	await preview.getByRole("button", { name: "Replay" }).click();
	await expect(instructions).toBeEnabled();
	await expect(instructions).toHaveValue("");
});

test("the app shell supplies its text styles without the preview baseline", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "dark" }, "/templates/app-shell");
	await page.addStyleTag({ content: ":root { font-family: serif; color: black; }" });

	const body = page.locator(".stage-frame").getByText("Your squad handles orders, customer support and stock.");
	await expect(body).toHaveCSS("font-family", /Inter.*IBM Plex Sans Arabic/);
	await expect(body).toHaveCSS("color", "rgb(220, 220, 220)");

	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole("button", { name: "Open workspace navigation" }).click();
	const sheet = page.getByRole("dialog").getByRole("navigation", { name: "Workspace navigation" });
	await expect(sheet.getByText("Accounts")).toHaveCSS("font-family", /Inter.*IBM Plex Sans Arabic/);
});

test("orders select with the keyboard, move between rows and restore focus", async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list-detail");
	const orders = page.getByRole("table", { name: "Orders" });
	const row = (id: string) => orders.getByRole("row").filter({ hasText: id });
	const panel = page.locator(".template-order__panel");
	await expect(row("#1044")).toHaveAttribute("aria-selected", "true");
	await expect(panel).toHaveCSS("position", "sticky");
	await expect(panel).toContainText("SAR 779.70");
	await expect(panel.getByRole("button", { name: "Refund" })).toHaveAttribute(
		"data-agent-confirm",
		/^Refund SAR\s779\.70 for order #1044\.$/,
	);
	await row("#1044").press("Enter");
	await row("#1044").press("ArrowUp");
	await expect(row("#1045")).toBeFocused();
	await expect(row("#1045")).toHaveAttribute("aria-selected", "true");
	await expect(panel.getByRole("heading", { name: "#1045" })).toBeVisible();
	await panel.getByRole("button", { name: "Close order details" }).press("Escape");
	await expect(panel).toHaveCount(0);
	await expect(row("#1045")).toBeFocused();
	await row("#1045").press("Space");
	await expect(panel.getByRole("heading", { name: "#1045" })).toBeVisible();
	await page.getByRole("button", { name: "Next page" }).click();
	await expect(orders).toContainText("#1041");
	await expect(page.getByText("Showing 12 of 128")).toBeVisible();
	await page.getByRole("button", { name: "Previous page" }).click();
	await expect(row("#1044")).toBeVisible();
	await page.getByRole("button", { name: "Status: All" }).click();
	await page.getByRole("menuitemradio", { name: "Processing" }).click();
	await expect(orders).toContainText("#1046");
	await expect(row("#1044")).toHaveCount(0);
});

for (const [locale, direction, orderNumber, title] of [
	["en", "ltr", "#1044", "Orders"],
	["ar", "rtl", "#١٠٤٤", "الطلبات"],
] as const) {
	for (const theme of ["light", "dark"] as const) {
		test(`orders open a bottom sheet in ${locale} / ${theme}`, async ({ page }, testInfo) => {
			await page.setViewportSize({ width: 390, height: 900 });
			await openPreview(page, { locale, direction, theme }, "/templates/list-detail");
			const row = page.getByRole("table", { name: title }).getByRole("row").filter({ hasText: orderNumber });
			const sheet = page.getByRole("dialog", { name: orderNumber });
			await expect(sheet).toHaveCount(0);
			await row.press("Enter");
			await expect(sheet).toBeVisible();
			await expect(sheet.getByRole("heading", { level: 2 }).locator("bdi")).toHaveAttribute("dir", "ltr");
			await expect(sheet).toHaveCSS("inset-block-end", "0px");
			await capturePreviewScreenshots(page, testInfo, `template-list-detail-sheet-${locale}-${theme}`, [390]);
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
			await page.keyboard.press("Escape");
			await expect(sheet).toHaveCount(0);
			await expect(row).toBeFocused();
		});
	}
}

test("team board supports keyboard @mentions, run actions with toast, and RunWaterfall steps", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");

	// Presence dots on every avatar in AvatarStack
	const stackAvatars = page.locator(".template-board__presence [data-slot='avatar']");
	await expect(stackAvatars).toHaveCount(4);
	await expect(page.locator(".template-board__presence [data-slot='avatar'] [data-presence]")).toHaveCount(4);

	// Attribution pill in thread
	await expect(page.locator("[data-slot='message-attribution']").first()).toHaveText("via Moe");

	// Keyboard @mention composer
	const composer = page.getByRole("textbox", { name: "Message the team or @mention a squadmate" });
	await composer.click();
	await composer.fill("Check courier cutoff with @Pi");
	const menu = page.getByRole("menu", { name: "Mention" });
	await expect(menu).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(menu).toHaveCount(0);
	await page.getByRole("button", { name: "Mention a member" }).click();
	await expect(menu).toBeVisible();
	await menu.getByRole("menuitem", { name: "Pisa", exact: true }).press("Enter");
	await expect(menu).toHaveCount(0);
	await expect(composer).toHaveValue("Check courier cutoff with @Pisa ");
	await page.getByRole("button", { name: "Send message" }).click();
	await expect(page.getByText("Check courier cutoff with")).toBeVisible();

	// AgentRun action shows Toast
	await page.getByRole("button", { name: "Ship" }).click();
	await expect(page.getByText("Dispatch confirmation shipped", { exact: true })).toBeVisible();

	// Live work pane RunWaterfall keyboard step selection and Escape dismissal
	const waterfall = page.getByRole("treegrid", { name: "Research the Riyadh home-goods market" });
	await expect(waterfall).toBeVisible();
	const firstStep = waterfall.getByRole("row").nth(1);
	await firstStep.focus();
	await firstStep.press("Enter");
	await expect(page.getByRole("dialog", { name: "Step details" })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(page.getByRole("dialog", { name: "Step details" })).toHaveCount(0);
});

for (const [locale, direction, workTab, timelineLabel] of [
	["en", "ltr", /Live work/, /Timeline: Reconcile Mada settlement batch/],
	["ar", "rtl", /العمل الجاري/, /الخط الزمني: مطابقة دفعة تسوية مدى/],
] as const) {
	test(`team board opens run timeline bottom sheet on phones in ${locale}`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale, direction, theme: "light" }, "/templates/team-board");
		await page.getByRole("radio", { name: workTab }).click();
		const trigger = page.getByRole("button", { name: timelineLabel });
		await expect(trigger).toBeVisible();
		await trigger.click();
		const sheet = page.getByRole("dialog");
		await expect(sheet).toBeVisible();
		await expect(sheet).toHaveCSS("inset-block-end", "0px");
		await capturePreviewScreenshots(page, testInfo, `template-team-board-sheet-${locale}-light`, [390]);
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await page.keyboard.press("Escape");
		await expect(sheet).toHaveCount(0);
		await expect(trigger).toBeFocused();
	});
}

for (const [locale, direction, composerLabel, triggerLabel, memberName] of [
	["en", "ltr", "Message the team or @mention a squadmate", "Mention a member", "Pisa"],
	["ar", "rtl", "اكتب للفريق أو أشر إلى أحد أعضاء الفريق بـ @", "الإشارة إلى عضو", "بيزا"],
] as const) {
	for (const entry of ["typed", "button"] as const) {
		test(`team board continues typing after a ${locale} ${entry} mention`, async ({ page }) => {
			await openPreview(page, { locale, direction, theme: "light" }, "/templates/team-board");
			const composer = page.getByRole("textbox", { name: composerLabel });
			if (entry === "typed") {
				await composer.fill("Ask @");
			} else {
				await composer.fill("Ask ");
				await page.getByRole("button", { name: triggerLabel }).click();
			}
			await page.getByRole("menuitem", { name: memberName, exact: true }).press("Enter");
			await expect(composer).toBeFocused();
			await expect(composer).toHaveValue(`Ask @${memberName} `);
			await page.keyboard.type("please");
			await expect(composer).toHaveValue(`Ask @${memberName} please`);
		});
	}
}
