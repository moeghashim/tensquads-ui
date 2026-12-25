import { expect, type Page, test } from "@playwright/test";
import { expectAccessible } from "./helpers/preview";
import { blockStreets } from "./helpers/streets";

test.beforeEach(async ({ page }) => {
	await blockStreets(page);
});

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

		const interviewComposer = page.getByRole("textbox", { name: "Message Petra" });
		await expect(interviewComposer).toHaveAttribute("placeholder", "Message Petra without interrupting…");
		// From Market on, the Petra bar under the work view is the one place to talk to Petra (D70).
		const composer = page.getByRole("textbox", { name: "Ask Petra" });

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
		await expect(interviewComposer).toHaveCount(0);

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(composer).toBeVisible();
		const conversation = page.getByRole("button", { name: "Conversation", exact: true });
		await conversation.click();
		const history = page.getByRole("log", { name: "Conversation with Petra" });
		await expect(
			history.getByText("Machu finished the market check. Pick the insights for your website, or ask me anything."),
		).toBeInViewport({ ratio: 1 });
		await conversation.click();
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

		// Select a competitor on the map and confirm DataTable & card follow
		const mapRegion = page.getByRole("region", { name: /Olaya District/ });
		const table = page.getByRole("table", { name: "District burger competitors" });
		const pin2 = mapRegion.getByRole("button", { name: "2, Olaya Smash House" });
		await pin2.click();
		await expect(pin2).toHaveAttribute("aria-pressed", "true");
		await expect(table.getByRole("row", { name: /Olaya Smash House/ })).toHaveAttribute("aria-selected", "true");
		await expect(mapRegion.getByText("Olaya Smash Stack · SAR 38")).toBeVisible();

		// Select a competitor from DataTable and confirm the map & card follow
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
		await page.getByRole("button", { name: "As Sulaymaniyah · open from 6 am" }).click();
		await page.getByRole("button", { name: "Mid-range (SAR 20–24)" }).click();

		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(page.getByRole("heading", { name: "As Sulaymaniyah café market research", level: 1 })).toBeVisible();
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
	await expect(page.getByRole("region", { name: "Build status" })).toBeHidden();
	await expect(page.getByRole("textbox", { name: "Ask Petra" })).toBeHidden();
	await expectAccessible(page);
	await page.getByRole("button", { name: "Simulate voice order" }).click();
	await expect(page.locator("output")).toHaveText("Add Classic Smash");
	await page.getByRole("button", { name: "Keyboard" }).click();
	const input = page.getByRole("textbox", { name: "Type order" });
	await input.fill("Add a Nashville Crispy");
	await input.press("Enter");
	await expect(page.locator(".ob-kiosk__order-list")).toContainText("Nashville Crispy");
	await page.getByRole("button", { name: "Ask Petra" }).click();
	await expect(page.getByRole("textbox", { name: "Ask Petra" })).toBeFocused();
	await expect(page.locator(".ob-kiosk__order-list")).toContainText("Nashville Crispy");
});
for (const locale of ["en", "ar"]) {
	test(`mirrors the build status rail and stacks on mobile in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`/templates/onboarding?stage=menu&frame=true&locale=${locale}`);
		const workspace = page.locator(".ob-workspace");
		const rail = page.locator(".ob-rail");
		expect((await workspace.boundingBox())!.x < (await rail.boundingBox())!.x).toBe(locale === "en");
		await page.setViewportSize({ width: 390, height: 844 });
		await expect(rail).toBeHidden();
		const strip = page.locator(".ob-status-strip");
		const bar = page.locator(".ob-petra-bar");
		const content = page.locator(".ob-stage-content");
		expect((await strip.boundingBox())!.y).toBeLessThan((await content.boundingBox())!.y);
		const contentBox = (await content.boundingBox())!;
		expect(contentBox.y + contentBox.height).toBeLessThanOrEqual((await bar.boundingBox())!.y);
		for (const target of [workspace, strip, bar, content, page.locator(".ob-topbar")]) {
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
		if (viewport.width === 390) {
			// The receipt buttons wrap to two rows instead of cutting the label.
			const publish = page.frameLocator(".stage-frame").getByRole("button", { name: "Publish store with Petra" });
			expect(await publish.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		}
		await page.getByRole("button", { name: "View", exact: true }).click();
		await page.getByRole("button", { name: "Expand", exact: true }).click();
		const dialog = page.locator(".sl-expand-dialog");
		await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeInViewport({ ratio: 1 });
		await expect(dialog.frameLocator("iframe").getByText(pickup)).toBeInViewport({ ratio: 1 });
		await expect(dialog.frameLocator("iframe").locator(".ob-kiosk__receipt-head")).toBeInViewport({ ratio: 1 });
	});
}

async function openOnboarding(page: Page, query = "") {
	await page.goto(`/templates/onboarding?locale=en&theme=light&frame=true${query}`);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

async function answerInterview(page: Page) {
	await page.getByRole("button", { name: "Late-night smash burgers" }).click();
	await page.getByRole("button", { name: "Olaya District · open till 3 am" }).click();
	await page.getByRole("button", { name: "Mid-range (SAR 32–36)" }).click();
}

/**
 * D33: one performer. Every running, looping squadmate animation (`ts-sm-*`) is inside the rail's Now card,
 * and the Now card has one.
 */
async function expectOnePerformer(page: Page) {
	// The deferred rail can still show the completed stage after the work view changes.
	await expect(page.locator('[data-slot="build-status-now"] .ts-squadmate[data-animated]')).toHaveCount(1);
	const loops = await page.evaluate(() =>
		document
			.getAnimations()
			.filter(
				(animation): animation is CSSAnimation =>
					animation instanceof CSSAnimation &&
					animation.animationName.startsWith("ts-sm-") &&
					animation.playState === "running" &&
					animation.effect?.getTiming().iterations === Infinity,
			)
			.map((animation) => {
				const target = (animation.effect as KeyframeEffect | null)?.target;
				return target instanceof Element && target.closest('[data-slot="build-status-now"]') !== null;
			}),
	);
	expect(loops.length).toBeGreaterThan(0);
	expect(loops.filter((inNow) => !inNow)).toHaveLength(0);
}

/** Pauses the page clock so the template's one timer per stage moves only when the test runs it. */
async function pauseClock(page: Page) {
	await page.clock.install({ time: new Date("2026-12-21T09:00:00Z") });
	await page.clock.pauseAt(new Date("2026-12-21T09:00:01Z"));
}

test.describe("onboarding build status rail (D70)", () => {
	const rail = (page: Page) => page.getByRole("region", { name: "Build status" });
	const now = (page: Page) => rail(page).getByRole("group", { name: "Now" });

	test("the rail is read-only, Petra has one text box and axe passes at every stage", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		for (const stage of ["idea", "market", "website", "menu", "launch"]) {
			await openOnboarding(page, `&stage=${stage}`);
			await expect(rail(page)).toBeVisible();
			await expect(rail(page).getByRole("textbox")).toHaveCount(0);
			await expect(rail(page).getByRole("button")).toHaveCount(0);
			const petra = page.getByRole("textbox", { name: /Petra/ });
			await expect(petra).toHaveCount(1);
			await expect(petra).toHaveAccessibleName(stage === "idea" ? "Message Petra" : "Ask Petra");
			await expectAccessible(page);
			if (stage === "website" || stage === "menu") {
				await page.getByRole("button", { name: "Full page" }).click();
				await expect(rail(page)).toBeHidden();
				await expect(page.getByRole("textbox", { name: /Petra/ })).toHaveCount(0);
				await expectAccessible(page);
				await page.getByRole("button", { name: "Ask Petra" }).click();
				await expect(page.getByRole("textbox", { name: "Ask Petra" })).toBeFocused();
				await expect(rail(page)).toBeVisible();
			}
		}
	});

	test("the Idea brief fills in the rail as Petra's answers arrive", async ({ page }) => {
		await openOnboarding(page);
		const brief = now(page).locator(".ob-brief-sheet");
		await expect(now(page).getByText("Petra is writing your brief")).toBeVisible();
		await expect(brief.locator('[data-state="waiting"]')).toContainText("Business");
		await page.getByRole("button", { name: "Late-night smash burgers" }).click();
		await expect(brief.locator('[data-state="filled"]')).toHaveText(["BusinessLate-night smash burgers"]);
		await expect(brief.locator('[data-state="waiting"]')).toContainText("Location and hours");
		await expect(now(page).getByText("1 of 3 answers")).toBeVisible();
		await page.getByRole("button", { name: "Olaya District · open till 3 am" }).click();
		await page.getByRole("button", { name: "Mid-range (SAR 32–36)" }).click();
		await expect(now(page).getByText("Petra has your brief")).toBeVisible();
		await expect(now(page).getByText("3 of 3 answers · ready for market research")).toBeVisible();
	});

	test("the Idea Done line shows the owner's typed answers", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await openOnboarding(page);
		const composer = page.getByRole("textbox", { name: "Message Petra" });
		for (const answer of ["Smash burgers", "Downtown until midnight", "SAR 40"]) {
			await composer.fill(answer);
			await page.getByRole("button", { name: "Send" }).click();
			await expect(composer).toHaveValue("");
		}
		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
		await expect(
			rail(page).locator('[data-slot="build-status-done"] [data-slot="build-status-row-detail"]'),
		).toHaveText("Smash burgers · Downtown until midnight · SAR 40");
	});

	test("the Market scene, the feed and the stat tiles reach done together", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openOnboarding(page);
		await answerInterview(page);
		await pauseClock(page);
		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(page.locator('[data-research-phase="live"]')).toBeVisible();
		// Only the squadmate in the Now card moves while the stage runs (D33).
		await expectOnePerformer(page);
		await expect(page.locator(".ts-squadmate[data-animated]")).toHaveCount(1);
		// The feed shows Machu's portrait, still (task 008).
		const feedMate = page.locator('.ob-research [data-slot="activity-feed-squadmate"] .ts-squadmate');
		const expectStillMachu = async (state: "waiting" | "running" | "done") => {
			await expect(feedMate).toHaveAttribute("data-state", state);
			await expect(feedMate.getByRole("img", { name: /Machu/ })).toBeVisible();
			expect(await feedMate.evaluate((mate) => mate.getAnimations({ subtree: true }).length)).toBe(0);
		};
		await expectStillMachu("waiting");
		expect(
			await page.evaluate(() =>
				[...document.querySelectorAll<HTMLElement>(".ob-topbar .ts-squadmate, .ob-research .ts-squadmate")].flatMap(
					(mate) => mate.getAnimations({ subtree: true }),
				),
			),
		).toHaveLength(0);
		const snapshot = () =>
			page.evaluate(() => {
				const feed = [...document.querySelectorAll(".ob-research li[data-state]")].map((item) =>
					item.getAttribute("data-state"),
				);
				return {
					title: document.querySelector('.ob-rail [data-slot="build-status-title"]')?.textContent,
					findings: document.querySelectorAll('.ob-rail [data-slot="search-activity-finding"]').length,
					landed: document.querySelectorAll('.ob-research [data-landed="true"]').length,
					feed,
					feedDone: feed.filter((state) => state === "done").length,
				};
			});
		let runningSteps = 0;
		let state = await snapshot();
		for (let step = 0; step < 200 && state.title !== "Machu finished the market check"; step += 1) {
			expect(state.findings).toBe(state.feedDone);
			// A tile's number lands when its finding's travel ends (D73). The travel runs on the real
			// animation timeline, not on the paused page clock, so a tile can only lag its finding.
			expect(state.landed).toBeLessThanOrEqual(state.feedDone);
			if (state.feed[runningSteps] === "running") {
				await expectStillMachu("running");
				await expectOnePerformer(page);
				runningSteps += 1;
			}
			await page.clock.runFor(100);
			state = await snapshot();
		}
		expect(runningSteps).toBe(4);
		await expect(page.locator('.ob-research [data-landed="true"]')).toHaveCount(4);
		expect(state).toMatchObject({ findings: 4, feed: ["done", "done", "done", "done"] });
		await expect(rail(page)).toHaveAttribute("data-complete", "");
		await expectStillMachu("done");
		expect(
			await rail(page).evaluate((root) =>
				root
					.getAnimations({ subtree: true })
					.filter((animation) => animation.effect?.getTiming().iterations === Infinity),
			),
		).toHaveLength(0);
		await page.clock.runFor(2000);
		await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
		await expect(rail(page).locator('[data-slot="search-activity-finding"]')).toHaveCount(4);
	});

	test("a finding travels from the rail to its stat tile, and the number lands when it arrives (D73)", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openOnboarding(page);
		await answerInterview(page);
		await pauseClock(page);
		const readCopies = await page.evaluateHandle(() => {
			const records: unknown[] = [];
			const observer = new MutationObserver((mutations) => {
				for (const mutation of mutations) {
					for (const node of mutation.addedNodes) {
						if (!(node instanceof HTMLElement && node.matches(".ob-finding-copy"))) continue;
						const tile = document.querySelector('.ob-research [data-slot="stat-tile"]');
						records.push({
							hidden: node.getAttribute("aria-hidden"),
							inert: node.inert,
							slot: node.getAttribute("data-slot"),
							landed: tile?.getAttribute("data-landed"),
							fits: document.documentElement.scrollWidth <= window.innerWidth,
						});
					}
				}
			});
			observer.observe(document.body, { childList: true, subtree: true });
			return () => {
				observer.disconnect();
				return records;
			};
		});
		await page.getByRole("button", { name: "Start market research" }).click();
		const chips = rail(page).locator('[data-slot="search-activity-finding"]');
		const tile = page.locator('.ob-research [data-slot="stat-tile"]').first();
		const copies = page.locator(".ob-finding-copy");
		await expect(tile).toHaveAttribute("data-landed", "false");
		for (let step = 0; step < 60 && (await chips.count()) === 0; step += 1) await page.clock.runFor(100);
		await expect(chips.first()).toBeVisible();
		await expect(tile).toHaveAttribute("data-landed", "true");
		await expect(copies).toHaveCount(0);
		expect(await readCopies.evaluate((read) => read())).toEqual([
			{ hidden: "true", inert: true, slot: null, landed: "false", fits: true },
		]);
		await expect(page.locator('.ob-research [data-landed="true"]')).toHaveCount(1);
	});

	test("the Website map and the frame show the same section in work", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await pauseClock(page);
		await openOnboarding(page, "&stage=website");
		const snapshot = () =>
			page.evaluate(() => {
				const ids = (selector: string) =>
					[...document.querySelectorAll(`${selector}[data-state="building"]`)].map((node) =>
						node.getAttribute("data-section-id"),
					);
				return {
					map: ids('.ob-rail [data-slot="site-build-map-chip"]'),
					frame: ids('.ob-website [data-slot="website-build-frame-section"]'),
					ready: Boolean(document.querySelector('[data-website-status="ready"]')),
				};
			});
		const seen = new Set<string>();
		let state = await snapshot();
		for (let step = 0; step < 200 && !state.ready; step += 1) {
			expect(state.map).toEqual(state.frame);
			for (const id of state.map) if (id) seen.add(id);
			await page.clock.runFor(100);
			state = await snapshot();
		}
		expect(state).toEqual({ map: [], frame: [], ready: true });
		expect([...seen]).toEqual(["hero", "story", "menu", "location"]);
		await expect(now(page).getByText("Angkor finished your website")).toBeVisible();
	});

	test("only the Now card squadmate moves while the website builds; Full page shows the frame's own steps", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openOnboarding(page, "&stage=website");
		await expect(
			page.locator('.ob-website [data-slot="website-build-frame-section"][data-state="building"]'),
		).toHaveCount(1);
		// The rail's map is the list of steps in the split layout, so the frame has no side list.
		await expect(page.locator('.ob-website [data-slot="website-build-frame-steps"]')).toHaveCount(0);
		await expectOnePerformer(page);
		await page.getByRole("button", { name: "Full page" }).click();
		await expect(rail(page)).toBeHidden();
		await expect(page.locator('.ob-website [data-slot="website-build-frame-steps"]')).toBeVisible();
	});

	test("the conversation opens above the Petra bar and closes with focus restored", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await openOnboarding(page, "&stage=market");
		const toggle = page.getByRole("button", { name: "Conversation", exact: true });
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
		await toggle.click();
		const log = page.getByRole("log", { name: "Conversation with Petra" });
		await expect(log).toBeVisible();
		const logBox = (await log.boundingBox())!;
		const input = page.getByRole("textbox", { name: "Ask Petra" });
		expect(logBox.y + logBox.height).toBeLessThanOrEqual((await input.boundingBox())!.y);
		await log.focus();
		await page.keyboard.press("Escape");
		await expect(log).toBeHidden();
		await expect(toggle).toBeFocused();
		await input.fill("Keep the colours calm");
		await input.press("Enter");
		await expect(toggle).toHaveAttribute("aria-expanded", "true");
		await expect(log.getByText("Keep the colours calm")).toBeVisible();
		await expect(input).toBeFocused();
	});

	test("the phone status strip opens the panel in a drawer", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openOnboarding(page, "&stage=market");
		await expect(rail(page)).toBeHidden();
		const strip = page.getByRole("button", { name: /^Build status · Step 2 of 5 · / });
		await strip.click();
		const sheet = page.getByRole("dialog", { name: "Build status" });
		await expect(sheet.getByRole("region", { name: "Build status" })).toBeVisible();
		await expect(sheet.getByRole("textbox")).toHaveCount(0);
		await expect(sheet.and(page.locator(":focus-within"))).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(sheet).toBeHidden();
		await expect(strip).toBeFocused();
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	});

	test("the rail folds into the status strip at 960 px and below, with no horizontal scroll", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		for (const stage of ["market", "website"]) {
			await openOnboarding(page, `&stage=${stage}`);
			for (const width of [390, 641, 768, 960, 961, 1024]) {
				await page.setViewportSize({ width, height: 900 });
				const strip = page.getByRole("button", { name: /^Build status · Step / });
				if (width <= 960) {
					await expect(rail(page)).toBeHidden();
					await expect(strip).toBeVisible();
				} else {
					await expect(rail(page)).toBeVisible();
					await expect(strip).toBeHidden();
				}
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			}
		}
		await page.setViewportSize({ width: 768, height: 900 });
		await page.getByRole("button", { name: /^Build status · Step / }).click();
		const sheet = page.getByRole("dialog", { name: "Build status" });
		await expect(sheet.getByRole("region", { name: "Build status" })).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(sheet).toBeHidden();
	});

	test("reduced motion opens the report at once and the rail shows the finished search with no loop", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openOnboarding(page);
		await answerInterview(page);
		await page.getByRole("button", { name: "Start market research" }).click();
		await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
		await expect(now(page).getByText("Machu finished the market check")).toBeVisible();
		await expect(rail(page).locator('[data-slot="search-activity-finding"]')).toHaveCount(4);
		expect(
			await rail(page).evaluate((root) =>
				root
					.getAnimations({ subtree: true })
					.filter((animation) => animation.effect?.getTiming().iterations === Infinity),
			),
		).toHaveLength(0);
	});
});

test("quick stage changes end at the last stage, stay usable and leave no transition name (D75)", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/templates/onboarding?locale=en&theme=light&frame=true");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const nav = page.locator(".ob-topbar nav");
	const shell = page.locator(".ob-shell");
	await nav.getByRole("button", { name: "Website" }).click();
	await nav.getByRole("button", { name: "Idea" }).click();
	await nav.getByRole("button", { name: "Menu" }).click();
	// A press on a part that is still moving reaches its control.
	const ask = page.getByRole("textbox", { name: "Ask Petra" });
	await ask.click();
	await expect(ask).toBeFocused();
	await expect(shell).toHaveAttribute("data-onboarding-stage", "menu");
	await expect(nav.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-current", "step");
	await expect(page.locator("[style*='view-transition-name']")).toHaveCount(0);
	await expect(page.locator("html")).not.toHaveAttribute("data-ob-transition");
	await expect(shell).not.toHaveAttribute("data-ob-arrive");
});

test("the end of the work is confirmed, Next becomes the main action and the table shows every column", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/templates/onboarding?locale=en&theme=light&frame=true&stage=market");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const work = page.locator(".ob-work-content");
	await expect(work.getByText("Research complete")).toBeVisible();
	await expect(page.getByRole("button", { name: "Next · Website" })).toHaveAttribute("data-next", "ready");
	const send = page.getByRole("button", { name: "Send", exact: true });
	const ask = page.getByRole("textbox", { name: "Ask Petra" });
	await expect(send).toBeEnabled();
	await expect(send).toHaveAttribute("data-ready", "false");
	await ask.fill("   ");
	await expect(send).toHaveAttribute("data-ready", "false");
	await ask.fill("What stands out?");
	await expect(send).toHaveAttribute("data-ready", "true");
	const primary = page.locator(".ob-petra-bar .ts-button--solid");
	await expect(primary).toHaveAccessibleName("Next · Website");
	await ask.clear();
	await expect(send).toHaveAttribute("data-ready", "false");
	const table = page.locator(".ob-table-scroll");
	await expect(table.getByRole("columnheader")).toHaveCount(5);
	const scroller = table.locator(".ts-data-table__scroll");
	expect(await scroller.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
	await page.getByRole("button", { name: "Next · Website" }).click();
	await expect(page.locator(".ob-tools").getByText("Website ready")).toBeVisible();
	await expect(page.getByRole("button", { name: "Next · Menu" })).toHaveAttribute("data-next", "ready");
	await expect(send).toHaveAttribute("data-ready", "false");
	await ask.fill("What can I change?");
	await expect(primary).toHaveAccessibleName("Next · Menu");
	await send.click();
	await expect(ask).toHaveValue("");
});

test("the report shows the district map on a plain ground, and a filter keeps the map", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openOnboarding(page, "&stage=market");
	const map = page.getByRole("region", { name: "Map of competitors in Olaya District" });
	const pins = map.locator('[data-slot="area-map-pin"]');
	await map.scrollIntoViewIfNeeded();
	await expect(map).toHaveAttribute("data-streets", "plain");
	await expect(map).toHaveAttribute("data-motion", "play");
	await expect(pins).toHaveCount(6);
	await expect(map.getByRole("status")).toHaveText("Olaya District, 2 km");
	await page.getByRole("radio", { name: "Budget", exact: true }).click();
	await expect(pins).toHaveCount(2);
	await expect(map).toHaveAttribute("data-motion", "play");
	await page.getByRole("radio", { name: "All prices", exact: true }).click();
	await expect(pins).toHaveCount(6);
	await expectAccessible(page);
});
