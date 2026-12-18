import { expect, test } from "@playwright/test";

test.describe("onboarding demo", () => {
	test("walks the Burgers path end to end with synced map/table, gap card, why note, and checkout", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/templates/onboarding?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

		const demoBadge = page.locator("[data-onboarding-topbar]").getByText("Demo data", { exact: true });
		await expect(demoBadge).toBeVisible();

		// Open and close Petra's squad panel
		const petraTrigger = page.getByRole("button", { name: "Petra · Master, Open squad panel" });
		await petraTrigger.click();
		await expect(petraTrigger).toHaveAttribute("aria-expanded", "true");
		await expect(page.getByText("Scanning district competitors")).toBeVisible();
		await expect(page.getByRole("switch", { name: "Competitor price watch" })).toBeChecked();
		await page.keyboard.press("Escape");
		await expect(petraTrigger).toHaveAttribute("aria-expanded", "false");

		const track = page.locator(".ob-topbar nav");
		await page.setViewportSize({ width: 390, height: 844 });

		// Interview stage: pick Burgers path
		await page.getByRole("button", { name: "Late-night smash burgers" }).click();
		await page.getByRole("button", { name: "Olaya District · open till 3 am" }).click();
		await page.getByRole("button", { name: "Mid-range (SAR 32–36)" }).click();

		const composer = page.getByRole("textbox", { name: "Message Petra" });
		await expect(composer).toHaveAttribute("placeholder", "Message Petra without interrupting…");

		await page.getByRole("button", { name: "Start market research" }).scrollIntoViewIfNeeded();
		await expect(track).toBeInViewport({ ratio: 1 });
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(track).toBeInViewport({ ratio: 1 });

		// Advance to Market Research (reduced motion skips ticking directly to result)
		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(
			page.getByRole("heading", { name: "Olaya District burger market research", level: 1 }),
		).toBeVisible();
		await expect(demoBadge).toBeVisible();

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(composer).toBeVisible();
		const researchContent = page.locator(".ob-work-content");
		const composerBox = await composer.boundingBox();
		const contentBox = await researchContent.boundingBox();
		expect(composerBox).not.toBeNull();
		expect(contentBox).not.toBeNull();
		expect(contentBox!.y + contentBox!.height).toBeLessThanOrEqual(composerBox!.y);
		await expect(track).toBeInViewport({ ratio: 1 });
		const trackBox = await track.boundingBox();
		expect(trackBox!.y + trackBox!.height).toBeLessThanOrEqual(contentBox!.y);
		await composer.fill("Keep the menu simple");
		await page.getByRole("button", { name: "Send", exact: true }).click();
		await expect(page.getByRole("log").getByText("Keep the menu simple")).toBeVisible();
		await expect(track.getByRole("button", { name: "Market" })).toHaveAttribute("aria-current", "step");
		await page.setViewportSize({ width: 1440, height: 900 });

		// Select a competitor from CompetitorMap and confirm DataTable & card follow
		const mapRegion = page.getByRole("region", { name: /Olaya District/ });
		const table = page.getByRole("table", { name: "District burger competitors" });
		const pin2 = mapRegion.getByRole("button", { name: "2, Olaya Smash House" });
		await pin2.click();
		await expect(pin2).toHaveAttribute("aria-pressed", "true");
		await expect(table.getByRole("row", { name: /Olaya Smash House/ })).toHaveAttribute("aria-selected", "true");
		await expect(mapRegion.getByText("Olaya Smash Stack · SAR 38")).toBeVisible();

		// Select a competitor from DataTable and confirm CompetitorMap & card follow
		const row3 = table.getByRole("row", { name: /Stack & Bun/ });
		await row3.click();
		await expect(row3).toHaveAttribute("aria-selected", "true");
		await expect(mapRegion.getByRole("button", { name: "3, Stack & Bun" })).toHaveAttribute("aria-pressed", "true");
		await expect(mapRegion.getByText("House Single Burger · SAR 32")).toBeVisible();

		// Price comparison bars show Your spot plus all 6 competitors
		const priceCard = page.locator("section").filter({
			has: page.getByRole("heading", { name: "Comparable classic burger price" }),
		});
		await expect(priceCard.locator("ol > li")).toHaveCount(7);
		await expect(priceCard.getByRole("button", { name: "Griddle & Co.: SAR 41" })).toBeVisible();

		// Apply the third gap card ("Use this") and continue to Website
		const thirdGap = page.getByRole("article").filter({
			has: page.getByRole("heading", { name: /Complaints about slow delivery/ }),
		});
		const thirdGapToggle = thirdGap.getByRole("button", { name: "Use this" });
		await expect(thirdGapToggle).toHaveAttribute("aria-pressed", "false");
		await thirdGapToggle.click();
		await expect(thirdGapToggle).toHaveAttribute("aria-pressed", "true");

		await page.getByRole("button", { name: "Build website with these insights" }).click();
		await expect(page.getByRole("heading", { name: "Your website is ready", level: 1 })).toBeVisible();
		await expect(demoBadge).toBeVisible();

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(composer).toBeVisible();
		const websiteBox = await page.locator(".ob-work-content").boundingBox();
		const websiteComposerBox = await composer.boundingBox();
		expect(websiteBox).not.toBeNull();
		expect(websiteComposerBox).not.toBeNull();
		expect(websiteBox!.y + websiteBox!.height).toBeLessThanOrEqual(websiteComposerBox!.y);
		await expect(page.getByRole("log").getByText("Keep the menu simple")).toBeVisible();
		await expect(track).toBeInViewport({ ratio: 1 });
		await page.setViewportSize({ width: 1440, height: 900 });

		// Applied gap card shows up in the website frame
		await expect(page.locator('[data-applied-gap="gap-speed"]')).toBeVisible();

		// Open a section's "why" note
		const heroTrigger = page.getByRole("button", { name: /Crisp smash burgers in Olaya District/ });
		await heroTrigger.click();
		await expect(heroTrigger).toHaveAttribute("aria-expanded", "true");
		await expect(page.getByText(/0 of 6 Olaya District competitors open after 01:00/)).toBeVisible();

		// Device and locale switches work
		const frame = page.locator('[data-slot="website-build-frame"]');
		await page.getByRole("radio", { name: "Phone", exact: true }).click();
		await expect(frame).toHaveAttribute("data-device", "mobile");
		await page.getByRole("radio", { name: "العربية", exact: true }).click();
		await expect(frame).toHaveAttribute("data-frame-locale", "ar");
		await expect(frame.locator('[lang="ar"][dir="rtl"]')).toBeVisible();

		// Continue to Menu kiosk and checkout to confirmation
		await page.getByRole("button", { name: "Try interactive menu" }).click();
		await expect(page.getByRole("heading", { name: "Night Griddle", level: 2 })).toBeVisible();
		await expect(demoBadge).toBeVisible();

		await page.setViewportSize({ width: 390, height: 844 });
		await page.getByRole("button", { name: "Place order" }).scrollIntoViewIfNeeded();
		await expect(track).toBeInViewport({ ratio: 1 });
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(track).toBeInViewport({ ratio: 1 });
		await page.getByRole("button", { name: "Place order" }).click();
		await expect(track).toBeInViewport({ ratio: 1 });
		await expect(page.getByText("Order confirmed")).toBeVisible();
		await expect(demoBadge).toBeVisible();
		await expect(track.getByRole("button", { name: "Launch" })).toHaveAttribute("aria-current", "step");
		await page.getByRole("button", { name: "Start new order" }).click();
		await expect(track.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-current", "step");
		await expect(page.getByRole("button", { name: "Place order" })).toBeVisible();
	});

	test("walks the honest fallback path to Café", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/templates/onboarding?locale=en&theme=light&frame=true");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

		const composer = page.getByRole("textbox", { name: "Message Petra" });
		await composer.fill("Syrian restaurant");
		await page.getByRole("button", { name: "Send" }).click();

		await expect(page.getByText(/three complete sample menus/i)).toBeVisible();
		await page.getByRole("button", { name: /^Café/ }).click();
		await page.getByRole("button", { name: "Cedar Quarter · open from 6 am" }).click();
		await page.getByRole("button", { name: "Mid-range (SAR 20–24)" }).click();

		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(page.getByRole("heading", { name: "Cedar Quarter café market research", level: 1 })).toBeVisible();
		await expect(page.locator("[data-onboarding-topbar]").getByText("Demo data", { exact: true })).toBeVisible();
	});
});

