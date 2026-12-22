import { existsSync, readdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { catalogGroups, reactOnlyComponents } from "../apps/preview/src/catalog";
import pkg from "../package.json" with { type: "json" };
import { isAnyRouteSelected, isRouteSelected } from "./helpers/e2e-filters";
import { pinnedCommand } from "./helpers/install-command";
import { openPreview, type PreviewState, waitForAnimationsToSettle } from "./helpers/preview";

const groupIds = Object.keys(catalogGroups) as (keyof typeof catalogGroups)[];
const totalComponents = Object.values(catalogGroups).flat().length;
const componentDocsRoot = new URL("../packages/ui/src/react/", import.meta.url);
const documentedComponents = readdirSync(componentDocsRoot, { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && existsSync(new URL(`${entry.name}/${entry.name}.md`, componentDocsRoot)))
	.map((entry) => (entry.name === "OwnerMessage" ? "OwnerMessageView" : entry.name))
	.sort();

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };
const enDark: PreviewState = { locale: "en", direction: "ltr", theme: "dark" };
const arDark: PreviewState = { locale: "ar", direction: "rtl", theme: "dark" };

for (const failure of ["denied", "unavailable"] as const) {
	test(`install copy handles ${failure} clipboard in en light`, async ({ page }) => {
		test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await openPreview(page, enLight);
		await page.evaluate((mode) => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value:
					mode === "unavailable"
						? undefined
						: {
								writeText: async () => {
									throw new DOMException("Permission denied", "NotAllowedError");
								},
							},
			});
		}, failure);
		const card = page.locator(".home-install");
		const button = card.getByRole("button");
		await button.click();
		await expect(card.getByRole("status")).toHaveText("Could not copy. Select and copy the command above.");
		await expect(button).toHaveAccessibleName("Copy");
		await expect(card.locator("code")).toHaveText(pinnedCommand);
		await page.evaluate(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: {
					writeText: async (text: string) => {
						sessionStorage.setItem("copied-command", text);
					},
				},
			});
		});
		await button.click();
		await expect(button).toHaveAccessibleName("Copied");
		await expect(card.getByRole("status")).toHaveText("Copied");
		expect(await page.evaluate(() => sessionStorage.getItem("copied-command"))).toBe(pinnedCommand);
		await expect(button).toHaveAccessibleName("Copy");
		expect(errors).toEqual([]);
	});
}

test("home renders the screen, wall, stats, browse tabs, and stream demo", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, enLight);
	await expect(page.getByRole("main")).toBeVisible();
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
	await expect(page.locator(".hx-foot__meta")).toContainText(`v${pkg.version}`);
	await expect(page.locator(".hx-screen")).toHaveAttribute("data-view", "dashboard");
	const wall = page.locator(".wall-wrap");
	await expect(wall).toBeVisible();
	await expect(wall.locator("[data-animated]")).toHaveCount(1);
	await expect(wall.locator(".ts-approval-card")).toBeVisible();
	await expect(wall.locator(".ts-approval-card")).toContainText("SAR");
	await expect(wall.locator(".ts-approval-card")).not.toContainText(/\$|US/);
	await expect(wall.locator(".wall-dist .ts-distribution__key")).toContainText("52");
	await expect(wall.locator(".ts-stat-tile")).toBeVisible();
	await expect(wall.locator(".ts-data-table")).toBeVisible();
	await expect(wall.locator(".ts-date-range-picker")).toBeVisible();
	await expect(page.locator(".home-stats .home-stat")).toHaveCount(4);
	await expect(page.locator(".home-browse [role='tab']")).toHaveCount(groupIds.length);
	await expect(page.locator(".home-browse__panel:not([hidden]) .home-browse__card")).toHaveCount(
		catalogGroups.chat.length,
	);
	await expect(page.locator(".home-browse [data-component='Chat'] .ts-chat__user-message")).toBeVisible();
	await expect(page.locator(".home-browse [data-component='Chat'] .ts-chat__assistant")).toBeVisible();
	await expect(page.locator(".home-browse [data-component='OwnerMessageView'] .ts-chat__working")).toBeVisible();
	await expect(page.locator(".home-browse [data-component='OwnerMessageView'] .ts-chat__assistant ul li")).toHaveCount(
		1,
	);
	await expect(page.locator("#credits")).toBeVisible();
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible({ timeout: 5000 });
});

