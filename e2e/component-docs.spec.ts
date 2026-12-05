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
		await expect(page.locator(".component-doc-page__header h1")).toHaveText(name);
		const docs = page.locator(".markdown-document");
		await expect(docs.getByRole("heading", { name: "Description" })).toBeVisible();
		await expect(docs.getByRole("heading", { name: "Props" })).toBeVisible();
		// Usage shows only when the component doc has code samples.
		const usage = docs.getByRole("heading", { name: "Usage" });
		if (
			[
				"Accordion",
				"AlertBanner",
				"AlertDialog",
				"Autocomplete",
				"BranchSwitcher",
				"Breadcrumbs",
				"BulkGeneration",
				"Chat",
				"ChatReply",
				"Checkbox",
				"Citation",
				"CodeBlock",
				"Combobox",
				"CopyButton",
				"CopyField",
				"CurrencyInput",
				"DateRangePicker",
				"Drawer",
				"Feedback",
				"Field",
				"FileInput",
				"GenerationQueue",
				"GoalCard",
				"HoverCard",
				"InlineEdit",
				"Input",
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
				"RollingNumber",
				"RunWaterfall",
				"Select",
				"Skeleton",
				"Slider",
				"SplitButton",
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
			].includes(name)
		)
			await expect(usage).toBeVisible();
		else await expect(usage).toHaveCount(0);
		// English doc text stays left-to-right on component pages.
		await expect(docs.locator("p[lang='en'][dir='ltr']").first()).toBeVisible();
		await expect(page.getByRole("heading", { name: "Live examples" })).toBeVisible();
		if (name === "Palette") await expect(page.locator(".palette-preview")).toBeVisible();
		else if (name === "Node") await expect(page.locator(".node-preview")).toBeVisible();
		else if (name === "MiniMap") await expect(page.locator(".minimap-preview")).toBeVisible();
		else if (name === "Canvas") await expect(page.locator(".canvas-preview__surface")).toBeVisible();
		else if (name === "Chat") await expect(page.locator(".chat-preview")).toBeVisible();
		else if (["ApprovalCard", "OwnerMessageView"].includes(name))
			await expect(page.locator(".owner-message-preview")).toBeVisible();
		else if (name === "DataTable") await expect(page.getByRole("table").first()).toBeVisible();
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
