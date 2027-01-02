import { readdir, readFile } from "node:fs/promises";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { filterRoutes, isRoutePrefixSelected, isRouteSelected } from "./helpers/e2e-filters";
import { expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

const templates = [
	["owner-home", "OwnerHome.tsx", "Dune Loaf Bakery", "مخبز رغيف الكثبان"],
	["app-shell", "AppShell.tsx", "Workspace overview", "نظرة عامة على مساحة العمل"],
	["dashboard", "Dashboard.tsx", "Store overview", "نظرة عامة على المتجر"],
	["list", "List.tsx", "Accounts", "الحسابات"],
	["list-detail", "ListDetail.tsx", "Orders", "الطلبات"],
	["products", "Products.tsx", "Products", "المنتجات"],
	["settings", "Settings.tsx", "Rules", "القواعد"],
	["chat", "ChatPage.tsx", "Petra", "بترا"],
	["competitor-report", "CompetitorReportPage.tsx", "Petra", "بترا"],
	["live-chat", "LiveChat.tsx", "Petra", "بترا"],
	["team-board", "TeamBoard.tsx", "Team board", "لوحة الفريق"],
	["super-admin", "SuperAdmin.tsx", "Stores", "المتاجر"],
	["onboarding", "OnboardingDemo.tsx", "Getting to know your idea", "التعرّف على فكرة مشروعك"],
] as const;

const templateDocs = {
	"competitor-report": {
		en: "Competitor report",
		ar: "تقرير المنافسين",
		components: ["Chat", "ChatReply", "Squadmate", "ReportCard", "CompetitorReport"],
	},
	"super-admin": {
		en: "Super admin",
		ar: "الإشراف العام",
		components: [
			"Sidebar",
			"PageHeader",
			"StatTile",
			"Card",
			"Bars",
			"AlertBanner",
			"BarChart",
			"DataTable",
			"SegmentedControl",
			"Input",
			"Badge",
			"Button",
			"AccessBar",
			"Dialog",
			"ApprovalCard",
		],
	},
	"owner-home": {
		en: "Owner home",
		ar: "الصفحة الرئيسية للمالك",
		components: [
			"PageHeader",
			"Squadmate",
			"Badge",
			"Button",
			"ThemeToggle",
			"StatTile",
			"Card",
			"ApprovalCard",
			"BarChart",
			"TaskQueue",
			"AskBar",
		],
	},
	"app-shell": {
		en: "App shell",
		ar: "هيكل التطبيق",
		components: ["Sidebar", "PageHeader", "Card", "AskBar"],
	},
	dashboard: {
		en: "Dashboard",
		ar: "لوحة المؤشرات",
		components: ["PageHeader", "Badge", "StatTile", "Card", "BarChart", "Bars", "DataTable", "EmptyState"],
	},
	list: {
		en: "List and table",
		ar: "القائمة والجدول",
		components: ["Sidebar", "PageHeader", "Card", "Input", "Button", "DataTable", "EmptyState"],
	},
	"list-detail": {
		en: "List and detail",
		ar: "القائمة والتفاصيل",
		components: [
			"Sidebar",
			"PageHeader",
			"Card",
			"Input",
			"Menu",
			"DateRangePicker",
			"DataTable",
			"Dialog",
			"Button",
			"Squadmate",
			"EmptyState",
		],
	},
	products: {
		en: "Products",
		ar: "المنتجات",
		components: [
			"Sidebar",
			"PageHeader",
			"Card",
			"Input",
			"RecordTable",
			"Squadmate",
			"Button",
			"Badge",
			"EmptyState",
		],
	},
	settings: {
		en: "Settings",
		ar: "الإعدادات",
		components: [
			"PageHeader",
			"Card",
			"Switch",
			"Form",
			"Field",
			"Input",
			"SegmentedControl",
			"Button",
			"Badge",
			"EmptyState",
		],
	},
	chat: {
		en: "Chat",
		ar: "المحادثة",
		components: ["Chat", "ChatReply", "Squadmate", "Card", "Button"],
	},
	"live-chat": {
		en: "Live chat",
		ar: "محادثة حية",
		components: [
			"Chat",
			"ChatReply",
			"Suggestions",
			"ThemeToggle",
			"Button",
			"StatTile",
			"BarChart",
			"DataTable",
			"ApprovalCard",
			"Form",
		],
	},
	"team-board": {
		en: "Team board",
		ar: "لوحة الفريق",
		components: [
			"Sidebar",
			"PageHeader",
			"Avatar",
			"AvatarStack",
			"Chat",
			"AgentRun",
			"RunWaterfall",
			"Timeline",
			"SegmentedControl",
			"Dialog",
			"Card",
			"Badge",
			"Button",
			"Menu",
			"Toast",
		],
	},
	onboarding: {
		en: "Onboarding demo",
		ar: "عرض التأسيس التفاعلي",
		components: [
			"AreaMap",
			"HoursGrid",
			"WebsiteBuildFrame",
			"BuildStatus",
			"SearchActivity",
			"SiteBuildMap",
			"ActivityFeed",
			"Bars",
			"ScatterPlot",
			"InsightCard",
			"StatTile",
			"DataTable",
			"Squadmate",
			"Popover",
			"Drawer",
			"SegmentedControl",
			"Switch",
			"Card",
			"Badge",
			"Button",
			"Input",
			"Skeleton",
			"EmptyState",
		],
	},
} as const;

test("owner home controls work", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/owner-home"), "Route /templates/owner-home not in E2E_ROUTES");
	await page.goto("/templates/owner-home?locale=en&theme=light");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");

	await preview.getByRole("button", { name: "Pause: Pack the morning orders" }).click();
	await preview.getByRole("button", { name: "Resume: Pack the morning orders" }).click();
	await expect(preview.getByRole("button", { name: "Pause: Pack the morning orders" })).toBeVisible();

	await preview.getByRole("button", { name: "Approve" }).click();
	await expect(preview.getByText("Petra: approved. Giza sends the flour order.")).toBeVisible();
	await expect(preview.getByText("Send the flour order", { exact: true })).toBeVisible();

	await preview.getByRole("textbox", { name: "Ask Petra" }).fill("Plan a cake");
	await preview.getByRole("textbox", { name: "Ask Petra" }).press("Enter");
	await expect(preview.getByRole("status").filter({ hasText: "Added to Petra's queue: Plan a cake" })).toHaveCount(1);
	await expect(preview.getByText("Plan a cake", { exact: true })).toBeInViewport();

	await preview.getByRole("button", { name: "Switch to dark theme" }).click();
	await expect(preview.locator("html")).toHaveAttribute("data-theme", "dark");

	await preview.getByRole("button", { name: "العربية" }).click();
	await expect(preview.locator("html")).toHaveAttribute("dir", "rtl");
	await expect(preview.getByText("إرسال طلب الدقيق", { exact: true })).toBeVisible();
	// The request keeps the owner's words. The line about Petra changes.
	await expect(preview.getByText("Plan a cake", { exact: true })).toBeVisible();
	await expect(preview.getByText("بترا، قائدة الفريق")).toBeVisible();
	await expect(preview.getByRole("status").filter({ hasText: "Added to Petra's queue: Plan a cake" })).toHaveCount(1);
	await expectAccessible(page);
});