test("navigates the studio and orders from both voice controls", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/templates/onboarding?locale=en&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const nav = page.locator(".ob-topbar nav");
	await expect(nav.locator('[data-crop="bust"]')).toHaveCount(5);
	await nav.getByRole("button", { name: "Website" }).press("Enter");
	await page.getByRole("button", { name: "Full page" }).click();
	await page.getByRole("button", { name: "Back to split" }).click();
	await nav.getByRole("button", { name: "Menu" }).click();
	await page.getByRole("button", { name: "Expand preview" }).click();
	await expect(page.locator(".ob-petra-dock")).toBeHidden();
	await page.getByRole("button", { name: "Simulate voice order" }).click();
	await expect(page.locator("output")).toHaveText("Add Classic Smash");
	await page.getByRole("button", { name: "Keyboard" }).click();
	const input = page.getByRole("textbox", { name: "Type order" });
	await input.fill("Add a Nashville Crispy");
	await input.press("Enter");
	await expect(page.locator(".ob-kiosk__order-list")).toContainText("Nashville Crispy");
	await page.getByRole("button", { name: "Ask Petra" }).click();
	await expect(page.getByRole("textbox", { name: "Message Petra" })).toBeFocused();
	await expect(page.locator(".ob-kiosk__order-list")).toContainText("Nashville Crispy");
});
for (const locale of ["en", "ar"]) {
	test(`mirrors the Petra rail and stacks on mobile in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`/templates/onboarding?stage=menu&frame=true&locale=${locale}`);
		const workspace = page.locator(".ob-workspace");
		const rail = page.locator(".ob-petra-dock");
		expect((await workspace.boundingBox())!.x < (await rail.boundingBox())!.x).toBe(locale === "en");
		await page.setViewportSize({ width: 390, height: 844 });
		expect((await workspace.boundingBox())!.y).toBeLessThan((await rail.boundingBox())!.y);
		for (const target of [workspace, rail, page.locator(".ob-stage-content"), page.locator(".ob-topbar")]) {
			expect(await target.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		}
	});
}
for (const viewport of [
	{ width: 1440, height: 900 },
	{ width: 390, height: 844 },
]) {
	test(`shows launch pickup details and dialog close at ${viewport.width}`, async ({ page }) => {
		await page.setViewportSize(viewport);
		await page.goto("/templates/onboarding?stage=launch&locale=en&theme=light");
		await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
		const pickup = "Estimated pickup in 12 minutes · Olaya counter";
		await expect(page.frameLocator(".stage-frame").getByText(pickup)).toBeInViewport({ ratio: 1 });
		await page.getByRole("button", { name: "View", exact: true }).click();
		await page.getByRole("button", { name: "Expand", exact: true }).click();
		const dialog = page.locator(".sl-expand-dialog");
		await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeInViewport({ ratio: 1 });
		await expect(dialog.frameLocator("iframe").getByText(pickup)).toBeInViewport({ ratio: 1 });
		await expect(dialog.frameLocator("iframe").locator(".ob-kiosk__receipt-head")).toBeInViewport({ ratio: 1 });
	});
}
