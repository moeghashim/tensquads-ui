import { expect, test } from "@playwright/test";
import { getRegisteredComponents } from "../packages/ui/src/openui";
import { isRouteSelected } from "./helpers/e2e-filters";
import { openPreview } from "./helpers/preview";

const registryOrder = [
	...getRegisteredComponents().map(({ name }) => name),
	"OtpInput",
	"PasswordInput",
	"OwnerMessageView",
	"Chat",
	"ChatReply",
	"Feedback",
	"BranchSwitcher",
	"InlineEdit",
	"Sidebar",
	"ThemeToggle",
	"Toolbar",
	"CommandPalette",
	"Node",
	"Canvas",
	"Palette",
	"Inspector",
	"MiniMap",
	"Toast",
];

test("component index lists every documented component", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
	const names = await page.locator(".idx-card__head strong").allTextContents();
	expect(names.sort()).toEqual([...registryOrder].sort());
});

for (const name of registryOrder) {
	test(`${name} docs load with fixtures and navigation`, async ({ page }) => {
		const route = `/components/${name}`;
		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		await expect(page.locator(".doc-head h1")).toHaveText(name);
		const docs = page.locator(".markdown-document");
		await expect(docs.getByRole("heading", { name: "Description" })).toBeVisible();
		await expect(docs.getByRole("heading", { name: "Props" })).toBeVisible();
		// Usage shows only when the component doc has code samples.
		const usage = docs.getByRole("heading", { name: "Usage" });
		if (
			[
				"Accordion",
				"ActivityFeed",
				"AlertBanner",
				"AlertDialog",
				"Autocomplete",
				"Bars",
				"BranchSwitcher",
				"Breadcrumbs",
				"BuildStatus",
				"BulkGeneration",
				"Chat",
				"ChatReply",
				"Checkbox",
				"Citation",
				"CodeBlock",
				"Combobox",
				"CompetitorMap",
				"CopyButton",
				"CopyField",
				"CurrencyInput",
				"DataTable",
				"DateRangePicker",
				"Drawer",
				"Feedback",
				"Field",
				"FileInput",
				"GenerationQueue",
				"GoalCard",
				"HoverCard",
				"HoursGrid",
				"InlineEdit",
				"Input",
				"InsightCard",
				"Kbd",
				"LiveRuns",
				"Menu",
				"Meter",
				"Node",
				"NumberInput",
				"OtpInput",
				"Pagination",
				"PasswordInput",
				"PhoneInput",
				"Popover",
				"Radio",
				"Rating",
				"RecordTable",
				"RollingNumber",
				"RunWaterfall",
				"ScatterPlot",
				"SearchActivity",
				"Select",
				"SiteBuildMap",
				"Skeleton",
				"Slider",
				"SplitButton",
				"Squadmate",
				"StageTrack",
				"StarterCards",
				"StatusIcon",
				"Suggestions",
				"Tabs",
				"TaskQueue",
				"Textarea",
				"ThemeToggle",
				"TimeInput",
				"TokenInput",
				"Toolbar",
				"Tree",
				"VideoPlayer",
				"WebsiteBuildFrame",
			].includes(name)
		)
			await expect(usage).toBeVisible();
		else await expect(usage).toHaveCount(0);
		// English doc text stays left-to-right on component pages.
		await expect(docs.locator("p[lang='en'][dir='ltr']").first()).toBeVisible();
		const relativeHrefs = await docs
			.locator("a[href]")
			.evaluateAll((links) =>
				links
					.map((link) => link.getAttribute("href") ?? "")
					.filter((href) => href.startsWith(".") || href.includes("../")),
			);
		expect(relativeHrefs, `${route} has repository-relative links`).toEqual([]);
		const targets = await docs.locator("a[href]").evaluateAll((links) => [
			...new Set(
				links
					.map((link) => (link as HTMLAnchorElement).href)
					.filter((href) => {
						const target = new URL(href);
						return target.origin === location.origin && target.hash.length > 1;
					}),
			),
		]);
		if (targets.length) {
			const destination = await page.context().newPage();
			try {
				for (const href of targets) {
					await destination.goto(href);
					const id = decodeURIComponent(new URL(href).hash.slice(1));
					await expect(destination.locator(`[id=${JSON.stringify(id)}]`).first(), href).toBeAttached();
				}
			} finally {
				await destination.close();
			}
		}
		await expect(page.locator(".stage-box")).toBeVisible();
		if (name === "Palette") await expect(page.locator(".palette-preview")).toBeVisible();
		else if (name === "Node") await expect(page.locator(".node-preview")).toBeVisible();
		else if (name === "MiniMap") await expect(page.locator(".minimap-preview")).toBeVisible();
		else if (name === "Canvas") await expect(page.locator(".canvas-preview__surface")).toBeVisible();
		else if (name === "Chat") await expect(page.locator(".chat-preview")).toBeVisible();
		else if (["ApprovalCard", "OwnerMessageView"].includes(name))
			await expect(page.locator(".owner-message-preview")).toBeVisible();
		else if (name === "DataTable" || name === "HoursGrid")
			await expect(page.getByRole("table").first()).toBeVisible();
		else if (name === "EmptyState") await expect(page.locator("[data-slot='empty-state']").first()).toBeVisible();
		else if (name === "Sidebar") await expect(page.locator(".sidebar-preview")).toBeVisible();
		else if (name === "Toolbar") await expect(page.locator(".toolbar-preview").getByRole("toolbar")).toBeVisible();
		else await expect(page.locator(".component-list").first()).toBeVisible();
		if (name === "Chat") {
			await expect(page.getByText(/hosts replies and inline OpenUI content/)).toBeVisible();
		} else if (
			name === "Feedback" ||
			name === "BranchSwitcher" ||
			name === "InlineEdit" ||
			name === "Node" ||
			name === "Canvas" ||
			name === "Palette" ||
			name === "Inspector" ||
			name === "MiniMap"
		) {
			await expect(page.getByText(/without an OpenUI definition/i).first()).toBeVisible();
		} else if (name === "Toast") {
			await expect(page.getByText(/has no OpenUI definition/i).first()).toBeVisible();
		} else if (name === "OtpInput" || name === "PasswordInput") {
			await expect(page.locator(".fixture-source")).toHaveCount(0);
		} else if (name !== "Sidebar") {
			await expect(page.locator(".fixture-source summary")).toHaveText("Show fixture source");
		}
		const index = registryOrder.indexOf(name);
		const previous = page.locator('.component-doc-nav [rel="prev"]');
		const next = page.locator('.component-doc-nav [rel="next"]');
		if (index > 0) {
			await expect(previous).toContainText(registryOrder[index - 1] ?? "");
			await expect(previous).toContainText("Previous");
		} else {
			await expect(previous).toHaveCount(0);
		}
		if (index < registryOrder.length - 1) {
			await expect(next).toContainText(registryOrder[index + 1] ?? "");
			await expect(next).toContainText("Next");
		} else {
			await expect(next).toHaveCount(0);
		}
	});
}