test("owner home respects an explicit preview direction across language changes", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/owner-home"), "Route /templates/owner-home not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "rtl", theme: "light" }, "/templates/owner-home");
	const preview = page.frameLocator(".stage-frame");
	const root = preview.locator("html");
	await expect(root).toHaveAttribute("data-hydrated", "true");
	await expect(root).toHaveAttribute("dir", "rtl");
	await preview.getByRole("button", { name: "العربية" }).click();
	await expect(root).toHaveAttribute("lang", "ar");
	await preview.getByRole("button", { name: "English" }).click();
	await expect(root).toHaveAttribute("lang", "en");
	await expect(root).toHaveAttribute("dir", "rtl");
});

test("owner home declines the decision", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/owner-home"), "Route /templates/owner-home not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/owner-home");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	await preview.getByRole("button", { name: "Decline" }).click();
	await expect(preview.getByText("Petra: declined. Nothing is ordered.")).toBeVisible();
	await expect(preview.getByRole("button", { name: "Approve" })).toBeDisabled();
});

test("dashboard revenue tile shows its footnote whole at each width", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/dashboard"), "Route /templates/dashboard not in E2E_ROUTES");
	for (const [locale, comparison] of [
		["en", "vs last week"],
		["ar", "مقارنة بالأسبوع الماضي"],
	] as const) {
		for (const width of [1440, 768, 390]) {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(`/templates/dashboard?locale=${locale}&theme=light&frame=true`);
			const foot = page.locator(".ts-stat-tile").first().locator(".ts-stat-tile__foot");
			await expect(foot).toHaveText(comparison);
			await page.evaluate(() => document.fonts.ready);
			await expect.poll(() => foot.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
		}
	}
});

test("dashboard copy instructions support keyboard scrolling", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/dashboard"), "Route /templates/dashboard not in E2E_ROUTES");
	await page.setViewportSize({ width: 320, height: 844 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/dashboard");
	const instructions = page.locator("#copy-it");
	const code = instructions.locator("pre").first();
	// Establish overflow independently of platform font metrics and page gutters.
	await code.evaluate((element) => {
		element.style.maxInlineSize = "20ch";
	});
	await code.scrollIntoViewIfNeeded();
	expect(await code.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
	await expectAccessible(page);
	const previous = instructions.getByRole("link", { name: "consumer stylesheet setup" });
	await previous.focus();
	await page.keyboard.press("Tab");
	await expect(code).toBeFocused();
	await page.keyboard.press("ArrowRight");
	await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

test("templates index renders featured card and three-column grid", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates");
	const main = page.getByRole("main");
	await expect(main.getByRole("heading", { level: 1 })).toHaveText("Templates");

	const featured = main.locator(".tpl-featured");
	await expect(featured).toBeVisible();
	await expect(featured.getByRole("heading", { level: 2 })).toHaveText("Team board");
	await expect(featured.locator(".tpl-featured__stage")).toBeVisible();
	await expect(featured).toHaveAttribute("href", /^\/templates\/team-board(?:\?|$)/);

	const cards = main.locator(".tpl-grid .tpl-card");
	await expect(cards).toHaveCount(12);
	await expect
		.poll(() =>
			cards.evaluateAll((items) => items.map((item) => new URL((item as HTMLAnchorElement).href).pathname).sort()),
		)
		.toEqual([
			"/templates/app-shell",
			"/templates/chat",
			"/templates/competitor-report",
			"/templates/dashboard",
			"/templates/list",
			"/templates/list-detail",
			"/templates/live-chat",
			"/templates/onboarding",
			"/templates/owner-home",
			"/templates/products",
			"/templates/settings",
			"/templates/super-admin",
		]);

	const boxes = await cards.evaluateAll((elements) =>
		elements.map((element) => {
			const rect = element.getBoundingClientRect();
			return {
				width: Math.round(rect.width),
				height: Math.round(rect.height),
				x: Math.round(rect.x),
				y: Math.round(rect.y),
			};
		}),
	);
	expect(new Set(boxes.map((box) => box.x)).size).toBe(3);
	expect(new Set(boxes.map((box) => box.y)).size).toBe(4);
	const firstWidth = boxes[0]?.width ?? 0;
	const firstHeight = boxes[0]?.height ?? 0;
	expect(firstWidth).toBeGreaterThan(200);
	expect(firstHeight).toBeGreaterThan(200);
	for (const box of boxes) {
		expect(Math.abs(box.width - firstWidth)).toBeLessThanOrEqual(2);
		expect(Math.abs(box.height - firstHeight)).toBeLessThanOrEqual(2);
	}
});

test("templates index sidebar groups filter cards, derive counts and sync with the URL", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates");
	await expect(page.getByRole("main").getByRole("tablist")).toHaveCount(0);

	const sidebar = page.locator(".sl-sidebar");
	const allLink = sidebar.getByRole("link", { name: /^All templates/ });
	await expect(allLink).toHaveAttribute("aria-current", "page");
	await expect(allLink).toContainText("13");

	for (const [groupId, label, members] of [
		["workspace", "Workspace", ["app-shell", "owner-home", "settings", "super-admin"]],
		["data", "Data", ["competitor-report", "dashboard", "list", "list-detail", "products"]],
		["conversation", "Conversation", ["team-board", "chat", "live-chat", "onboarding"]],
	] as const) {
		const groupLink = sidebar.getByRole("link", { name: new RegExp(`^${label}`) });
		await expect(groupLink).toContainText(String(members.length));
		await groupLink.click();
		await expect(groupLink).toHaveAttribute("aria-current", "page");
		await expect(allLink).not.toHaveAttribute("aria-current", "page");
		await expect(page).toHaveURL(new RegExp(`[?&]group=${groupId}\\b`));
		const cards = page.locator(".tpl-grid .tpl-card");
		await expect(cards).toHaveCount(members.length);
		await expect
			.poll(() =>
				cards.evaluateAll((items) =>
					items.map((item) => new URL((item as HTMLAnchorElement).href).pathname).sort(),
				),
			)
			.toEqual(members.map((name) => `/templates/${name}`).sort());
	}

	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(sidebar.getByRole("link", { name: /^Conversation/ })).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".tpl-grid .tpl-card")).toHaveCount(4);

	await allLink.click();
	await expect(allLink).toHaveAttribute("aria-current", "page");
	expect(new URL(page.url()).searchParams.has("group")).toBe(false);
	await expect(page.locator(".tpl-featured")).toBeVisible();
	await expect(page.locator(".tpl-grid .tpl-card")).toHaveCount(12);
});

