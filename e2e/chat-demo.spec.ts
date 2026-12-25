import { expect, type Locator, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, expectThemeFocusRing, openPreview } from "./helpers/preview";
import { blockStreets } from "./helpers/streets";

test.beforeEach(async ({ page }) => {
	await blockStreets(page);
});

const enState = {
	locale: "en" as const,
	direction: "ltr" as const,
	theme: "light" as const,
	store: "Northstar Goods",
	storeLabel: "Store name",
	emailLabel: "Email me when done",
	frequency: "Monthly",
	weekly: "Weekly",
	monthly: "Monthly",
	approve: "Approve plan",
	action: "Approve plan",
	followup: "Plan approved for Northstar Goods. I will send Monthly updates. Email notifications are off.",
	freeReply: "This site has no live model. The chat demo uses a scripted reply.",
};

test("chat demo submits inline form and uses its values", async ({ page }) => {
	const state = enState;
	await openPreview(page, state, "/chat");
	await expect(page.getByRole("textbox", { name: state.storeLabel })).toBeVisible();
	await expect(page.getByRole("button", { name: state.approve })).toBeVisible();
	const form = page.locator(".ts-form");
	const formWidth = (await form.boundingBox())?.width ?? 0;
	const submitWidth = (await page.getByRole("button", { name: state.approve }).boundingBox())?.width ?? formWidth;
	const segmentWidth = (await form.locator("[data-slot='segmented-control']").boundingBox())?.width ?? formWidth;
	expect(submitWidth).toBeLessThan(formWidth);
	expect(segmentWidth).toBeLessThan(formWidth);
	const steps = page.locator(".chat-demo__steps");
	await expect(steps.locator(".ts-chat__step")).toHaveCount(3);
	await expect(steps.locator(".ts-chat__response-id")).toHaveText(["orders-204", "website-318", "master-421"]);
	await expect(page.locator(".chat-demo__header")).toContainText("Petra");
	await expect(page.locator(".chat-demo__plan > header")).toContainText("OpenUI");
	await expect(page.locator(".chat-guide li")).toHaveCount(6);
	await expect(page.locator(".chat-demo__suggestions button")).toHaveCount(4);
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await expect
			.poll(() =>
				page
					.locator(".ts-chat__user-message")
					.first()
					.evaluate((message) => {
						const log = message.closest(".ts-chat__log");
						return !!log && message.getBoundingClientRect().top >= log.getBoundingClientRect().top;
					}),
			)
			.toBe(true);
	}

	const field = page.getByRole("textbox", { name: state.storeLabel });
	const email = page.getByRole("switch", { name: state.emailLabel });
	const monthly = page.getByRole("radio", { name: state.monthly, exact: true });
	await field.fill(state.store);
	await email.click();
	await monthly.click();
	await page.getByRole("button", { name: state.approve }).click();

	await expect(page.getByText(state.followup, { exact: false })).toBeVisible();
	await expect(page.locator(".ts-chat__user-message").last()).toHaveText(state.action);
	await expect(field).toBeDisabled();
	await expect(email).toBeDisabled();
	await expect(monthly).toBeDisabled();
	await expect(monthly).toBeChecked();
	await expect(email).not.toBeChecked();
	await expect(page.getByRole("button", { name: "Send", exact: true })).toBeVisible();
	await expectNoHorizontalScroll(page);
	await expect(page.locator(".chat-demo__scripted")).toBeHidden();
	await expectAccessible(page);
});

test("chat replay stays in its reserved panel and typed messages get the local scripted reply", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	const surface = page.locator(".chat-demo__surface");
	const initialBounds = await surface.boundingBox();
	const replay = page.getByRole("button", { name: "Replay", exact: true });
	await expect(replay).toHaveCount(1);
	await replay.click();
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();
	expect(await surface.boundingBox()).toMatchObject({ height: initialBounds?.height });
	const current = page.locator('.chat-guide [aria-current="step"]');
	await expect(current).toHaveAttribute("data-part", "plan");
	const message = page.getByRole("textbox", { name: "Try a message" });
	await message.fill("Can you connect inventory?");
	await page.getByRole("button", { name: "Send", exact: true }).click();
	await expect(page.locator(".ts-chat__log").getByText(enState.freeReply)).toBeVisible();
	await expect(current).toHaveAttribute("data-part", "reply");
	await expect(page.locator('[data-part-target="reply"]')).toContainText(enState.freeReply);
});

