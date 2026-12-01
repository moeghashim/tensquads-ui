import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { catalogGroups, reactOnlyComponents } from "../apps/preview/src/catalog";
import pkg from "../package.json" with { type: "json" };
import {
	capturePreviewScreenshots,
	expectAccessible,
	expectNoHorizontalScroll,
	expectThemeFocusRing,
	openPreview,
	type PreviewState,
} from "./helpers/preview";

const groupIds = Object.keys(catalogGroups) as (keyof typeof catalogGroups)[];
const totalComponents = Object.values(catalogGroups).flat().length;
const componentDocsRoot = new URL("../packages/ui/src/react/", import.meta.url);
const documentedComponents = readdirSync(componentDocsRoot, { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && existsSync(new URL(`${entry.name}/${entry.name}.md`, componentDocsRoot)))
	.map((entry) => (entry.name === "OwnerMessage" ? "OwnerMessageView" : entry.name))
	.sort();

const states: PreviewState[] = [
	{ locale: "en", direction: "ltr", theme: "light" },
	{ locale: "en", direction: "ltr", theme: "dark" },
	{ locale: "ar", direction: "rtl", theme: "light" },
	{ locale: "ar", direction: "rtl", theme: "dark" },
];

for (const state of states) {
	for (const failure of ["denied", "unavailable"] as const) {
		test(`install copy handles ${failure} clipboard in ${state.locale} ${state.theme}`, async ({ page }) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await openPreview(page, state);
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
			await expect(card.getByRole("status")).toHaveText(
				state.locale === "ar"
					? "تعذّر النسخ. يمكن تحديد الأمر أعلاه ونسخه يدوياً."
					: "Could not copy. Select and copy the command above.",
			);
			await expect(button).toHaveAccessibleName(state.locale === "ar" ? "نسخ" : "Copy");
			await expect(card.locator("code")).toHaveText("npm install github:moeghashim/tensquads-ui#<commit-sha>");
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
			await expect(button).toHaveAccessibleName(state.locale === "ar" ? "تم النسخ" : "Copied");
			await expect(card.getByRole("status")).toHaveText(state.locale === "ar" ? "تم النسخ" : "Copied");
			expect(await page.evaluate(() => sessionStorage.getItem("copied-command"))).toBe(
				"npm install github:moeghashim/tensquads-ui#<commit-sha>",
			);
			await expect(button).toHaveAccessibleName(state.locale === "ar" ? "نسخ" : "Copy");
			expect(errors).toEqual([]);
		});
	}
}

test("home works in both directions and themes", async ({ page }, testInfo) => {
	for (const state of states) {
		await openPreview(page, state);
		await expect(page.getByRole("main")).toBeVisible();
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await expect(
			page.getByRole("navigation", { name: state.locale === "ar" ? "التنقل الرئيسي" : "Primary navigation" }),
		).toBeVisible();
		await expect(page.locator(".home-pill")).toContainText(`v${pkg.version}`);
		const wall = page.locator(".wall-wrap");
		await expect(wall).toBeVisible();
		await expect(wall.locator("[data-animated]")).toHaveCount(1);
		await expect(wall.locator(".ts-approval-card")).toBeVisible();
		await expect(wall.locator(".ts-approval-card")).toContainText(state.locale === "ar" ? "ر.س" : "SAR");
		await expect(wall.locator(".ts-approval-card")).not.toContainText(/\$|US/);
		await expect(wall.locator(".wall-dist .ts-distribution__key")).toContainText(state.locale === "ar" ? "٥٢" : "52");
		if (state.locale === "ar") {
			await expect(wall.locator(".wall-dist .ts-distribution__key")).not.toContainText(/[0-9]/);
		}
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
		await expect(
			page.locator(".home-browse [data-component='OwnerMessageView'] .ts-chat__assistant ul li"),
		).toHaveCount(1);
		await expect(page.locator("#credits")).toBeVisible();
		await expect(
			page.getByRole("button", { name: state.locale === "ar" ? "اعتماد الخطة" : "Approve plan" }),
		).toBeVisible({ timeout: 5000 });
		await capturePreviewScreenshots(page, testInfo, `${state.locale}-${state.direction}-${state.theme}`);
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
		await expectThemeFocusRing(page, state.theme);
	}
});