test("component code examples copy and show confirmation", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Dialog");
	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async (text: string) => sessionStorage.setItem("copied-code", text) },
		});
	});
	const code = page.locator(".dialog-preview__item .copyable-code").first();
	const content = await code.locator("pre code").textContent();
	const button = code.getByRole("button");
	await button.click();
	await expect(button).toHaveAccessibleName("Copied");
	await expect(code.getByRole("status")).toHaveText("Copied");
	expect(await page.evaluate(() => sessionStorage.getItem("copied-code"))).toBe(content);
});

test("copied confirmation is also the accessible button name", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Button");
	await page.evaluate(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async () => undefined },
		});
	});
	const code = page.locator(".button-preview__row .copyable-code").first();
	const button = code.getByRole("button");
	await button.click();
	await expect(button).toHaveAccessibleName("Copied");
	await expect(code.getByRole("status")).toHaveText("Copied");
});

test("component page uses three-column DocsLayout with stage controls, rail and expand dialog", async ({ page }) => {
	test.skip(!isRouteSelected("/components/Timeline"), "Route /components/Timeline not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Timeline");

	await expect(page.locator('[data-layout="docs"][data-layout-variant="article"]')).toBeVisible();
	const sidebar = page.locator(".sl-sidebar");
	const rail = page.locator(".sl-rail");
	await expect(sidebar).toBeVisible();
	await expect(rail).toBeVisible();
	await expect(sidebar.getByRole("link", { name: "Timeline", exact: true })).toHaveAttribute("aria-current", "page");

	const crumb = page.getByRole("navigation", { name: "Page breadcrumb" });
	await expect(crumb.getByRole("link", { name: "Components", exact: true })).toBeVisible();
	await expect(crumb.getByRole("link", { name: "Data and charts", exact: true })).toBeVisible();
	await expect(crumb.locator('[aria-current="page"]')).toHaveText("Timeline");

	await expect(page.locator(".doc-head .idx-card__pill")).toHaveText("OpenUI");
	await expect(rail.getByRole("button", { name: "Copy prompt" })).toBeVisible();
	await page.evaluate(() =>
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: async (text: string) => sessionStorage.setItem("copy", text) },
		}),
	);
	await rail.getByRole("button", { name: "Copy prompt" }).click();
	await expect
		.poll(() => page.evaluate(() => sessionStorage.getItem("copy")))
		.toContain("npx tensquads-ui docs Timeline");
	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy code" })).toBeVisible();
	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy page" })).toBeVisible();
	await expect(rail.getByRole("navigation", { name: "On this page" })).toBeVisible();
	await expect(rail.getByRole("heading", { name: "Ask your agent" })).toBeVisible();

	const stage = page.locator(".stage-box");
	const stageCanvas = stage.locator(".stage-canvas--component");
	await expect(stageCanvas).toHaveAttribute("lang", "en");
	await expect(stageCanvas).toHaveAttribute("dir", "ltr");
	await expect(stageCanvas).toHaveAttribute("data-theme", "light");
	await expect(stageCanvas).toHaveAttribute("data-stage-width", "fit");

	await stage.getByRole("radio", { name: "العربية" }).click();
	await expect(stageCanvas).toHaveAttribute("lang", "ar");
	await expect(stageCanvas).toHaveAttribute("dir", "rtl");
	await stage.getByRole("radio", { name: "English" }).click();
	await expect(stageCanvas).toHaveAttribute("lang", "en");

	await stage.getByRole("radio", { name: "Dark" }).click();
	await expect(stageCanvas).toHaveAttribute("data-theme", "dark");
	await stage.getByRole("radio", { name: "Light" }).click();
	await expect(stageCanvas).toHaveAttribute("data-theme", "light");

	await stage.getByRole("radio", { name: "390px" }).click();
	await expect(stageCanvas).toHaveAttribute("data-stage-width", "phone");
	const phoneBox = await stage.locator(".comp-stage-phone").boundingBox();
	expect(Math.round(phoneBox?.width ?? 0)).toBeLessThanOrEqual(390);
	await stage.getByRole("radio", { name: "Fit" }).click();
	await expect(stageCanvas).toHaveAttribute("data-stage-width", "fit");

	const expandButton = stage.getByRole("button", { name: "Expand" });
	await expandButton.click();
	const dialog = page.getByRole("dialog", { name: "Timeline" });
	await expect(dialog).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(expandButton).toBeFocused();

	await stage.getByRole("radio", { name: "Code" }).click();
	await expect(stage.locator(".code-card")).toBeVisible();
	await stage.getByRole("radio", { name: "OpenUI" }).click();
	await expect(stage.locator(".code-card")).toBeVisible();
	await stage.getByRole("radio", { name: "Preview" }).click();
	await expect(stageCanvas).toBeVisible();

	await page.setViewportSize({ width: 1024, height: 900 });
	await expect(rail).toBeHidden();
	await expect(page.getByRole("button", { name: "Copy prompt" })).toHaveCount(1);
	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy prompt" })).toBeVisible();
	await page.getByRole("button", { name: "More", exact: true }).click();
	await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
	await expect(page.getByRole("button", { name: "Copy prompt" })).toBeVisible();
});