test("stopping chat keeps the guide on rendered content", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	const approve = page.getByRole("button", { name: "Approve plan" });
	await expect(approve).toBeVisible();
	await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
	await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
	const current = page.locator('.chat-guide [aria-current="step"]');
	const chip = page.locator('.chat-guide-mobile [aria-current="step"]');
	const target = page.locator('[data-part-target="reply"]');
	const stop = page.getByRole("button", { name: "Stop", exact: true });
	await approve.click();
	const stepsTarget = page.locator('[data-part-target="steps"]');
	await expect(stepsTarget).toHaveCount(1);
	await expect(stepsTarget.getByRole("status")).toHaveText("Working");
	await expect(current).toHaveAttribute("data-part", "steps");
	await expect(chip).toHaveAttribute("data-guide-chip", "steps");
	await stop.click();
	await expect(stepsTarget).toHaveCount(1);
	await expect(stepsTarget).toContainText("orders-204");
	await expect(current).toHaveAttribute("data-part", "plan");
	await expect(chip).toHaveAttribute("data-guide-chip", "plan");
	await expect(target).toContainText("Approve plan");
	await expect(target.locator('[data-pin="reply"]')).toHaveCount(1);
	await page.getByRole("button", { name: "Replay", exact: true }).click();
	await stop.click();
	await expect(target).toHaveCount(0);
	await expect(current).toHaveAttribute("data-part", "composer");
	await expect(chip).toHaveAttribute("data-guide-chip", "composer");
});

test("a removed working pin releases its guide highlight", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	const approve = page.getByRole("button", { name: "Approve plan" });
	await expect(approve).toBeVisible();
	await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
	await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
	await approve.click();
	const pin = page.locator('[data-part-target="steps"] [data-pin="steps"]');
	await pin.focus();
	await expect(pin).toBeFocused();
	await page.clock.runFor(1000);
	await expect(page.locator('.chat-guide [data-active="true"]')).toHaveAttribute("data-part", "reply");
	await expect(page.locator('.chat-guide-mobile [data-active="true"]')).toHaveAttribute("data-guide-chip", "reply");
});

test("chat reduced motion presents the completed fixture", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enState, "/chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();
});

for (const store of ["$$ Deals", "A **B**", "{frequency} {email}", "[shop](https://example.com) `sale` \\ end"]) {
	test(`chat approval preserves literal store name ${store}`, async ({ page }) => {
		await openPreview(page, enState, "/chat");
		await page.getByRole("textbox", { name: enState.storeLabel }).fill(store);
		await page.getByRole("button", { name: enState.approve }).click();
		const followup = page.locator(".ts-chat-reply__markdown").last();
		await expect(followup).toHaveText(
			`Plan approved for ${store}. I will send Weekly updates. Email notifications are on.`,
		);
		await expect(followup.locator("a, code")).toHaveCount(0);
	});
}

test("chat approval with an empty store name shows no markdown markers", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	await page.getByRole("textbox", { name: enState.storeLabel }).fill("   ");
	await page.getByRole("button", { name: enState.approve }).click();
	const followup = page.locator(".ts-chat-reply__markdown").last();
	await expect(followup).toHaveText(
		"Plan approved for your store. I will send Weekly updates. Email notifications are on.",
	);
	await expect(followup.locator("strong")).toHaveCount(3);
});

test("repeated opening requests keep one scripted opening", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	const field = page.getByRole("textbox", { name: enState.storeLabel });
	await field.fill(enState.store);
	const opening = "Set up a store for me";
	const composer = page.getByRole("textbox", { name: "Try a message" });
	for (let count = 1; count <= 2; count += 1) {
		await composer.fill(opening);
		await page.getByRole("button", { name: "Send", exact: true }).click();
		await expect(page.locator(".ts-chat-reply").getByText(enState.freeReply, { exact: true })).toHaveCount(count);
		await expect(page.locator(".ts-chat__user-message")).toHaveCount(count + 1);
		await expect(page.locator(".chat-demo__steps")).toHaveCount(1);
		await expect(field).toHaveValue(enState.store);
	}
	await page.getByRole("button", { name: enState.approve }).click();
	await expect(field).toBeDisabled();
	await page.locator(".chat-hero").getByRole("button", { name: "Replay", exact: true }).click();
	await expect(page.getByRole("button", { name: enState.approve })).toBeEnabled();
	await expect(page.locator(".chat-demo__steps")).toHaveCount(1);
	await expect(page.locator(".ts-chat__user-message")).toHaveCount(1);
});