test("site routes render in English and Arabic", async ({ page }) => {
	for (const locale of ["en", "ar"] as const) {
		const direction = locale === "ar" ? "rtl" : "ltr";
		for (const route of ["/", "/components", "/foundations", "/get-started"]) {
			await openPreview(page, { locale, direction, theme: "light" }, route);
			await expect(page.getByRole("main")).toBeVisible();
			await expect(
				page.getByRole("navigation", { name: locale === "ar" ? "التنقل الرئيسي" : "Primary navigation" }),
			).toBeVisible();
		}
	}
});

test("locale and theme controls update the URL state", async ({ page }) => {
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
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible({ timeout: 5000 });
	await expect(page.getByRole("textbox", { name: "Store name" })).toBeVisible();
	await expect(page.getByRole("switch", { name: "Email me when done" })).toBeVisible();
	await expect(page.getByRole("radio", { name: "Weekly" })).toBeVisible();
	await expect(page.locator(".stream-screen__agent [data-slot='badge']")).toHaveText("Checking");
	await page.getByRole("radio", { name: "العربية" }).click();
	await expect(page.getByRole("button", { name: "اعتماد الخطة" })).toBeVisible({ timeout: 5000 });
	await expect(page.locator(".stream-screen")).toHaveAttribute("dir", "rtl");
});