for (const [name, label, role] of [
	["Checkbox", "Notify customer by SMS", "checkbox"],
	["Radio", "Standard national carrier", "radio"],
] as const) {
	test(`${name} stage expanded labels activate their visible controls`, async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
		await page.locator(".stage-box").getByRole("button", { name: "Expand" }).click();
		const dialog = page.getByRole("dialog", { name, exact: true });
		const example = dialog.getByRole("region", { name: `${name} states`, exact: true });
		const control = example.getByRole(role, { name: label, exact: true });
		await expect(control).not.toBeChecked();
		await example.locator("label").filter({ hasText: label }).click();
		await expect(control).toBeChecked();
		await expect(page.locator(".stage-canvas--component")).toHaveCount(0);
		await dialog.getByRole("button", { name: "Close", exact: true }).click();
		await expect(
			page
				.locator(".stage-canvas--component")
				.getByRole("region", { name: `${name} states`, exact: true })
				.getByRole(role, { name: label, exact: true }),
		).toBeVisible();
	});
}

for (const name of ["Sidebar", "DataTable"]) {
	test(`${name} stage phone mode creates a mobile viewport inline and expanded`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
		const stage = page.locator(".stage-box");
		await stage.getByRole("radio", { name: "390px" }).click();
		for (const expanded of [false, true]) {
			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
			const frame = page.frameLocator("iframe.comp-stage-phone");
			await expect(frame.locator("body")).toBeVisible();
			await expect
				.poll(() => frame.locator("body").evaluate((body) => body.ownerDocument.defaultView?.innerWidth))
				.toBe(390);
			if (name === "Sidebar") {
				await expect(frame.getByRole("button", { name: "Open navigation" })).toBeVisible();
			} else {
				await expect(frame.getByRole("table").first()).toBeVisible();
			}
		}
	});
}