for (const [name, file, english] of templates) {
	test(`${name} renders preview, components used, and source link`, async ({ page }) => {
		const route = `/templates/${name}`;
		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		await expect(page.locator(".doc-head h1")).toHaveText(templateDocs[name].en);
		const stage = page.locator(".stage-bar");
		const parts = name === "team-board" || name === "onboarding" ? "Parts" : "Components used";
		await stage.getByRole("radio", { name: parts, exact: true }).click();
		await expect(page.locator(".stage-box .doc-comp-link")).toHaveText([...templateDocs[name].components]);
		await stage.getByRole("radio", { name: "Preview", exact: true }).click();
		await expect(page.frameLocator(".stage-frame").getByRole("heading", { name: english, level: 1 })).toBeVisible();
		if (name === "team-board" || name === "onboarding")
			await stage.getByRole("button", { name: "More", exact: true }).click();
		await expect(page.getByRole("link", { name: /GitHub/ }).first()).toHaveAttribute(
			"href",
			`https://github.com/moeghashim/tensquads-ui/tree/main/templates/${name}`,
		);
		if (name === "team-board" || name === "onboarding") await page.keyboard.press("Escape");
		const directory = fileURLToPath(new URL(`../templates/${name}/`, import.meta.url));
		const expectedCodeFiles = (await readdir(directory, { recursive: true, withFileTypes: true }))
			.filter((entry) => entry.isFile() && entry.name !== "README.md" && !/\.test\.tsx?$/.test(entry.name))
			.map((entry) => relative(directory, `${entry.parentPath}/${entry.name}`))
			.sort();
		await stage.getByRole("radio", { name: "Code", exact: true }).click();
		if (name === "onboarding")
			await expect(page.getByRole("button", { name: "InterviewStage.tsx", pressed: true })).toHaveCount(2);
		await expect
			.poll(async () => (await page.locator(".stage-box .code-file").allTextContents()).sort())
			.toEqual(expectedCodeFiles);
		for (const asset of expectedCodeFiles.filter((file) => file.endsWith(".webp"))) {
			await page.locator(".stage-box").getByRole("button", { name: asset, exact: true }).click();
			await expect(
				page.locator(".stage-box").getByRole("link", { name: `Image: ${asset}`, exact: true }),
			).toHaveAttribute("href", `https://github.com/moeghashim/tensquads-ui/blob/main/templates/${name}/${asset}`);
		}
	});

	test(`${name} copies both source files and has a Markdown twin`, async ({ page, context, request }) => {
		const route = `/templates/${name}`;
		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		if (name === "team-board" || name === "onboarding")
			await page.getByRole("button", { name: "More", exact: true }).click();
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
		await page.getByRole("button", { name: "Copy page", exact: true }).click();
		await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(markdown);
		expect(markdown).toContain((await readFile(new URL(file, base), "utf8")).trim());
		expect(markdown).toContain((await readFile(new URL(`${name}.css`, base), "utf8")).trim());
		await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
			"href",
			`/templates/${name}.md`,
		);

		const internalTargets = new Set<string>();
		let fence = "";
		for (const line of markdown.split(/\r?\n/)) {
			const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
			if (marker) {
				if (!fence) fence = marker;
				else if (marker[0] === fence[0] && marker.length >= fence.length) fence = "";
				continue;
			}
			if (fence) continue;
			for (const [, href] of line.matchAll(/\]\(([^)]+)\)/g)) {
				expect(href, `${name}.md has a repository-relative link`).toMatch(/^(?:\/|#|[a-zA-Z][a-zA-Z0-9+.-]*:)/);
				const target = new URL(href, page.url());
				if (target.origin === new URL(page.url()).origin) internalTargets.add(target.href);
			}
		}
		for (const target of internalTargets) {
			const response = await request.get(target);
			expect(response.status(), target).toBe(200);
			const url = new URL(target);
			if (url.hash) {
				url.pathname = url.pathname.replace(/\.md$/, "");
				await page.goto(url.href);
				const id = decodeURIComponent(url.hash.slice(1));
				await expect(page.locator(`[id=${JSON.stringify(id)}]`).first(), target).toBeAttached();
			}
		}
		await page.goto(route);

		const htmlHeadings = await page.locator("main :is(h1,h2,h3):not(.tpl-stage-info h2)").evaluateAll((nodes) =>
			nodes.map((node) => ({
				level: Number(node.tagName.slice(1)),
				text: (node.textContent ?? "").trim(),
			})),
		);
		const twinHeadings: Array<{ level: number; text: string }> = [];
		let inFence = false;
		for (const line of markdown.split(/\r?\n/)) {
			if (/^```/.test(line.trim())) {
				inFence = !inFence;
				continue;
			}
			if (inFence) continue;
			const match = /^(#{1,6})\s+(.+)$/.exec(line.trim());
			if (match?.[1] && match[2]) {
				twinHeadings.push({ level: match[1].length, text: match[2].trim() });
			}
		}
		for (const heading of htmlHeadings) {
			expect(twinHeadings, `${name}.md missing heading h${heading.level} "${heading.text}"`).toContainEqual(heading);
		}
		const htmlH2 = htmlHeadings.filter(({ level }) => level === 2).map(({ text }) => text);
		expect(new Set(htmlH2).size, `/templates/${name} has duplicate h2 headings: ${htmlH2.join(", ")}`).toBe(
			htmlH2.length,
		);
		const twinH2 = twinHeadings.filter(({ level }) => level === 2).map(({ text }) => text);
		expect(new Set(twinH2).size, `/templates/${name}.md has duplicate h2 headings: ${twinH2.join(", ")}`).toBe(
			twinH2.length,
		);
	});
}

test("template page provides breadcrumb, stage tabs, copy actions and On this page links", async ({
	page,
	context,
}) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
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

	await stageBar.getByRole("radio", { name: "Parts", exact: true }).click();
	await expect(page.locator(".stage-box .doc-comp-link")).toHaveText([...templateDocs["team-board"].components]);

	await stageBar.getByRole("radio", { name: "Preview", exact: true }).click();
	await expect(page.locator(".stage-frame")).toBeVisible();
	await stageBar.getByRole("button", { name: "View", exact: true }).click();
	await stageBar.getByRole("radio", { name: "390px" }).click();
	await page.keyboard.press("Escape");
	await expect(page.locator(".stage-frame--phone")).toBeVisible();

	await page.getByRole("button", { name: "Copy prompt", exact: true }).click();
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toContain("npx tensquads-ui add team-board");

	await page.setViewportSize({ width: 1024, height: 900 });
	await expect(page.getByRole("button", { name: "Copy prompt", exact: true })).toHaveCount(1);
	await expect(page.locator(".doc-head").getByRole("button", { name: "Copy prompt", exact: true })).toBeVisible();
	await page.setViewportSize({ width: 1440, height: 900 });

	const add = page.locator("#code .agent-handoff");
	await add.getByRole("button", { name: "Copy command" }).click();
	await expect(add.getByRole("status")).toHaveText("Copied");
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx tensquads-ui add team-board");
});

test("phone selector isolates template behavior", async ({ page }) => {
	const phoneTemplates = filterRoutes(
		["team-board", "list-detail", "app-shell"] as const,
		(name) => `/templates/${name}`,
	);
	test.skip(phoneTemplates.length === 0, "No phone-selector template routes in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	for (const name of phoneTemplates) {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/templates/${name}`);
		if (name === "team-board") await page.getByRole("button", { name: "View", exact: true }).click();
		await page.locator(".stage-bar").getByRole("radio", { name: "390px", exact: true }).click();
		if (name === "team-board") await page.keyboard.press("Escape");
		const preview = page.frameLocator(".stage-frame");
		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
		await expect(preview.locator("html")).toHaveAttribute("lang", "en");
		await expect(preview.locator("html")).toHaveAttribute("dir", "ltr");
		await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
		expect(await preview.locator("html").evaluate(() => window.innerWidth)).toBe(390);
		if (name === "team-board") {
			await preview.getByRole("radio", { name: /Live work/ }).click();
			await expect(preview.getByRole("treegrid")).toBeVisible();
		} else if (name === "list-detail") {
			const order = preview.getByRole("table", { name: "Orders" }).getByRole("row").filter({ hasText: "#1044" });
			await expect(order).toHaveAttribute("aria-selected", "false");
			await order.press("Enter");
			await expect(preview.getByRole("dialog", { name: "#1044" })).toBeVisible();
		} else {
			await preview.locator(".template-shell__sidebar button").first().click();
			await expect(preview.getByRole("dialog")).toBeVisible();
		}
		expect(page.viewportSize()?.width).toBe(1440);
	}
});