test("chat guide and pins link bidirectionally on hover, focus, and keyboard", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await expectThemeFocusRing(page, "light");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

	await expect(page.locator(".chat-pin")).toHaveText(["1", "2", "3", "4", "5", "6"]);
	const guide = page.getByRole("complementary", { name: "In this screen" });
	const plan = guide.getByRole("link", { name: "OpenUI block" });

	await guide.getByRole("link", { name: "ChatReply" }).hover();
	await expect(page.locator(".chat-demo__turn--opening")).toHaveAttribute("data-highlighted", "true");
	await expect(page.locator('.chat-pin[data-pin="reply"]')).toHaveAttribute("data-active", "true");

	await plan.hover();
	await expect(page.locator(".chat-demo__plan")).toHaveAttribute("data-highlighted", "true");
	await expect(page.locator('.chat-pin[data-pin="plan"]')).toHaveAttribute("data-active", "true");

	await guide.getByRole("link", { name: "Step rows" }).focus();
	await expect(page.locator(".chat-demo__steps")).toHaveAttribute("data-highlighted", "true");
	await expect(page.locator('.chat-pin[data-pin="steps"]')).toHaveAttribute("data-active", "true");

	const stepsPin = page.locator('.chat-pin[data-pin="steps"]');
	await stepsPin.focus();
	await expect(guide.locator('[data-part="steps"]')).toHaveAttribute("data-active", "true");
	await expect(page.locator(".chat-demo__steps")).toHaveAttribute("data-highlighted", "true");
	await stepsPin.click();
	await expect(stepsPin).toHaveAttribute("aria-pressed", "true");
	await expect(guide.locator('[aria-current="step"]')).toHaveAttribute("data-part", "plan");
	await expect(page.locator('.chat-guide-mobile [aria-current="step"]')).toHaveAttribute("data-guide-chip", "plan");
	await page.keyboard.press("Escape");
	await expect(stepsPin).toHaveAttribute("aria-pressed", "false");

	await plan.click();
	await expect(page).toHaveURL(/\/components\/Form\?locale=en&dir=ltr&theme=light$/);
});

test("chat 1440x900 layout shows hero controls, reply, plan, approval actions, and pinned composer above the fold", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

	const hero = page.locator(".chat-hero");
	await expect(hero.locator(".chat-hero__pill")).toHaveText("Scripted demo · no live model");
	await expect(hero.getByRole("radiogroup", { name: "Language" })).toBeVisible();
	await expect(hero.getByRole("radiogroup", { name: "Theme" })).toBeVisible();
	await expect(hero.getByRole("button", { name: "Replay", exact: true })).toBeVisible();

	const surfaceBox = await page.locator(".chat-demo__surface").boundingBox();
	const proseBox = await page.locator(".chat-demo__turn--opening .ts-chat-reply__markdown").boundingBox();
	const planBox = await page.locator(".chat-demo__plan").boundingBox();
	const approveBox = await page.getByRole("button", { name: "Approve plan" }).boundingBox();
	const sendBackBox = await page.getByRole("button", { name: "Send back" }).boundingBox();
	const composerBox = await page.locator(".chat-demo__compose").boundingBox();

	expect(surfaceBox).not.toBeNull();
	expect(proseBox).not.toBeNull();
	expect(planBox).not.toBeNull();
	expect(approveBox).not.toBeNull();
	expect(sendBackBox).not.toBeNull();
	expect(composerBox).not.toBeNull();

	expect(proseBox!.y).toBeGreaterThanOrEqual(surfaceBox!.y);
	expect(planBox!.y + planBox!.height).toBeLessThanOrEqual(composerBox!.y + 2);
	expect(approveBox!.y + approveBox!.height).toBeLessThanOrEqual(900);
	expect(sendBackBox!.y + sendBackBox!.height).toBeLessThanOrEqual(900);
	expect(composerBox!.y + composerBox!.height).toBeLessThanOrEqual(900);
});