test("locale and theme controls update the URL state", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.getByRole("button", { name: "العربية", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
	await expect(page).toHaveURL(/locale=ar/);
	await expect(page).toHaveURL(/dir=rtl/);
	await page.getByRole("radio", { name: "داكنة" }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect(page).toHaveURL(/theme=dark/);
});

test("stream demo replays localized OpenUI fixtures", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible({ timeout: 5000 });
	await expect(page.getByRole("textbox", { name: "Store name" })).toBeVisible();
	await expect(page.getByRole("switch", { name: "Email me when done" })).toBeVisible();
	await expect(page.getByRole("radio", { name: "Weekly" })).toBeVisible();
	await expect(page.locator(".stream-screen__agent [data-slot='badge']")).toHaveText("Checking");
	await page.locator(".stream-demo__controls").getByRole("radio", { name: "العربية" }).click();
	await expect(page.getByRole("button", { name: "اعتماد الخطة" })).toBeVisible({ timeout: 5000 });
	await expect(page.locator(".stream-screen")).toHaveAttribute("dir", "rtl");
});

test("stream demo replay resets edited controls", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	const pane = page.locator(".stream-screen");
	const field = pane.getByRole("textbox", { name: "Store name" });
	const notifications = pane.getByRole("switch");
	const weekly = pane.getByRole("radio", { name: "Weekly", exact: true });
	const monthly = pane.getByRole("radio", { name: "Monthly", exact: true });
	await expect(page.locator(".stream-code__footer")).toContainText("Line 7 of 7");
	await field.fill("Edited store");
	await notifications.click();
	await monthly.click();
	await expect(field).toHaveValue("Edited store");
	await expect(notifications).not.toBeChecked();
	await expect(monthly).toBeChecked();
	await page.getByRole("button", { name: "Replay", exact: true }).click();
	await expect(page.locator(".stream-code__footer")).toContainText("Line 7 of 7");
	await expect(field).toHaveValue("Bannaa Market");
	await expect(notifications).toBeChecked();
	await expect(weekly).toBeChecked();
});

test("demo copy follows its own locale in both directions", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	const pane = page.locator(".stream-screen");
	const controls = page.locator(".stream-demo__controls");
	for (const selected of ["ar", "en"] as const) {
		await controls.getByRole("radio", { name: selected === "ar" ? "العربية" : "English", exact: true }).click();
		await expect(pane).toHaveAttribute("lang", selected);
		await expect(pane).toHaveAttribute("dir", selected === "ar" ? "rtl" : "ltr");
		await expect(pane.locator(".stream-screen__agent-copy strong")).toHaveText(
			selected === "ar" ? "إعداد المتجر مع بترا" : "Petra is setting up your store",
		);
		await expect(pane.locator(".stream-screen__agent-copy span")).toHaveText(
			selected === "ar" ? "قيد العمل" : "Running skill",
		);
		await expect(
			pane.getByRole("button", { name: selected === "ar" ? "اعتماد الخطة" : "Approve plan" }),
		).toBeVisible();
		await expect(page.locator("html")).toHaveAttribute("lang", "en");
	}
});

test("homepage stream demo keeps its size while streaming", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.getByRole("button", { name: "Replay" }).click();
	const demo = page.locator(".stream-demo");
	const startHeight = (await demo.boundingBox())?.height ?? 0;
	await expect(page.locator(".stream-code__footer")).toContainText("Line 7 of 7");
	const endHeight = (await demo.boundingBox())?.height ?? 0;
	expect(Math.abs(endHeight - startHeight), "Stream demo height changed while streaming").toBeLessThanOrEqual(1);
});

test("homepage aligns the install bar and stream panes and switches browse groups", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.setViewportSize({ width: 1440, height: 900 });
	const numbers = page.locator(".stream-code__number");
	await expect(numbers).toHaveText(["1", "2", "3", "4", "5", "6", "7"]);
	const installCommand = page.locator(".home-install code");
	await expect(installCommand).toHaveText(pinnedCommand);
	expect(await installCommand.evaluate((element) => element.getClientRects().length)).toBe(1);
	const dataTab = page.locator(".home-browse").getByRole("tab", { name: /Data and charts/ });
	await dataTab.click();
	await expect(dataTab).toHaveAttribute("aria-selected", "true");
	await expect(page.locator(".home-browse__panel:not([hidden]) .home-browse__card")).toHaveCount(
		catalogGroups.data.length,
	);
	await expect(page.locator(".home-browse__panel:not([hidden])")).toContainText("StatTile");
	const paneHeaders = page.locator(".stream-demo__pane-heading");
	const [code, rendered] = await paneHeaders.evaluateAll((headers) =>
		headers.map((header) => header.getBoundingClientRect().top),
	);
	expect(code).toBe(rendered);
	await expect(page.locator(".stream-code__line[data-current='true']")).toContainText("Approve plan");
	await expect(page.locator(".stream-screen__actions [data-current='true']")).toContainText("Approve plan");
});