test("ThemeToggle stage changes only its effective preview theme", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ThemeToggle");
	const url = page.url();
	const stage = page.locator(".stage-box");
	for (const phone of [false, true]) {
		if (phone) await stage.getByRole("radio", { name: "390px" }).click();
		for (const expanded of [false, true]) {
			await stage.getByRole("radio", { name: "Dark", exact: true }).click();
			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
			const canvas = expanded
				? page.locator(".sl-expand-dialog__canvas")
				: stage.locator(".stage-canvas--component");
			const example = phone ? page.frameLocator("iframe.comp-stage-phone").locator("body") : canvas;
			if (phone) {
				await expect(page.frameLocator("iframe.comp-stage-phone").locator("html")).toHaveAttribute(
					"data-theme",
					"dark",
				);
				await expect(page.frameLocator("iframe.comp-stage-phone").locator("html")).toHaveAttribute(
					"data-hydrated",
					"true",
				);
			} else {
				await expect(canvas).toHaveAttribute("data-theme", "dark");
			}
			await example.getByRole("button", { name: "Switch to light theme" }).click();
			await expect(canvas).toHaveAttribute("data-theme", "light");
			await expect(example.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
			if (phone) {
				await expect(page.frameLocator("iframe.comp-stage-phone").locator("html")).toHaveAttribute(
					"data-theme",
					"light",
				);
			}
			expect(page.url()).toBe(url);
			if (expanded) {
				await page
					.getByRole("dialog", { name: "ThemeToggle", exact: true })
					.getByRole("button", { name: "Close", exact: true })
					.click();
			}
		}
	}
});

for (const name of ["DateRangePicker", "Drawer", "CommandPalette"]) {
	test(`${name} phone stage uses its own viewport, portals and focus`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
		const stage = page.locator(".stage-box");
		await stage.getByRole("radio", { name: "390px" }).click();
		for (const expanded of [false, true]) {
			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
			const frame = page.frameLocator("iframe.comp-stage-phone");
			await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
			await expect(frame.locator(".site-shell")).toHaveCount(0);
			if (name === "DateRangePicker") {
				const trigger = frame.getByRole("button", { name: "Start date – End date", exact: true });
				await trigger.click();
				const dialog = frame.getByRole("dialog", { name: "Start date – End date" });
				await expect(dialog).toHaveAttribute("data-presentation", "sheet");
				await expect(dialog.getByRole("grid")).toHaveCount(1);
				await dialog.getByRole("button", { name: "Apply", exact: true }).press("Escape");
				await expect(dialog).toHaveCount(0);
				await expect(trigger).toBeFocused();
			} else if (name === "Drawer") {
				for (const label of ["View order details", "Open navigation", "Quick actions"]) {
					const trigger = frame.getByRole("button", { name: label, exact: true });
					await trigger.click();
					const dialog = frame.getByRole("dialog");
					await expect(dialog).toHaveAttribute("data-side", "bottom");
					await dialog.getByRole("button", { name: "Close", exact: true }).press("Escape");
					await expect(dialog).toHaveCount(0);
					await expect(trigger).toBeFocused();
				}
			} else {
				const trigger = frame.getByRole("button", { name: "Open search" });
				await trigger.click();
				const input = frame.getByRole("combobox");
				await expect(input).toBeFocused();
				await input.fill("dark");
				await expect(frame.getByRole("option", { name: "Change theme" })).toBeVisible();
				await input.press("Escape");
				await expect(frame.getByRole("dialog")).toHaveCount(0);
				await expect(trigger).toBeFocused();
			}
			await expect(page.getByRole("dialog")).toHaveCount(expanded ? 1 : 0);
			if (expanded) {
				await frame.getByRole("button").first().press("Escape");
				await expect(page.getByRole("dialog")).toHaveCount(0);
				await expect(stage.getByRole("button", { name: "Expand" })).toBeFocused();
			}
		}
	});
}