test("chat Arabic uses Arabic-Indic numerals on pins and hero controls switch locale and theme", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await page.locator(".chat-hero").getByRole("radio", { name: "العربية" }).click();
	await expect(page.getByRole("button", { name: "اعتماد الخطة" })).toBeVisible();
	await expect(page.locator(".chat-hero__pill")).toHaveText("عرض معدّ مسبقًا · بلا نموذج مباشر");
	await expect(page.locator(".chat-pin")).toHaveText(["١", "٢", "٣", "٤", "٥", "٦"]);

	await page.locator(".chat-hero").getByRole("radio", { name: "داكنة" }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

	await page.locator(".chat-hero").getByRole("radio", { name: "EN" }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("chat 390px view shows chip row guide, keeps pins visible, and has no horizontal overflow", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

	await expect(page.locator(".chat-guide")).toBeHidden();
	const mobileGuide = page.locator(".chat-guide-mobile");
	await expect(mobileGuide).toBeVisible();
	await expect(mobileGuide.locator(".chat-guide-chip")).toHaveCount(6);
	await expect(page.locator(".chat-pin")).toHaveCount(6);
	for (let i = 0; i < 6; i++) {
		await expect(page.locator(".chat-pin").nth(i)).toBeVisible();
	}

	await mobileGuide.locator('.chat-guide-chip[data-guide-chip="plan"]').click();
	const detail = mobileGuide.locator('[data-mobile-detail="true"]');
	await expect(detail).toBeVisible();
	await expect(detail.getByRole("link", { name: "OpenUI block" })).toBeVisible();
	await mobileGuide.getByRole("button", { name: "Close details" }).click();
	await expect(detail).toBeHidden();

	await expectNoHorizontalScroll(page);
	await expectAccessible(page);
});

test("chat latest interaction selects the part with hover and focus fallbacks", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	await expect(page.getByRole("button", { name: enState.approve })).toBeVisible();
	for (const surface of ["pins", "desktop", "mobile"]) {
		await page.setViewportSize({ width: surface === "mobile" ? 390 : 1440, height: 900 });
		const control = (id: string) =>
			surface === "pins"
				? page.locator(`.chat-pin[data-pin="${id}"]`)
				: surface === "desktop"
					? page.locator(`.chat-guide__item[data-part="${id}"] a`).first()
					: page.locator(`.chat-guide-chip[data-guide-chip="${id}"]`);
		const plan = control("plan");
		const steps = control("steps");
		const expectSelected = async (id: "plan" | "steps") => {
			await expect(page.locator('.chat-pin[data-active="true"]')).toHaveCount(1);
			await expect(page.locator('.chat-pin[data-active="true"]')).toHaveAttribute("data-pin", id);
			await expect(page.locator(`.chat-guide__item[data-part="${id}"]`)).toHaveAttribute("data-active", "true");
			await expect(page.locator(`.chat-guide-chip[data-guide-chip="${id}"]`)).toHaveAttribute("data-active", "true");
			if (id === "plan") {
				await expect(page.locator(".chat-demo__plan")).toHaveAttribute("data-highlighted", "true");
				await expect(page.locator(".chat-demo__steps")).not.toHaveAttribute("data-highlighted", "true");
			} else {
				await expect(page.locator(".chat-demo__steps")).toHaveAttribute("data-highlighted", "true");
				await expect(page.locator(".chat-demo__plan")).not.toHaveAttribute("data-highlighted", "true");
			}
		};

		await plan.hover();
		await steps.focus();
		await expectSelected("steps");
		await steps.evaluate((element) => element.blur());
		await expectSelected("plan");
		await steps.focus();
		await page.mouse.move(0, 0);
		await expectSelected("steps");
		await plan.hover();
		await expectSelected("plan");
		await page.mouse.move(0, 0);
		await expectSelected("steps");

		if (surface !== "desktop") {
			await steps.click();
			await plan.hover();
			await plan.focus();
			await expectSelected("steps");
			await page.keyboard.press("Escape");
		}
		await plan.evaluate((element) => element.blur());
		await steps.evaluate((element) => element.blur());
		await page.mouse.move(0, 0);
		await expect(page.locator('.chat-pin[data-active="true"]')).toHaveCount(0);
	}
});

test("chat mobile chips synchronize hover, focus, and click locks", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openPreview(page, enState, "/chat");
	await expect(page.getByRole("button", { name: enState.approve })).toBeVisible();
	const guide = page.locator(".chat-guide-mobile");
	const replay = page.locator(".chat-hero").getByRole("button", { name: "Replay", exact: true });
	const regions: Record<string, { selector: string; attr: string }> = {
		reply: { selector: ".chat-demo__turn--opening", attr: "data-highlighted" },
		steps: { selector: ".chat-demo__steps", attr: "data-highlighted" },
		plan: { selector: ".chat-demo__plan", attr: "data-highlighted" },
		fields: { selector: ".chat-demo__plan", attr: "data-fields-highlighted" },
		approval: { selector: ".chat-demo__plan", attr: "data-approval-highlighted" },
		composer: { selector: ".chat-demo__compose", attr: "data-highlighted" },
	};
	for (const [id, { selector, attr }] of Object.entries(regions)) {
		const chip = guide.locator(`[data-guide-chip="${id}"]`);
		const pin = page.locator(`.chat-pin[data-pin="${id}"]`);
		const region = page.locator(selector).first();
		await chip.focus();
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(region).toHaveAttribute(attr, "true");
		await expect(chip).toHaveAttribute("aria-pressed", "false");
		await replay.focus();
		await expect(pin).not.toHaveAttribute("data-active", "true");
		await expect(region).not.toHaveAttribute(attr, "true");

		await chip.hover();
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(region).toHaveAttribute(attr, "true");
		await page.mouse.move(0, 0);
		await expect(pin).not.toHaveAttribute("data-active", "true");
		await expect(region).not.toHaveAttribute(attr, "true");

		await chip.focus();
		await chip.hover();
		await page.mouse.move(0, 0);
		await expect(chip).toBeFocused();
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(region).toHaveAttribute(attr, "true");
		await chip.hover();
		await chip.evaluate((element) => element.blur());
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(region).toHaveAttribute(attr, "true");
		await page.mouse.move(0, 0);
		await expect(pin).not.toHaveAttribute("data-active", "true");
		await chip.focus();
		await page.keyboard.press("Escape");
		await expect(pin).not.toHaveAttribute("data-active", "true");
		await chip.click();
		await expect(chip).toHaveAttribute("aria-pressed", "true");
		await page.mouse.move(0, 0);
		await replay.focus();
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(region).toHaveAttribute(attr, "true");
		await expect(guide.locator('[data-mobile-detail="true"]')).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(chip).toHaveAttribute("aria-pressed", "false");
		await expect(pin).not.toHaveAttribute("data-active", "true");
		await expect(region).not.toHaveAttribute(attr, "true");
		await expect(guide.locator('[data-mobile-detail="true"]')).toHaveCount(0);
	}

	await page.setViewportSize({ width: 1440, height: 900 });
	for (const [id, { selector, attr }] of Object.entries(regions)) {
		const pin = page.locator(`.chat-pin[data-pin="${id}"]`);
		const region = page.locator(selector).first();
		const link = page.locator(`.chat-guide__item[data-part="${id}"] a`).first();
		for (const control of [pin, link]) {
			await control.focus();
			await control.hover();
			await page.mouse.move(0, 0);
			await expect(control).toBeFocused();
			await expect(pin).toHaveAttribute("data-active", "true");
			await expect(region).toHaveAttribute(attr, "true");
			await control.hover();
			await control.evaluate((element) => element.blur());
			await expect(pin).toHaveAttribute("data-active", "true");
			await expect(region).toHaveAttribute(attr, "true");
			await page.mouse.move(0, 0);
			await expect(pin).not.toHaveAttribute("data-active", "true");
			await expect(region).not.toHaveAttribute(attr, "true");
		}
	}
});

