import { expect, type Locator, test } from "@playwright/test";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const arLight: PreviewState = { locale: "ar", direction: "rtl", theme: "light" };

const SSR_ROUTES = [
	"/",
	"/components/Accordion",
	"/components/Tabs",
	"/components/Menu",
	"/components/Select",
	"/components/Dialog",
	"/components/AlertDialog",
	"/components/Drawer",
	"/components/Popover",
	"/components/HoverCard",
	"/components/Tooltip",
	"/components/DateRangePicker",
	"/components/Combobox",
	"/components/Tree",
	"/components/BulkGeneration",
	"/templates/list-detail",
] as const;

async function horizontalFlipInfo(locator: Locator): Promise<{ flips: number; netSign: number }> {
	return locator.evaluate((element) => {
		const nodes: Element[] = [element];
		if (element.tagName.toLowerCase() !== "svg") {
			const svg = element.querySelector("svg");
			if (svg) nodes.push(svg);
		}
		let flips = 0;
		let netSign = 1;
		for (const node of nodes) {
			const style = getComputedStyle(node);
			if (style.scale && style.scale !== "none") {
				const xScale = Number.parseFloat(style.scale.split(/\s+/)[0] ?? "1");
				if (xScale < 0) {
					flips += 1;
					netSign *= -1;
				}
			}
			if (style.transform && style.transform !== "none") {
				const match = style.transform.match(/^matrix\(([^,]+),/);
				if (match) {
					const a = Number.parseFloat(match[1] ?? "1");
					if (a < 0) {
						flips += 1;
						netSign *= -1;
					}
				}
			}
		}
		return { flips, netSign };
	});
}

test.describe("pre-hydration hidden state with JavaScript disabled", () => {
	test.use({ javaScriptEnabled: false });

	test("server-rendered [data-slot][hidden] parts stay hidden before hydration", async ({ page }) => {
		let totalHiddenParts = 0;
		for (const route of SSR_ROUTES) {
			await page.goto(`${route}?locale=en&dir=ltr&theme=light`, { waitUntil: "domcontentloaded" });
			const hiddenParts = page.locator('[data-slot][hidden]:not([hidden="until-found"])');
			const count = await hiddenParts.count();
			totalHiddenParts += count;
			for (let index = 0; index < count; index++) {
				const part = hiddenParts.nth(index);
				const slot = await part.getAttribute("data-slot");
				await expect(part, `${route} [data-slot="${slot}"][hidden] should be hidden before hydration`).toBeHidden();
			}
		}
		expect(totalHiddenParts).toBeGreaterThan(0);
	});
});

test.describe("mirrored icons flip once in RTL and never in LTR", () => {
	for (const [label, state, expected] of [
		["ar (RTL)", arLight, { flips: 1, netSign: -1 }],
		["en (LTR)", enLight, { flips: 0, netSign: 1 }],
	] as const) {
		test(`AgentRun, Menu, Select and Toolbar mirrored icons in ${label}`, async ({ page }) => {
			await openPreview(page, state, "/components/AgentRun");
			const agentRunIcon = page.locator(".ts-agent-run__action-icon[data-mirror]").first();
			await expect(agentRunIcon).toBeVisible();
			expect(await horizontalFlipInfo(agentRunIcon), `AgentRun action icon in ${label}`).toEqual(expected);

			await openPreview(page, state, "/components/Menu");
			const menuIcon = page.locator('[data-slot="menu-item-icon"][data-mirror]').first();
			await expect(menuIcon).toBeVisible();
			expect(await horizontalFlipInfo(menuIcon), `Menu item icon in ${label}`).toEqual(expected);

			await openPreview(page, state, "/components/Select");
			const selectTrigger = page.getByRole("combobox").first();
			await selectTrigger.click();
			const selectIcon = page.locator('[data-slot="select-item-icon"][data-mirror]').first();
			await expect(selectIcon).toBeVisible();
			expect(await horizontalFlipInfo(selectIcon), `Select item icon in ${label}`).toEqual(expected);

			await openPreview(page, state, "/components/Toolbar");
			const toolbarIcons = page.locator(".ts-toolbar [data-mirror]");
			const toolbarCount = await toolbarIcons.count();
			expect(toolbarCount).toBeGreaterThan(0);
			for (let index = 0; index < toolbarCount; index++) {
				const icon = toolbarIcons.nth(index);
				await expect(icon).toBeVisible();
				expect(await horizontalFlipInfo(icon), `Toolbar icon #${index} in ${label}`).toEqual(expected);
			}
		});
	}
});