test("stream code syntax tokens meet color-contrast on every current line in light and dark", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	const streamStates: readonly PreviewState[] = [
		enLight,
		enDark,
		{ locale: "ar", direction: "rtl", theme: "light" },
		arDark,
	];

	for (const state of streamStates) {
		await openPreview(page, state);
		await waitForAnimationsToSettle(page);
		const lines = page.locator(".stream-code__line");
		const count = await lines.count();
		expect(count).toBe(7);

		await lines.evaluateAll((elements) => {
			for (const element of elements) {
				element.setAttribute("data-current", "true");
			}
		});
		await waitForAnimationsToSettle(page);
		const results = await new AxeBuilder({ page }).include(".stream-code").withRules(["color-contrast"]).analyze();
		expect(results.violations, `${state.locale}/${state.theme}`).toEqual([]);
	}
});

test("home browse group CTA selects that group in the catalog", async ({ page }) => {
	test.skip(!isAnyRouteSelected(["/", "/components"]), "Routes /, /components not in E2E_ROUTES");
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	const ctas = page.locator(".home-browse__ctas a");
	await ctas.nth(0).click();
	await expect(page).toHaveURL(/\/components\?.*group=chat/);
	const sidebar = page.locator(".sl-sidebar");
	await expect(sidebar.getByRole("link", { name: /Chat and agents/ })).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".component-card")).toHaveCount(catalogGroups.chat.length);

	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.locator(".home-browse__ctas a").nth(1).click();
	await expect(page).toHaveURL(/\/components\?/);
	await expect(page).not.toHaveURL(/group=/);
	await expect(sidebar.getByRole("link", { name: /All components/ })).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".component-card")).toHaveCount(totalComponents);

	await page.goto("/components?locale=en&dir=ltr&theme=light&group=unknown");
	await expect(sidebar.getByRole("link", { name: /All components/ })).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".component-card")).toHaveCount(totalComponents);
});

test("catalog filters and links without interactive specimens", async ({ page }) => {
	test.skip(
		!isAnyRouteSelected(["/components", "/components/BarChart"]),
		"Routes /components, /components/BarChart not in E2E_ROUTES",
	);
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
	const sidebar = page.locator(".sl-sidebar");
	const filter = sidebar.getByRole("searchbox", { name: "Filter components" });
	const cards = page.locator(".component-card");
	await expect(cards).toHaveCount(totalComponents);
	expect((await cards.locator(".idx-card__head strong").allTextContents()).sort()).toEqual(documentedComponents);
	await expect(page.getByRole("link", { name: /^DateRangePicker / })).toBeVisible();
	await expect(page.locator(".component-card__specimen").first()).toHaveAttribute("data-scaled", "true");
	await page.keyboard.press("/");
	await expect(filter).toBeFocused();
	await page.getByRole("radio", { name: "React only" }).click();
	await expect(cards).toHaveCount(reactOnlyComponents.length);
	await expect(page.getByRole("link", { name: /^MiniMap / })).toBeVisible();
	await expect(page.getByRole("link", { name: /^WorkflowCard / })).toHaveCount(0);
	await expect(page.getByRole("link", { name: /^Canvas / })).toBeVisible();
	await filter.fill("bar");
	await expect(page.getByRole("link", { name: /^Sidebar / })).toBeVisible();
	await expect(page.getByRole("link", { name: /^Toolbar / })).toBeVisible();
	await page.getByRole("radio", { name: "OpenUI", exact: true }).click();
	await expect(cards.getByText("BarChart", { exact: true })).toBeVisible();
	await expect(cards.getByText("Bars", { exact: true })).toBeVisible();
	await expect(cards.locator(".component-card__stage[inert]")).toHaveCount(await cards.count());
	await filter.fill("no such component");
	await expect(page.getByRole("status")).toHaveText("0 results");
	await expect(page.getByRole("main").getByText("No components match your search.")).toBeVisible();
	await filter.clear();
	const chart = page.getByRole("link", { name: /^BarChart / });
	await expect(chart.locator(".ts-bar-chart__tick")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
	await chart.click();
	await expect(page).toHaveURL(/\/components\/BarChart\?locale=en&dir=ltr&theme=light$/);
});

test("catalog sidebar groups switch groups and show catalog counts in en", async ({ page }) => {
	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, enLight, "/components");
	await expect(page.locator('[data-layout="docs"][data-layout-variant="index"]')).toBeVisible();
	await expect(page.locator(".sl-rail")).toHaveCount(0);
	const sidebar = page.locator(".sl-sidebar");
	const allLink = sidebar.locator(".sl-sidebar__all");
	const groupLinks = sidebar.locator(".sl-sidebar__group-head");
	await expect(groupLinks).toHaveCount(groupIds.length);
	const format = new Intl.NumberFormat("en-US");
	await expect(allLink).toContainText(format.format(totalComponents));
	await expect(allLink).toHaveAttribute("aria-current", "page");
	for (const [index, id] of groupIds.entries()) {
		await expect(groupLinks.nth(index)).toContainText(format.format(catalogGroups[id].length));
	}

	const firstGroupId = groupIds[0]!;
	const firstGroupCount = catalogGroups[firstGroupId].length;
	await groupLinks.nth(0).click();
	await expect(page).toHaveURL(new RegExp(`group=${firstGroupId}`));
	await expect(groupLinks.nth(0)).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".component-card")).toHaveCount(firstGroupCount);

	await allLink.click();
	await expect(page).not.toHaveURL(/group=/);
	await expect(allLink).toHaveAttribute("aria-current", "page");
	await expect(page.locator(".component-card")).toHaveCount(totalComponents);
	expect(errors).toEqual([]);
});