test("chat suggestions fill the composer and Send back locks the plan", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	const sendBack = page.getByRole("button", { name: "Send back" });
	await sendBack.click();
	await expect(page.getByText("The plan is back for revision. Share what should change.")).toBeVisible();
	await expect(page.locator(".ts-chat__user-message").last()).toHaveText("Send back");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeDisabled();
	await page.getByRole("button", { name: "Add a returns policy" }).click();
	const field = page.getByRole("textbox", { name: "Try a message" });
	await expect(field).toHaveValue("Add a returns policy");
	await expect(field).toBeFocused();
});

test("chat draws the competitors on a map and answers its follow-ups", async ({ page }) => {
	await openPreview(page, enState, "/chat");
	await expect(page.getByRole("button", { name: enState.approve })).toBeVisible();
	const composer = page.getByRole("textbox", { name: "Try a message" });
	const send = page.getByRole("button", { name: "Send", exact: true });
	const ask = async (question: string) => {
		await page.getByRole("button", { name: question, exact: true }).click();
		await expect(composer).toHaveValue(question);
		await send.click();
	};

	await ask("Who are my competitors nearby?");
	const all = page.getByRole("region", { name: "Competitors near your spot" });
	await expect(all.locator('[data-slot="area-map-pin"]')).toHaveCount(6);
	await expect(all.getByRole("button", { name: "1, Griddle & Co." })).toHaveAttribute("aria-pressed", "true");
	await expect(page.getByText("Sample competitors", { exact: true })).toHaveCount(1);
	await expect(page.getByRole("button", { name: "Who are my competitors nearby?" })).toHaveCount(0);

	await ask("Only the ones open after midnight");
	const late = page.getByRole("region", { name: "Competitors open after midnight" });
	await expect(late.locator('[data-slot="area-map-pin"][data-dimmed]')).toHaveCount(2);
	await expect(late.getByRole("button", { name: "3, Stack & Bun, dimmed" })).toBeVisible();

	await ask("Where is the gap?");
	const gap = page.getByRole("region", { name: "The gap near your spot" });
	await expect(gap.locator('[data-slot="area-map-gap"]')).toHaveText("Gap");
	await expect(page.locator(".ts-chat__log").getByText("The east side.", { exact: false })).toBeVisible();
	await expect(page.getByText("Sample competitors", { exact: true })).toHaveCount(3);
	await page.setViewportSize({ width: 390, height: 844 });
	await expectNoHorizontalScroll(page);
	await expectAccessible(page);
});