test("phone stage relays unhandled Escape and restores Expand focus", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Checkbox");
	const stage = page.locator(".stage-box");
	await stage.getByRole("radio", { name: "390px" }).click();
	const frame = page.frameLocator("iframe.comp-stage-phone");
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("checkbox", { name: "Notify customer by SMS", exact: true }).press("Escape");
	await expect(stage.locator(".stage-canvas--component")).toBeVisible();
	const expand = stage.getByRole("button", { name: "Expand" });
	await expand.click();
	const dialog = page.getByRole("dialog", { name: "Checkbox", exact: true });
	await expect(dialog).toBeVisible();
	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
	await frame.getByRole("checkbox", { name: "Notify customer by SMS", exact: true }).press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(expand).toBeFocused();
});

for (const name of ["Sidebar", "Breadcrumbs", "HoverCard"]) {
	test(`${name} phone stage hash links stay inside the preview`, async ({ page }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
		const url = page.url();
		const stage = page.locator(".stage-box");
		await stage.getByRole("radio", { name: "390px" }).click();
		for (const expanded of [false, true]) {
			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
			const frame = page.frameLocator("iframe.comp-stage-phone");
			await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
			if (name === "Sidebar") await frame.getByRole("button", { name: "Open navigation" }).click();
			const links = frame.locator('a[href^="#"]:visible');
			const count = await links.count();
			expect(count).toBeGreaterThan(0);
			for (let index = 0; index < count; index++) {
				const link = links.nth(index);
				const hash = await link.getAttribute("href");
				await link.focus();
				await link.press("Enter");
				await expect
					.poll(() => frame.locator("html").evaluate((html) => html.ownerDocument.defaultView?.location.hash))
					.toBe(hash);
				expect(page.url()).toBe(url);
				await expect(page.locator(".site-shell")).toBeVisible();
				await expect(stage).toBeVisible();
			}
			if (expanded) {
				await page
					.getByRole("dialog", { name, exact: true })
					.getByRole("button", { name: "Close", exact: true })
					.click();
			}
		}
	});
}

test("design guide repository links resolve in both representations", async ({ page, request }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/foundations/guide");
	const guide = page.locator(".design-guide");
	await expect(guide.getByRole("link", { name: "Workflow builder README", exact: true })).toHaveAttribute(
		"href",
		"https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/README.md",
	);
	const hrefs = await guide
		.locator("a[href]")
		.evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
	const twin = await request.get("/foundations/guide.md");
	expect(twin.ok()).toBe(true);
	const markdown = await twin.text();
	const builderHref = /\[Workflow builder README\]\(([^)]+)\)/.exec(markdown)?.[1];
	expect(builderHref).toBe("/nodes.md");
	const builder = await request.get(builderHref ?? "");
	expect(builder.ok()).toBe(true);
	for (const href of [...hrefs, ...Array.from(markdown.matchAll(/\]\(([^)]+)\)/g), (match) => match[1] ?? "")]) {
		expect(href, "Published guide links must resolve independently of the guide directory").toMatch(
			/^(?:\/|#|[a-zA-Z][a-zA-Z0-9+.-]*:)/,
		);
	}
});

test("workflow Markdown shell link resolves to the rendered guide section", async ({ page, request }) => {
	const response = await request.get("/workflows.md?locale=ar");
	expect(response.ok()).toBe(true);
	const markdown = await response.text();
	const href = /\[Gallery site shell\]\(([^)]+)\)/.exec(markdown)?.[1];
	expect(href).toBe("/foundations/guide.md?locale=ar#48-gallery-site-shell");
	const guide = await request.get(href ?? "");
	expect(guide.ok()).toBe(true);
	await page.goto(href?.replace("/guide.md", "/guide") ?? "");
	await expect(page.getByRole("heading", { name: "4.8 Gallery site shell", exact: true })).toHaveAttribute(
		"id",
		"48-gallery-site-shell",
	);
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
});