test("template skip link retains focus across tabs", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/app-shell");
	for (const label of ["Preview", "Code", "Components used"]) {
		await page.locator(".stage-tabs").getByRole("radio", { name: label, exact: true }).click();
		await page.locator(".site-skip").focus();
		await page.keyboard.press("Enter");
		await expect(page.getByRole("main")).toHaveCount(1);
		await expect(page.locator("#main")).toBeFocused();
	}
});

for (const name of ["app-shell", "dashboard", "list", "settings", "products"] as const) {
	test(`${name} ask bar opens the chat with the question`, async ({ page }) => {
		const route = `/templates/${name}`;
		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
		if (name === "app-shell") {
			await page.emulateMedia({ colorScheme: "dark" });
			await page.goto(`${route}?locale=en`);
		} else {
			await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		}
		await expect(page.locator(".sl-scale-outer")).toHaveAttribute("data-stage-ready", "true");
		const preview = page.frameLocator(".stage-frame");
		if (name === "app-shell") await expect(preview.locator("html")).toHaveAttribute("data-theme", "dark");
		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
		const field = preview.getByRole("textbox", { name: "Ask Petra" });
		await field.fill("Who is open late?");
		await field.press("Enter");
		await expect(page).toHaveURL(/\/templates\/chat\?/);
		expect(decodeURIComponent(page.url())).not.toContain("Who");
		await expect(page.locator(".doc-head h1")).toHaveText("Chat");
		const chat = page.frameLocator(".stage-frame");
		if (name === "app-shell") {
			expect(new URL(page.url()).searchParams.has("theme")).toBe(false);
			await expect(chat.locator("html")).toHaveAttribute("data-theme", "dark");
		}
		const conversation = chat.getByRole("log");
		const question = conversation.getByText("Who is open late?", { exact: true });
		await expect(question).toBeVisible();
		await expect(question).toHaveCount(1);
		await expect(conversation.getByText("This is a sample conversation.", { exact: false })).toBeVisible();
		expect(await page.evaluate(() => sessionStorage.getItem("tensquads-question"))).toBeNull();
		await expect(chat.locator(".site-header")).toHaveCount(0);
		await expect(chat.locator("iframe")).toHaveCount(0);
		await expect(chat.locator(".ts-ask-bar")).toHaveCount(0);
		await expectAccessible(page);

		// A second visit does not send it again.
		await page.reload();
		await expect(chat.owner()).toHaveAttribute("data-settled", "true");
		await expect(chat.locator("html")).toHaveAttribute("data-hydrated", "true");
		await expect(conversation.getByText("Any refunds waiting?")).toBeVisible();
		await expect(conversation.getByText("Who is open late?")).toHaveCount(0);
	});
}

test("app shell ask bar sits in the content panel in Arabic", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/app-shell"), "Route /templates/app-shell not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/templates/app-shell?locale=ar&dir=rtl&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const [bar, panel, sidebar] = await Promise.all(
		[".ts-ask-bar", ".template-shell__panel", ".template-shell__sidebar"].map((part) =>
			page.locator(part).boundingBox(),
		),
	);
	expect(bar!.x).toBeGreaterThanOrEqual(panel!.x);
	expect(bar!.x + bar!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
	expect(bar!.x + bar!.width).toBeLessThanOrEqual(sidebar!.x);
	await expectAccessible(page);
});

test("only staged templates observe stage attributes", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/products"), "Products route not selected");
	await page.addInitScript(() => {
		if (window !== window.top) {
			// A matching element alone must not opt a template into stage tracking.
			document.addEventListener("DOMContentLoaded", () => {
				if (location.pathname === "/templates/products") document.body.dataset.boardStage = "thread";
			});
			return;
		}
		const observe = MutationObserver.prototype.observe;
		MutationObserver.prototype.observe = function (target, options) {
			if (options?.attributeFilter?.includes("data-board-stage"))
				document.documentElement.dataset.stageObserved = "true";
			observe.call(this, target, options);
		};
	});
	await page.goto("/templates/products?locale=en&theme=light");
	await expect(page.frameLocator(".stage-frame").locator("body")).toHaveAttribute("data-board-stage", "thread");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(page.locator("html")).not.toHaveAttribute("data-stage-observed", "true");
	await page.goto("/templates/team-board?locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-stage-observed", "true");
});

test("inline edits survive Expand and resizing, and the next template keeps the width", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/products"), "Products route not selected");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/products");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	const grid = preview.getByRole("grid", { name: "Products" });
	const price = grid.locator('tr[data-row-id="p-01"] td[data-col="price"]');
	await price.click();
	await price.getByRole("textbox").fill("950");
	await price.getByRole("textbox").press("Enter");
	await expect(price).toContainText("950.00");

	const bar = page.locator(".stage-bar");
	await bar.getByRole("button", { name: "Expand", exact: true }).click();
	const dialog = page.getByRole("dialog", { name: "Products" });
	await dialog.getByRole("button", { name: "Close", exact: true }).click();
	await expect(price).toContainText("950.00");
	for (const width of ["390px", "Fit", "390px"]) {
		await bar.getByRole("radio", { name: width, exact: true }).click();
		await expect(price).toContainText("950.00");
	}
	await bar.getByRole("radio", { name: "Code", exact: true }).click();
	await expect(bar.getByRole("radio", { name: "Code", exact: true })).toBeChecked();
	await page.locator(".sl-sidebar").getByRole("link", { name: "Dashboard", exact: true }).click();
	await expect(page).toHaveURL(/\/templates\/dashboard/);
	await expect(bar.getByRole("radio", { name: "Preview", exact: true })).toBeChecked();
	await expect(bar.getByRole("radio", { name: "390px", exact: true })).toBeChecked();
	await expect(page.locator(".stage-frame")).toHaveAttribute("data-width", "phone");
	await bar.getByRole("button", { name: "Expand", exact: true }).click();
	await expect(page.getByRole("dialog", { name: "Dashboard", exact: true })).toBeVisible();
	await page.goBack();
	await expect(page).toHaveURL(/\/templates\/products/);
	await expect(page.locator(".sl-expand-dialog")).toBeHidden();
	await expect(bar.getByRole("radio", { name: "Preview", exact: true })).toBeChecked();
});