test("all foundation details preserve query state and show their source data", async ({ page }) => {
	const state = enLight;
	const fixtures = {
		typography: ".foundation-type__sample",
		spacing: ".foundation-swatch--spacing",
		radius: ".foundation-swatch--radius",
		shadow: ".foundation-swatch--shadow",
		motion: ".motion-recipes__tokens tbody tr",
		logo: ".foundation-assets__image img",
		mascots: ".foundation-mascot",
	};
	test.skip(
		!isAnyRouteSelected(["/foundations", ...Object.keys(fixtures).map((path) => `/foundations/${path}`)]),
		"No /foundations routes in E2E_ROUTES",
	);
	for (const [path, specimen] of Object.entries(fixtures)) {
		await openPreview(page, state, "/foundations");
		const link = page.locator(`.foundation-grid a[href*="/foundations/${path}"]`);
		await link.click();
		await expect(page.locator(specimen).first()).toBeVisible();
		await expect(page).toHaveURL(
			new RegExp(`/foundations/${path}\\?locale=${state.locale}&dir=${state.direction}&theme=${state.theme}$`),
		);
	}
});

test("catalog stages fit the full specimen at mobile and desktop widths", async ({ page }) => {
	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");
	for (const width of [390, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await openPreview(page, enLight, "/components");
		await expect
			.poll(() =>
				page
					.locator(".component-card__specimen")
					.evaluateAll((elements) =>
						elements.every((element) => getComputedStyle(element).getPropertyValue("--specimen-scale").trim()),
					),
			)
			.toBe(true);
		expect(
			await page.locator(".component-card__specimen").evaluateAll((elements) =>
				elements.flatMap((element) => {
					const stage = element.parentElement?.getBoundingClientRect();
					const card = element.closest(".component-card")?.getBoundingClientRect();
					const rect = element.getBoundingClientRect();
					return !stage ||
						!card ||
						stage.width < card.width - 48 ||
						rect.left < stage.left ||
						rect.right > stage.right ||
						rect.top < stage.top ||
						rect.bottom > stage.bottom
						? [element.parentElement?.dataset.component]
						: [];
				}),
			),
		).toEqual([]);
		const tracks = await page
			.locator(".idx-grid")
			.first()
			.evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length);
		expect(tracks).toBe(width === 390 ? 1 : 3);
	}
});