for (const locale of ["en", "ar"] as const) {
	test(`stream demo replay resets edited controls in ${locale}`, async ({ page }) => {
		await openPreview(page, { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" });
		const pane = page.locator(".stream-screen");
		const field = pane.getByRole("textbox", { name: locale === "ar" ? "اسم المتجر" : "Store name" });
		const notifications = pane.getByRole("switch");
		const weekly = pane.getByRole("radio", { name: locale === "ar" ? "أسبوعي" : "Weekly", exact: true });
		const monthly = pane.getByRole("radio", { name: locale === "ar" ? "شهري" : "Monthly", exact: true });
		await expect(page.locator(".stream-code__footer")).toContainText(
			locale === "ar" ? "السطر 7 من 7" : "Line 7 of 7",
		);
		await field.fill("Edited store");
		await notifications.click();
		await monthly.click();
		await expect(field).toHaveValue("Edited store");
		await expect(notifications).not.toBeChecked();
		await expect(monthly).toBeChecked();
		await page.getByRole("button", { name: locale === "ar" ? "إعادة العرض" : "Replay", exact: true }).click();
		await expect(page.locator(".stream-code__footer")).toContainText(
			locale === "ar" ? "السطر 7 من 7" : "Line 7 of 7",
		);
		await expect(field).toHaveValue(locale === "ar" ? "متجر بنّاء" : "Bannaa Market");
		await expect(notifications).toBeChecked();
		await expect(weekly).toBeChecked();
	});
}

test("demo copy follows its own locale in both directions", async ({ page }) => {
	for (const locale of ["en", "ar"] as const) {
		await openPreview(page, { locale, direction: locale === "ar" ? "rtl" : "ltr", theme: "light" });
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
			await expect(page.locator("html")).toHaveAttribute("lang", locale);
		}
	}
});

test("homepage stream demo keeps its size while streaming", async ({ page }) => {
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
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" });
	await page.setViewportSize({ width: 1440, height: 900 });
	const numbers = page.locator(".stream-code__number");
	await expect(numbers).toHaveText(["1", "2", "3", "4", "5", "6", "7"]);
	const installCommand = page.locator(".home-install code");
	await expect(installCommand).toHaveText("npm install github:moeghashim/tensquads-ui#<commit-sha>");
	expect(await installCommand.evaluate((element) => element.getClientRects().length)).toBe(1);
	const dataTab = page.locator(".home-browse").getByRole("tab", { name: /Data and charts/ });
	await dataTab.click();
	await expect(dataTab).toHaveAttribute("aria-selected", "true");
	await expect(page.locator(".home-browse__panel:not([hidden]) .home-browse__card")).toHaveCount(
		catalogGroups.data.length,
	);
	await expect(page.locator(".home-browse__panel:not([hidden])")).toContainText("StatTile");
	const wallApproval = page.locator(".wall-approval");
	await wallApproval.getByRole("button", { name: "Approve" }).click();
	await expect(wallApproval.getByRole("button", { name: "Approve" })).toBeDisabled();
	const paneHeaders = page.locator(".stream-demo__pane-heading");
	const [code, rendered] = await paneHeaders.evaluateAll((headers) =>
		headers.map((header) => header.getBoundingClientRect().top),
	);
	expect(code).toBe(rendered);
	await expect(page.locator(".stream-code__line[data-current='true']")).toContainText("Approve plan");
	await expect(page.locator(".stream-screen__actions [data-current='true']")).toContainText("Approve plan");
});

for (const locale of ["en", "ar"] as const) {
	test(`home browse group CTA selects that group in the catalog in ${locale}`, async ({ page }) => {
		const direction = locale === "ar" ? "rtl" : "ltr";
		await openPreview(page, { locale, direction, theme: "light" });
		const ctas = page.locator(".home-browse__ctas a");
		await ctas.nth(0).click();
		await expect(page).toHaveURL(/\/components\?.*group=chat/);
		const tablist = page.getByRole("tablist", { name: locale === "ar" ? "الفئات" : "Categories" });
		const chatTab = tablist.getByRole("tab", { name: locale === "ar" ? /المحادثة والوكلاء/ : /Chat and agents/ });
		await expect(chatTab).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(catalogGroups.chat.length);

		await openPreview(page, { locale, direction, theme: "light" });
		await page.locator(".home-browse__ctas a").nth(1).click();
		await expect(page).toHaveURL(/\/components\?/);
		await expect(page).not.toHaveURL(/group=/);
		await expect(tablist.getByRole("tab").nth(0)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(totalComponents);

		await page.goto(`/components?locale=${locale}&dir=${direction}&theme=light&group=unknown`);
		await expect(tablist.getByRole("tab").nth(0)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(totalComponents);
	});
}

test("catalog filters and links without interactive specimens", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "dark" }, "/components");
	const filter = page.getByRole("searchbox", { name: "Filter components" });
	const cards = page.locator(".component-card");
	await expect(cards).toHaveCount(totalComponents);
	expect((await cards.locator(".idx-card__head strong").allTextContents()).sort()).toEqual(documentedComponents);
	await expect(page.getByRole("link", { name: /^DateRangePicker / })).toBeVisible();
	await page.getByRole("radio", { name: "React only" }).click();
	await expect(cards).toHaveCount(reactOnlyComponents.length);
	await expect(page.getByRole("link", { name: /^MiniMap / })).toBeVisible();
	await expect(page.getByRole("link", { name: /^WorkflowCard / })).toHaveCount(0);
	await expect(page.getByRole("link", { name: /^Canvas / })).toBeVisible();
	await filter.fill("bar");
	await expect(cards).toHaveCount(2);
	await expect(page.getByRole("link", { name: /^Toolbar / })).toBeVisible();
	await page.getByRole("radio", { name: "OpenUI", exact: true }).click();
	await expect(cards).toHaveCount(2);
	await expect(page.locator(".component-card__stage[inert]")).toHaveCount(2);
	await filter.fill("no such component");
	await expect(page.getByRole("status")).toHaveText("No components match your search.");
	await filter.clear();
	const chart = page.getByRole("link", { name: /^BarChart / });
	await expect(chart.locator(".ts-bar-chart__tick")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
	await chart.click();
	await expect(page).toHaveURL(/\/components\/BarChart\?locale=en&dir=ltr&theme=dark$/);
});

for (const state of states) {
	test(`catalog group tabs switch groups by click and keyboard in ${state.locale} ${state.theme}`, async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, state, "/components");
		await expect(page.locator(".catalog-rail")).toHaveCount(0);
		const tablist = page.getByRole("tablist", { name: state.locale === "ar" ? "الفئات" : "Categories" });
		const tabs = tablist.getByRole("tab");
		await expect(tabs).toHaveCount(groupIds.length + 1);
		const format = new Intl.NumberFormat(state.locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
		const expectedCounts = [totalComponents, ...groupIds.map((id) => catalogGroups[id].length)];
		for (const [index, count] of expectedCounts.entries()) {
			await expect(tabs.nth(index)).toContainText(format.format(count));
		}

		const firstGroupCount = catalogGroups[groupIds[0]!].length;
		const lastGroupCount = catalogGroups[groupIds.at(-1)!].length;

		// Wait for hydration before keyboard and tab assertions.
		await expect(async () => {
			await tabs.nth(1).click();
			await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
		}).toPass({ timeout: 10_000 });
		await expect(page.locator(".component-card")).toHaveCount(firstGroupCount);

		await tabs.nth(0).click();
		await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(totalComponents);

		await tabs.nth(0).focus();
		const nextKey = state.direction === "rtl" ? "ArrowLeft" : "ArrowRight";
		await page.keyboard.press(nextKey);
		await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(firstGroupCount);

		await page.keyboard.press("End");
		await expect(tabs.nth(groupIds.length)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(lastGroupCount);

		await page.keyboard.press("Home");
		await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
		await expect(page.locator(".component-card")).toHaveCount(totalComponents);
		expect(errors).toEqual([]);
	});

	test(`catalog and foundations render in ${state.locale} ${state.theme}`, async ({ page }, testInfo) => {
		for (const [path, name] of [
			["/components", "components"],
			["/foundations", "foundations"],
			["/foundations/colour", "colour"],
		] as const) {
			await openPreview(page, state, path);
			await capturePreviewScreenshots(page, testInfo, `${name}-${state.locale}-${state.direction}-${state.theme}`);
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
		}
	});

	test(`all foundation details preserve ${state.locale} ${state.theme} and show their source data`, async ({
		page,
	}) => {
		const fixtures = {
			typography: ".foundation-type__sample",
			spacing: ".foundation-swatch--spacing",
			radius: ".foundation-swatch--radius",
			shadow: ".foundation-swatch--shadow",
			motion: ".motion-recipes__tokens tbody tr",
			logo: ".foundation-assets__image img",
			mascots: ".foundation-mascot",
		};
		for (const [path, specimen] of Object.entries(fixtures)) {
			await openPreview(page, state, "/foundations");
			const link = page.locator(`.foundation-grid a[href*="/foundations/${path}"]`);
			await link.click();
			await expect(page.locator(specimen).first()).toBeVisible();
			await expect(page).toHaveURL(
				new RegExp(`/foundations/${path}\\?locale=${state.locale}&dir=${state.direction}&theme=${state.theme}$`),
			);
			await expectNoHorizontalScroll(page);
			await expectAccessible(page);
		}
	});
}

test("catalog stages fit the full specimen at mobile and desktop widths", async ({ page }) => {
	for (const width of [390, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await openPreview(page, states[0]!, "/components");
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

test("catalog specimen scale is deterministic across locales and themes and previews show dialog, tooltip, and clean copy", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const scalesByState: Record<string, Record<string, number>> = {};

	for (const state of states) {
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

	for (const locale of ["en", "ar"] as const) {
		const light = scalesByState[`${locale}-light`]!;
		const dark = scalesByState[`${locale}-dark`]!;
		for (const [component, scale] of Object.entries(light)) {
			expect(scale, `${component} scale in ${locale}-light`).toBeGreaterThan(0.3);
			expect(
				Math.abs(scale - dark[component]!),
				`${component} light vs dark scale in ${locale}`,
			).toBeLessThanOrEqual(0.02);
		}
	}

	const enLight = scalesByState["en-light"]!;
	const arLight = scalesByState["ar-light"]!;
	for (const [component, enScale] of Object.entries(enLight)) {
		const arScale = arLight[component]!;
		const ratio = Math.min(enScale, arScale) / Math.max(enScale, arScale);
		expect(
			ratio,
			`${component} specimen scale diverged between en (${enScale}) and ar (${arScale})`,
		).toBeGreaterThanOrEqual(0.75);
	}
});