test("template theme control follows the system and stage override", async ({ page }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await page.emulateMedia({ colorScheme: "light" });
	await page.goto("/templates/dashboard");
	const controls = page.locator(".stage-bar");
	const preview = page.frameLocator(".stage-frame");
	await expect(controls.getByRole("radio", { name: "Light", exact: true })).toBeChecked();
	await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
	await page.emulateMedia({ colorScheme: "dark" });
	await expect(controls.getByRole("radio", { name: "Dark", exact: true })).toBeChecked();
	await expect(preview.locator("html")).toHaveAttribute("data-theme", "dark");
	await controls.getByRole("radio", { name: "Light", exact: true }).click();
	await expect(preview.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const [locale, direction] of [
	["en", "rtl"],
	["ar", "ltr"],
] as const) {
	test(`template preview frame keeps explicit dir=${direction} for locale=${locale}`, async ({ page }) => {
		test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
		await openPreview(page, { locale, direction, theme: "light" }, "/templates/dashboard");
		const preview = page.frameLocator(".stage-frame");
		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
		await expect(preview.locator("html")).toHaveAttribute("lang", locale);
		await expect(preview.locator("html")).toHaveAttribute("dir", direction);
	});
}

test("templates are discoverable from the site navigation and the agent index", async ({ page, request }) => {
	test.skip(!isRoutePrefixSelected("/templates"), "No /templates route in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
	await page.getByRole("navigation").getByRole("link", { name: "Templates", exact: true }).click();
	const index = page.getByRole("main");
	await expect(index.getByRole("heading", { name: "Templates" })).toBeVisible();
	await expect(index.locator(".tpl-featured")).toBeVisible();
	await expect(index.locator(".tpl-grid .tpl-card")).toHaveCount(12);
	await index.getByRole("link", { name: /Dashboard/ }).click();
	await expect(page.locator(".doc-head h1")).toHaveText("Dashboard");
	await expect(
		page.frameLocator(".stage-frame").getByRole("heading", { name: "Store overview", level: 1 }),
	).toBeVisible();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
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
	test.skip(!isRouteSelected("/templates/list"), "Route /templates/list not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	const table = preview.getByRole("table", { name: "Companies" });
	await expect(table.getByText("Coast Supply")).toBeVisible();
	await preview.getByRole("button", { name: "Active only" }).click();
	await expect(table.getByText("Coast Supply")).toHaveCount(0);
	const search = preview.getByRole("searchbox", { name: "Search companies" });
	await search.fill("no match");
	await expect(preview.getByText("No matching companies")).toBeVisible();
	await preview.getByRole("button", { name: "Clear filters" }).click();
	await expect(search).toHaveValue("");
	await expect(table.getByText("Coast Supply")).toBeVisible();
});

test("orders clear combined filters with one pointer click", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/list-detail"), "Route /templates/list-detail not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list-detail");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	const search = preview.getByRole("searchbox", { name: "Search orders" });
	await search.fill("#1044");
	await preview.getByRole("button", { name: "Status: All" }).click();
	await preview.getByRole("menuitemradio", { name: "Processing", exact: true }).click();
	await page.keyboard.press("Escape");
	await expect(preview.getByText("No orders match", { exact: true })).toBeVisible();
	await expect(preview.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
	await preview.getByRole("button", { name: "Clear filters", exact: true }).click();
	await expect(search).toHaveValue("");
	await expect(preview.getByRole("button", { name: "Status: All" })).toBeVisible();
	const orders = preview.getByRole("table", { name: "Orders" });
	await expect(orders.getByRole("row").filter({ hasText: "#1044" })).toBeVisible();
	await expect(preview.getByText("Showing 6 of 128", { exact: true })).toBeVisible();
	await expect(preview.getByRole("button", { name: "Previous page" })).toBeDisabled();
	await expect(preview.locator(".template-order__panel")).toHaveCount(0);
});

test("settings save the chosen approval mode and switch state", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/settings"), "Route /templates/settings not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/settings");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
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
	test.skip(!isRouteSelected("/templates/chat"), "Route /templates/chat not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/chat");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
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
	test.skip(!isRouteSelected("/templates/app-shell"), "Route /templates/app-shell not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/app-shell");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	await preview.locator("html").evaluate((element) => {
		element.style.fontFamily = "serif";
		element.style.color = "black";
	});

	const body = preview.getByText("Your squad handles orders, customer support and stock.");
	await expect(body).toHaveCSS("font-family", /IBM Plex Sans.*IBM Plex Sans Arabic/);
	await expect(body).not.toHaveCSS("color", "rgb(0, 0, 0)");

	await page.setViewportSize({ width: 390, height: 844 });
	// The phone bar names the product, not the navigation.
	await expect(preview.locator(".ts-sidebar-mobile-bar")).toContainText("Northstar Goods");
	await preview.getByRole("button", { name: "Open workspace navigation" }).click();
	const sheet = preview.getByRole("dialog").getByRole("navigation", { name: "Workspace navigation" });
	// The navigation fills its sheet, so no strip of a second surface shows beside it.
	await expect
		.poll(() => sheet.evaluate((nav) => nav.closest("dialog, [role='dialog']")?.clientWidth === nav.clientWidth))
		.toBe(true);
	await expect(sheet.getByText("Accounts")).toHaveCSS("font-family", /IBM Plex Sans.*IBM Plex Sans Arabic/);
});

test("orders select with the keyboard, move between rows and restore focus", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/list-detail"), "Route /templates/list-detail not in E2E_ROUTES");
	await page.setViewportSize({ width: 1024, height: 900 });
	await page.goto("/templates/list-detail?locale=en&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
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

test("orders open a bottom sheet on mobile", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/list-detail"), "Route /templates/list-detail not in E2E_ROUTES");
	await page.setViewportSize({ width: 390, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/list-detail");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	const row = preview.getByRole("table", { name: "Orders" }).getByRole("row").filter({ hasText: "#1044" });
	const sheet = preview.getByRole("dialog", { name: "#1044" });
	await expect(sheet).toHaveCount(0);
	await row.press("Enter");
	await expect(sheet).toBeVisible();
	await expect(sheet.getByRole("heading", { level: 2 }).locator("bdi")).toHaveAttribute("dir", "ltr");
	await expect(sheet).toHaveCSS("inset-block-end", "0px");
	await expectNoHorizontalScroll(page);
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(sheet).toHaveCount(0);
	await expect(row).toBeFocused();
});

test("team board supports keyboard @mentions, run actions with toast, and RunWaterfall steps", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/team-board"), "Route /templates/team-board not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/templates/team-board?locale=en&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

	// Presence dots on every avatar in AvatarStack
	const stackAvatars = page.locator(".template-board__presence [data-slot='avatar']");
	await expect(stackAvatars).toHaveCount(4);
	await expect(page.locator(".template-board__presence [data-slot='avatar'] [data-presence]")).toHaveCount(4);

	// Attribution pill in thread
	await expect(page.locator("[data-slot='message-attribution']").first()).toHaveText("via Sam");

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

test("team board opens run timeline bottom sheet on phones", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/team-board"), "Route /templates/team-board not in E2E_ROUTES");
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");
	const preview = page.frameLocator(".stage-frame");
	await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
	await preview.getByRole("radio", { name: /Live work/ }).click();
	const trigger = preview.getByRole("button", { name: /Timeline: Reconcile Mada settlement batch/ });
	await expect(trigger).toBeVisible();
	await trigger.click();
	const sheet = preview.getByRole("dialog");
	await expect(sheet).toBeVisible();
	await expect(sheet).toHaveCSS("inset-block-end", "0px");
	await expectNoHorizontalScroll(page);
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(sheet).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

for (const entry of ["typed", "button"] as const) {
	test(`team board continues typing after a en ${entry} mention`, async ({ page }) => {
		test.skip(!isRouteSelected("/templates/team-board"), "Route /templates/team-board not in E2E_ROUTES");
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");
		const preview = page.frameLocator(".stage-frame");
		await expect(preview.locator("html")).toHaveAttribute("data-hydrated", "true");
		const composer = preview.getByRole("textbox", { name: "Message the team or @mention a squadmate" });
		if (entry === "typed") {
			await composer.fill("Ask @");
		} else {
			await composer.fill("Ask ");
			await preview.getByRole("button", { name: "Mention a member" }).click();
		}
		await preview.getByRole("menuitem", { name: "Pisa", exact: true }).press("Enter");
		await expect(composer).toBeFocused();
		await expect(composer).toHaveValue("Ask @Pisa ");
		await page.keyboard.type("please");
		await expect(composer).toHaveValue("Ask @Pisa please");
	});
}

test("template page satisfies D50 full-width edges, Fit desktop scaling, Expand and breakpoints", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/team-board"), "Route /templates/team-board not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/templates/team-board");

	await page.keyboard.press("Tab");
	const skipLink = page.locator(".site-skip");
	await expect(skipLink).toBeFocused();
	expect(
		await skipLink.evaluate((link) => {
			const rect = link.getBoundingClientRect();
			return link.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
		}),
	).toBe(true);

	// Header is 64px tall and full width (0..1440); Menu button is hidden on desktop
	const headerBox = await page.locator(".site-header").boundingBox();
	expect(headerBox).toMatchObject({ x: 0, width: 1440, height: 64 });
	await expect(page.locator(".site-header").getByRole("button", { name: "Menu", exact: true })).toBeHidden();

	// Sidebar 248px (0..248), Main 952px (248..1200), Rail 240px (1200..1440)
	const sidebarBox = await page.locator(".sl-sidebar").boundingBox();
	const mainBox = await page.getByRole("main").boundingBox();
	const railBox = await page.locator(".sl-rail").boundingBox();
	expect(sidebarBox).toMatchObject({ x: 0, width: 248 });
	expect(mainBox).toMatchObject({ x: 248, width: 952 });
	expect(railBox).toMatchObject({ x: 1200, width: 240 });

	// Stage spans main inner width (952 - 2 * 40 = 872px, edges 288..1160)
	const stageBox = await page.locator(".stage-box").boundingBox();
	expect(stageBox?.x).toBe(288);
	expect(stageBox?.width).toBe(872);

	// Stage toolbar stays on one row
	const barBox = await page.locator(".stage-bar").boundingBox();
	expect(barBox?.height ?? 0).toBeLessThanOrEqual(60);

	// Fit renders the template at 1280px so the desktop sidebar is visible inside the frame
	await expect(page.locator(".sl-scale-outer")).toHaveAttribute("data-stage-scaled", "true");
	const frame = page.frameLocator(".stage-frame");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	expect(await frame.locator("html").evaluate(() => window.innerWidth)).toBe(1280);
	await expect(frame.getByRole("navigation", { name: "Workspace navigation" })).toBeVisible();

	// Expand opens full-viewport dialog, Escape closes and returns focus to Expand button
	const viewButton = page.getByRole("button", { name: "View", exact: true });
	await viewButton.click();
	const expandButton = page.getByRole("button", { name: "Expand", exact: true });
	await expandButton.click();
	const expandDialog = page.getByRole("dialog", { name: "Team board" });
	await expect(expandDialog).toBeVisible();
	await expect(expandDialog.locator(".sl-expand-dialog__frame")).toBeVisible();
	const expandedFrame = page.frameLocator(".sl-expand-dialog__frame");
	await expect(expandedFrame.locator("html")).toHaveAttribute("data-hydrated", "true");
	const mentionButton = expandedFrame.getByRole("button", { name: "Mention a member" });
	await mentionButton.click();
	const mentionMenu = expandedFrame.getByRole("menu");
	await expect(mentionMenu).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(mentionMenu).toBeHidden();
	await expect(expandDialog).toBeVisible();
	const expandedComposer = expandedFrame.getByRole("textbox", {
		name: "Message the team or @mention a squadmate",
	});
	await expandedComposer.focus();
	await expect(expandedComposer).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(expandDialog).toHaveCount(0);
	await expect(expandButton).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(viewButton).toBeFocused();
	await expect(page.getByRole("dialog", { name: "View" })).toHaveCount(0);

	// 1024px: right rail hides and inline "On this page" disclosure appears
	await page.setViewportSize({ width: 1024, height: 900 });
	await expect(page.locator(".sl-rail")).toBeHidden();
	const disclosure = page.locator("details.sl-toc-inline");
	await expect(disclosure).toBeVisible();
	await disclosure.locator("summary").click();
	await expect(disclosure).toHaveAttribute("open", "");
	await expect(disclosure.getByRole("navigation", { name: "On this page" })).toBeVisible();

	// 390px: 64px header, one-row stage toolbar, default 390px mode, Fit scales 1280px, drawer opens
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(page.locator(".sl-sidebar")).toBeHidden();
	expect(await page.locator(".site-header").boundingBox()).toMatchObject({ x: 0, width: 390, height: 64 });

	const mobileBarBox = await page.locator(".stage-bar").boundingBox();
	expect(mobileBarBox?.height ?? 0).toBeLessThanOrEqual(60);
	const mobileControlsSingleRow = await page.locator(".stage-bar").evaluate((bar) => {
		const controls = Array.from(bar.querySelectorAll<HTMLElement>("button, [role='radio']"));
		if (controls.length === 0) return false;
		const tops = controls.map((el) => el.getBoundingClientRect().top);
		const bottoms = controls.map((el) => el.getBoundingClientRect().bottom);
		return Math.max(...tops) < Math.min(...bottoms);
	});
	expect(mobileControlsSingleRow).toBe(true);

	await viewButton.click();
	await expect(page.locator(".stage-bar").getByRole("radio", { name: "390px", exact: true })).toBeChecked();
	await page.locator(".stage-bar").getByRole("radio", { name: "Fit", exact: true }).click();
	await page.keyboard.press("Escape");
	const mobileScaleOuter = page.locator(".sl-scale-outer");
	await expect(mobileScaleOuter).toHaveAttribute("data-natural-width", "1280");
	await expect(mobileScaleOuter).toHaveAttribute("data-stage-scaled", "true");
	expect(Number(await mobileScaleOuter.getAttribute("data-stage-scale"))).toBeLessThan(1);
	await expectNoHorizontalScroll(page);

	const menuButton = page.locator(".site-header").getByRole("button", { name: "Menu", exact: true });
	await expect(menuButton).toBeVisible();
	await menuButton.click();
	const drawer = page.getByRole("dialog", { name: "Template catalog" });
	await expect(drawer).toBeVisible();
	await expect(drawer.getByRole("link", { name: "Team board" })).toHaveAttribute("aria-current", "page");
	await page.keyboard.press("Escape");
	await expect(drawer).toHaveCount(0);
	await expect(menuButton).toBeFocused();
});

test("Market opens the completed report, restores focus on Back and copies only its guide", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
	await page.addInitScript(() => {
		const writes: string[] = [];
		Object.defineProperty(navigator, "clipboard", {
			value: {
				writeText: async (text: string) => {
					writes.push(text);
				},
				readText: async () => writes,
			},
		});
	});
	await page.goto("/templates/onboarding?stage=market&locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const report = page
		.frameLocator(".stage-frame")
		.getByRole("heading", { name: "Olaya District burger market research", level: 1 });
	const market = page.getByRole("heading", { name: "Machu · Market", exact: true });
	await expect(market).toBeFocused();
	await expect(report).toBeVisible();
	await page.keyboard.press("ControlOrMeta+k");
	await expect(page.getByRole("dialog", { name: "Search", exact: true })).toBeVisible();
	await expectAccessible(page);
	await page.keyboard.press("Escape");
	await expect(page.getByRole("dialog", { name: "Search", exact: true })).toHaveCount(0);
	await expect(page.locator(".stage-frame")).toHaveAttribute("data-width", "native");
	const stages = page.getByRole("navigation", { name: "Template stages" });
	await stages.getByRole("link", { name: "Launch" }).press("Enter");
	await expect(page).toHaveURL(/stage=launch/);
	await expect(page.getByRole("heading", { name: "Rio · Launch" })).toBeFocused();
	await expect(
		page.frameLocator(".stage-frame").getByRole("button", { name: "Publish store with Petra" }),
	).toBeVisible();
	await page.goBack();
	await expect(market).toBeFocused();
	await expect(report).toBeVisible();
	await expect(page.getByRole("status").filter({ hasText: "Current stage: Market" })).toHaveCount(1);
	await page.getByRole("button", { name: "Copy stage guide" }).click();
	await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
	const readme = await readFile(new URL("../templates/onboarding/README.md", import.meta.url), "utf8");
	const guide = readme.slice(readme.indexOf("### Market"), readme.indexOf("### Website")).trim();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual([guide]);
	const frame = page.frameLocator(".stage-frame");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("button", { name: "Build website with these insights" }).click();
	await expect(frame.locator("[data-onboarding-stage]")).toHaveAttribute("data-onboarding-stage", "website");
	await expect(page).toHaveURL(/stage=website/);
	await expect(page.getByRole("heading", { name: "Angkor · Website" })).toBeFocused();
	await expect(page.locator(".tpl-stage-info code")).toHaveText("WebsiteStage.tsx");
	await page.getByRole("radio", { name: "Code", exact: true }).click();
	await page.getByRole("radio", { name: "Preview", exact: true }).click();
	await expect(page.frameLocator(".stage-frame").locator("[data-onboarding-stage]")).toHaveAttribute(
		"data-onboarding-stage",
		"website",
	);
});

test.describe("native stage before hydration", () => {
	test.use({ javaScriptEnabled: false });

	test("Market opens its report with compact stage navigation", async ({ page }) => {
		test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
		await page.goto("/templates/onboarding?stage=market&locale=en&theme=light");
		const frame = page.frameLocator(".stage-frame");
		await expect(
			frame.getByRole("heading", { name: "Olaya District burger market research", level: 1 }),
		).toBeVisible();
		await expect(frame.locator(".ob-topbar nav")).toBeVisible();
	});
});

test("native, Fit and 390px keep interview answers, selected gaps and the running receipt", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
	await page.emulateMedia({ reducedMotion: "reduce" });
	const frame = page.frameLocator(".stage-frame");
	const width = async (name: string) => {
		await page.getByRole("button", { name: "View", exact: true }).click();
		await page.getByRole("radio", { name, exact: true }).click();
		await page.keyboard.press("Escape");
	};
	await page.goto("/templates/onboarding?stage=idea&locale=en&theme=light");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("button", { name: "Late-night smash burgers" }).click();
	await width("Fit");
	await expect(frame.getByRole("button", { name: "Olaya District · open till 3 am" })).toBeVisible();
	await expect(frame.locator(".ob-topbar nav")).toBeVisible();
	const stages = page.getByRole("navigation", { name: "Template stages" });
	await stages.getByRole("link", { name: "Market" }).click();
	await expect(frame.locator("[data-onboarding-stage]")).toHaveAttribute("data-onboarding-stage", "market");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(frame.locator(".ob-topbar nav")).toBeVisible();
	const gap = frame
		.getByRole("article")
		.filter({ hasText: "Complaints about slow delivery" })
		.getByRole("button", { name: "Use this" });
	await gap.click();
	await expect(gap).toHaveAttribute("aria-pressed", "true");
	await width("390px");
	await expect(gap).toHaveAttribute("aria-pressed", "true");
	await width("Native width");
	await expect(gap).toHaveAttribute("aria-pressed", "true");
	await stages.getByRole("link", { name: "Menu" }).click();
	await expect(page.locator(".tpl-stage-info code")).toHaveText("menu/MenuKiosk.tsx");
	await page.locator("#code").getByRole("button", { name: "OnboardingDemo.tsx", exact: true }).click();
	await expect(page.locator(".tpl-stage-info code")).toHaveText("OnboardingDemo.tsx");
	await page.getByRole("radio", { name: "Code", exact: true }).click();
	await expect(page.locator('.code-file[aria-pressed="true"]')).toHaveText([
		"OnboardingDemo.tsx",
		"OnboardingDemo.tsx",
	]);
	await page.getByRole("radio", { name: "Preview", exact: true }).click();
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("button", { name: "Place order" }).click();
	await expect(page).toHaveURL(/stage=launch/);
	const receipt = frame.getByText("Order confirmed", { exact: true });
	const document = await frame.locator("html").elementHandle();
	for (const mode of ["Fit", "390px", "Native width"]) {
		await width(mode);
		await expect(receipt).toBeVisible();
		expect(await document.evaluate((root) => root.isConnected)).toBe(true);
	}
});

test("advancing the expanded Market preview restores Website on close", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
	await page.goto("/templates/onboarding?stage=market&locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await page.getByRole("button", { name: "View", exact: true }).click();
	// Keep an image pending so the frame can hydrate without firing load.
	const image = Promise.withResolvers<void>();
	await page.route("**/pending-image", async (route) => {
		await image.promise;
		await route.abort();
	});
	await page.route("**/templates/onboarding?*frame=true*", async (route) => {
		const response = await route.fetch();
		const body = (await response.text()).replace("</body>", '<img hidden src="/pending-image" alt=""></body>');
		await route.fulfill({ response, body });
	});
	await page.getByRole("button", { name: "Expand", exact: true }).click();
	const dialog = page.locator(".sl-expand-dialog");
	const frame = dialog.frameLocator("iframe");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("button", { name: "Build website with these insights" }).click();
	await expect(page).toHaveURL(/stage=website/);
	expect(await frame.locator("html").evaluate((root) => root.ownerDocument.readyState)).toBe("interactive");
	image.resolve();
	await expect(dialog.getByRole("heading", { name: "Angkor · Website" })).toBeFocused();
	await expect(dialog.getByRole("status")).toHaveText("Current stage: Website");
	await dialog.getByRole("button", { name: "Close", exact: true }).click();
	await expect(page.getByRole("heading", { name: "Angkor · Website" })).toBeFocused();
	await expect(page.frameLocator(".stage-frame").locator("[data-onboarding-stage]")).toHaveAttribute(
		"data-onboarding-stage",
		"website",
	);
});

test("view changes preserve the checkout receipt until the visitor publishes", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
	await page.goto("/templates/onboarding?stage=menu&locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const view = page.getByRole("button", { name: "View", exact: true });
	await view.click();
	await page.getByRole("button", { name: "Expand", exact: true }).click();
	const dialog = page.locator(".sl-expand-dialog");
	const expanded = dialog.frameLocator("iframe");
	await expect(expanded.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expanded.getByRole("button", { name: "Place order" }).click();
	await expect(page).toHaveURL(/stage=launch/);
	await expect(expanded.getByText("Order confirmed", { exact: true })).toBeVisible();
	await dialog.getByRole("button", { name: "Close", exact: true }).click();
	const frame = page.frameLocator(".stage-frame");
	const receipt = frame.getByText("Order confirmed", { exact: true });
	await expect(receipt).toBeVisible();
	for (const tab of ["Code", "Parts"]) {
		await page.getByRole("radio", { name: tab, exact: true }).click();
		const preview = page.getByRole("radio", { name: "Preview", exact: true });
		await preview.click();
		await expect(preview).toBeFocused();
		await expect(receipt).toBeVisible();
	}
	await view.click();
	await page.getByRole("radio", { name: "Fit", exact: true }).click();
	await expect(receipt).toBeVisible();
	await page.getByRole("button", { name: "Expand", exact: true }).click();
	await expect(expanded.getByText("Order confirmed", { exact: true })).toBeVisible();
	await dialog.getByRole("button", { name: "Close", exact: true }).click();
	await page.keyboard.press("Escape");
	await page.getByRole("navigation", { name: "Template stages" }).getByRole("link", { name: "Launch" }).click();
	await expect(receipt).toBeVisible();
	await page.goto("/templates/onboarding?stage=launch&locale=en&theme=light");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(receipt).toBeVisible();
	await expect(frame.getByRole("button", { name: "Start over" })).toHaveCount(0);
	await frame.getByRole("button", { name: "Publish store with Petra" }).click();
	await expect(frame.getByRole("button", { name: "Start over" })).toBeVisible();
});

test("a refused clipboard selects the guide for manual copying", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/onboarding"), "Onboarding route not selected");
	await page.addInitScript(() =>
		Object.defineProperty(navigator, "clipboard", {
			value: {
				writeText: async () => {
					throw new Error("Denied");
				},
			},
		}),
	);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/templates/onboarding?stage=menu&locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(
		page.frameLocator(".stage-frame").getByRole("heading", { name: "Night Griddle", level: 2 }),
	).toBeVisible();
	await page.getByRole("button", { name: "Copy stage guide" }).click();
	const guide = page.getByRole("textbox", { name: "Guide selected for manual copying" });
	await expect(guide).toBeFocused();
	await expect(guide).toHaveValue(/menu\/MenuKiosk.tsx/);
	expect(
		await guide.evaluate((el: HTMLTextAreaElement) => el.selectionStart === 0 && el.selectionEnd === el.value.length),
	).toBe(true);
	await expectNoHorizontalScroll(page);
});

test("Team board links open the requested phone pane and keep the guide in sync", async ({ page }) => {
	test.skip(!isRouteSelected("/templates/team-board"), "Team board route not selected");
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/templates/team-board?stage=live-work&locale=en&theme=light");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const frame = page.frameLocator(".stage-frame");
	await expect(frame.getByRole("treegrid")).toBeVisible();
	await expect(frame.getByRole("radio", { name: /Live work/ })).toBeChecked();
	await expectNoHorizontalScroll(page);
	await page.getByRole("navigation", { name: "Template stages" }).getByRole("link", { name: "Thread" }).click();
	await expect(frame.getByRole("radio", { name: "Thread" })).toBeChecked();
	await expect(frame.getByRole("heading", { name: "Order fulfillment" })).toBeVisible();
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	const composer = frame.getByRole("textbox", { name: "Message the team or @mention a squadmate" });
	await composer.fill("Check courier cutoff");
	await page.getByRole("navigation", { name: "Template stages" }).getByRole("link", { name: "Thread" }).click();
	await expect(composer).toHaveValue("Check courier cutoff");
	await page.locator("#code").getByRole("button", { name: "team-board.css", exact: true }).click();
	await frame.getByRole("radio", { name: /Live work/ }).click();
	await expect(page).toHaveURL(/stage=live-work/);
	await expect(page.getByRole("heading", { name: "Team board · Live work" })).toBeFocused();
	await expect(page.locator("#code").getByRole("button", { name: "TeamBoard.tsx", pressed: true })).toBeVisible();
	await expect(frame.getByRole("treegrid")).toBeVisible();
	await page.getByRole("button", { name: "View", exact: true }).click();
	await page.getByRole("radio", { name: "العربية", exact: true }).click();
	await expect(frame.locator("html")).toHaveAttribute("dir", "rtl");
	await expect(
		frame.getByRole("treegrid", { name: "بحث سوق المستلزمات المنزلية في الرياض", exact: true }),
	).toBeVisible();
});