test("catalog specimen scale is deterministic across locale and theme and previews show dialog, tooltip, and clean copy", async ({
	page,
}) => {
	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	const scalesByState: Record<string, Record<string, number>> = {};

	for (const state of [enLight, enDark, arDark] as const) {
		await openPreview(page, state, "/components");
		await expect
			.poll(() =>
				page
					.locator(".component-card__specimen")
					.evaluateAll(
						(elements, expected) =>
							elements.length === expected &&
							elements.every((element) => element.getAttribute("data-scaled") === "true"),
						totalComponents,
					),
			)
			.toBe(true);

		await expect(page.locator("[data-component='Dialog'] .catalog-dialog [data-slot='dialog-title']")).toBeVisible();
		await expect(
			page.locator("[data-component='Dialog'] .catalog-dialog [data-slot='dialog-actions'] button"),
		).toHaveCount(2);
		await expect(
			page.locator("[data-component='Tooltip'] .catalog-tooltip [data-slot='tooltip-content']"),
		).toBeVisible();
		await expect(page.locator("[data-component='Tooltip'] .catalog-tooltip button")).toBeVisible();

		const previewCopy = await page.locator(".component-card__stage").evaluateAll((stages) =>
			stages.map((stage) => {
				const inputs = Array.from(stage.querySelectorAll("input"), (input) => input.value).join(" ");
				return `${stage.textContent ?? ""} ${inputs}`;
			}),
		);
		expect(previewCopy.join(" ")).not.toMatch(/Northstar|Acme/i);

		const key = `${state.locale}-${state.theme}`;
		scalesByState[key] = await page
			.locator(".component-card__specimen")
			.evaluateAll((elements) =>
				Object.fromEntries(
					elements.map((element) => [
						element.parentElement?.dataset.component ?? "",
						Number.parseFloat(getComputedStyle(element).getPropertyValue("--specimen-scale").trim()),
					]),
				),
			);
	}

	const enLightScales = scalesByState["en-light"]!;
	const enDarkScales = scalesByState["en-dark"]!;
	const arDarkScales = scalesByState["ar-dark"]!;
	expect(Object.keys(enDarkScales).sort()).toEqual(Object.keys(enLightScales).sort());
	expect(Object.keys(arDarkScales).sort()).toEqual(Object.keys(enLightScales).sort());
	for (const [component, enScale] of Object.entries(enLightScales)) {
		const enDarkScale = enDarkScales[component]!;
		const arScale = arDarkScales[component]!;
		expect(enScale, `${component} scale in en-light`).toBeGreaterThan(0.3);
		expect(enDarkScale, `${component} scale in en-dark`).toBeGreaterThan(0.3);
		expect(arScale, `${component} scale in ar-dark`).toBeGreaterThan(0.3);
		expect(Math.abs(enScale - enDarkScale), `${component} light vs dark scale in en`).toBeLessThanOrEqual(0.02);
		const ratio = Math.min(enScale, arScale) / Math.max(enScale, arScale);
		expect(
			ratio,
			`${component} specimen scale diverged between en-light (${enScale}) and ar-dark (${arScale})`,
		).toBeGreaterThanOrEqual(0.75);
	}
});

test("catalog sidebar mirrors to the inline-start edge in RTL", async ({ page }) => {
	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components");
	const sidebarBox = await page.locator(".sl-sidebar").boundingBox();
	expect(Math.round((sidebarBox?.x ?? 0) + (sidebarBox?.width ?? 0))).toBe(1440);
	expect(Math.round(sidebarBox?.width ?? 0)).toBe(248);
	await expect(page.locator(".sl-rail")).toHaveCount(0);
});

test("Petra’s sample refund returns focus on Undo and forgets the decision on reload", async ({ page }) => {
	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
	await openPreview(page, enLight);
	const url = page.url();
	const sample = page.locator(".wall-approval");
	for (const [action, result] of [
		["Approve", "Refund approved"],
		["Decline", "Refund declined"],
	] as const) {
		const button = sample.getByRole("button", { name: action, exact: true });
		await button.press("Enter");
		const receipt = sample.getByRole("article", { name: result });
		await expect(receipt).toBeFocused();
		await expect(receipt).toContainText("No money moved");
		await expect(page).toHaveURL(url);
		await page.keyboard.press("Tab");
		const undo = receipt.getByRole("button", { name: "Undo" });
		await expect(undo).toBeFocused();
		await undo.press("Space");
		await expect(button).toBeFocused();
		await expect(receipt).toBeHidden();
	}
	await sample.getByRole("button", { name: "Decline" }).click();
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(sample.getByRole("button", { name: "Decline" })).toBeEnabled();
	await sample.getByRole("button", { name: "Approve" }).click();
	await sample.getByRole("link", { name: "See how it works" }).click();
	await expect(page).toHaveURL(/\/components\/ApprovalCard(?:\?|$)/);
});