async function computedContrastRatio(locator: Locator) {
	return locator.evaluate((element) => {
		const parseRgb = (value: string): [number, number, number, number] => {
			const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
			if (!match) return [0, 0, 0, 0];
			return [Number(match[1]), Number(match[2]), Number(match[3]), match[4] === undefined ? 1 : Number(match[4])];
		};
		const blend = (
			fg: [number, number, number],
			bg: [number, number, number],
			alpha: number,
		): [number, number, number] => [
			fg[0] * alpha + bg[0] * (1 - alpha),
			fg[1] * alpha + bg[1] * (1 - alpha),
			fg[2] * alpha + bg[2] * (1 - alpha),
		];
		const luminance = ([r, g, b]: [number, number, number]) => {
			const channel = (c: number) => {
				const s = c / 255;
				return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			};
			return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
		};
		const layers: [number, number, number, number][] = [];
		let current: Element | null = element;
		while (current) {
			const bg = parseRgb(getComputedStyle(current).backgroundColor);
			if (bg[3] > 0) layers.push(bg);
			current = current.parentElement;
		}
		let effectiveBg: [number, number, number] = [255, 255, 255];
		for (let i = layers.length - 1; i >= 0; i -= 1) {
			const layer = layers[i]!;
			effectiveBg = blend([layer[0], layer[1], layer[2]], effectiveBg, layer[3]);
		}
		const style = getComputedStyle(element);
		const fg = parseRgb(style.color);
		const effectiveFg = blend([fg[0], fg[1], fg[2]], effectiveBg, fg[3]);
		const l1 = luminance(effectiveFg);
		const l2 = luminance(effectiveBg);
		const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
		return {
			ratio: Number(ratio.toFixed(2)),
			backgroundColor: style.backgroundColor,
			color: style.color,
		};
	});
}

test("active annotation numbers keep WCAG AA contrast in light", async ({ page }) => {
	const theme = "light";
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme }, "/chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

	const pin = page.locator('.chat-pin[data-pin="plan"]');
	const guideNumber = page.locator('.chat-guide__item[data-part="plan"] .chat-guide__number');

	await pin.click();
	await expect(pin).toHaveAttribute("data-active", "true");
	await expect(page.locator('.chat-guide__item[data-part="plan"]')).toHaveAttribute("data-active", "true");

	const activePin = await computedContrastRatio(pin);
	expect(activePin.ratio, `active pin contrast (${theme})`).toBeGreaterThanOrEqual(4.5);

	const activeGuide = await computedContrastRatio(guideNumber);
	expect(activeGuide.ratio, `active desktop guide number contrast (${theme})`).toBeGreaterThanOrEqual(4.5);

	await page.keyboard.press("Escape");
	await pin.evaluate((el) => el.blur());
	await page.mouse.move(0, 0);
	await expect(pin).not.toHaveAttribute("data-active", "true");

	await page.setViewportSize({ width: 390, height: 844 });
	const chip = page.locator('.chat-guide-chip[data-guide-chip="plan"]');
	const chipNumber = chip.locator(".chat-guide-chip__num");
	await expect(chip).toBeVisible();

	await chip.click();
	await expect(chip).toHaveAttribute("data-active", "true");

	const activeChip = await computedContrastRatio(chipNumber);
	expect(activeChip.ratio, `active 390px chip number contrast (${theme})`).toBeGreaterThanOrEqual(4.5);
});
