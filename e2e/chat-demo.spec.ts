import { expect, type Locator, test } from "@playwright/test";
import {
	capturePreviewScreenshots,
	expectAccessible,
	expectNoHorizontalScroll,
	expectThemeFocusRing,
	openPreview,
} from "./helpers/preview";

const states = [
	{
		locale: "en" as const,
		direction: "ltr" as const,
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
	},
	{
		locale: "ar" as const,
		direction: "rtl" as const,
		store: "متجر الندى",
		storeLabel: "اسم المتجر",
		emailLabel: "أرسل إليّ إشعاراً عند الانتهاء",
		frequency: "شهري",
		weekly: "أسبوعي",
		monthly: "شهري",
		approve: "اعتماد الخطة",
		action: "اعتماد الخطة",
		followup: "تم اعتماد خطة متجر الندى. سأرسل تحديثات شهري. إشعارات البريد غير مفعّلة.",
		freeReply: "لا يتصل هذا الموقع بنموذج مباشر. تستخدم المحادثة رداً معدّاً مسبقاً.",
	},
];

for (const localized of states) {
	for (const theme of ["light", "dark"] as const) {
		const state = { ...localized, theme };
		test(`chat demo submits inline form and uses its values in ${state.locale}/${theme}`, async ({
			page,
		}, testInfo) => {
			await openPreview(page, state, "/chat");
			await expect(page.getByRole("textbox", { name: state.storeLabel })).toBeVisible();
			await expect(page.getByRole("button", { name: state.approve })).toBeVisible();
			const form = page.locator(".ts-form");
			const formWidth = (await form.boundingBox())?.width ?? 0;
			const submitWidth =
				(await page.getByRole("button", { name: state.approve }).boundingBox())?.width ?? formWidth;
			const segmentWidth = (await form.locator("[data-slot='segmented-control']").boundingBox())?.width ?? formWidth;
			expect(submitWidth).toBeLessThan(formWidth);
			expect(segmentWidth).toBeLessThan(formWidth);
			const replyHeadingSize = await page
				.locator(".chat-demo__plan h2")
				.evaluate((heading) => Number.parseFloat(getComputedStyle(heading).fontSize));
			expect(replyHeadingSize).toBeLessThanOrEqual(20);
			const steps = page.locator(".chat-demo__steps");
			await expect(steps.locator(".ts-chat__step")).toHaveCount(3);
			await expect(steps.locator(".ts-chat__response-id")).toHaveText(["orders-204", "website-318", "master-421"]);
			await expect(page.locator(".chat-demo__header")).toContainText(state.locale === "ar" ? "بترا" : "Petra");
			await expect(page.locator(".chat-demo__plan > header")).toContainText("OpenUI");
			await expect(page.locator(".chat-guide li")).toHaveCount(6);
			await expect(page.locator(".chat-demo__suggestions button")).toHaveCount(3);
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
			await expectAccessible(page);
			await capturePreviewScreenshots(page, testInfo, `chat-${state.locale}-${theme}-before-approve`);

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
			await expect(
				page.getByRole("button", { name: state.locale === "en" ? "Send" : "إرسال", exact: true }),
			).toBeVisible();
			await capturePreviewScreenshots(page, testInfo, `chat-${state.locale}-${theme}-after-approve`);
			await expectNoHorizontalScroll(page);
			await expect(page.locator(".chat-demo__scripted")).toBeHidden();
			await expectAccessible(page);
		});
	}
}

test("chat replay stays in its reserved panel and typed messages get the local scripted reply", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	const surface = page.locator(".chat-demo__surface");
	const initialBounds = await surface.boundingBox();
	await page.locator(".chat-demo__header").getByRole("button", { name: "Replay", exact: true }).click();
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();
	expect(await surface.boundingBox()).toMatchObject({ height: initialBounds?.height });
	const message = page.getByRole("textbox", { name: "Try a message" });
	await message.fill("Can you connect inventory?");
	await page.getByRole("button", { name: "Send", exact: true }).click();
	await expect(page.locator(".ts-chat__log").getByText(states[0]!.freeReply)).toBeVisible();
});

test("chat reduced motion presents the completed fixture", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();
});

for (const state of states) {
	for (const store of ["$$ Deals", "A **B**", "{frequency} {email}", "[shop](https://example.com) `sale` \\ end"]) {
		test(`chat approval preserves literal store name ${store} in ${state.locale}`, async ({ page }) => {
			await openPreview(page, { ...state, theme: "light" }, "/chat");
			await page.getByRole("textbox", { name: state.storeLabel }).fill(store);
			await page.getByRole("button", { name: state.approve }).click();
			const followup = page.locator(".ts-chat-reply__markdown").last();
			await expect(followup).toHaveText(
				state.locale === "en"
					? `Plan approved for ${store}. I will send Weekly updates. Email notifications are on.`
					: `تم اعتماد خطة ${store}. سأرسل تحديثات أسبوعي. إشعارات البريد مفعّلة.`,
			);
			await expect(followup.locator("a, code")).toHaveCount(0);
		});
	}

	test(`chat approval with an empty store name shows no markdown markers in ${state.locale}`, async ({ page }) => {
		await openPreview(page, { ...state, theme: "light" }, "/chat");
		await page.getByRole("textbox", { name: state.storeLabel }).fill("   ");
		await page.getByRole("button", { name: state.approve }).click();
		const followup = page.locator(".ts-chat-reply__markdown").last();
		await expect(followup).toHaveText(
			state.locale === "en"
				? "Plan approved for your store. I will send Weekly updates. Email notifications are on."
				: "تم اعتماد خطة متجرك. سأرسل تحديثات أسبوعي. إشعارات البريد مفعّلة.",
		);
		await expect(followup.locator("strong")).toHaveCount(3);
	});

	test(`repeated opening requests keep one scripted opening in ${state.locale}`, async ({ page }) => {
		await openPreview(page, { ...state, theme: "light" }, "/chat");
		const field = page.getByRole("textbox", { name: state.storeLabel });
		await field.fill(state.store);
		const opening = state.locale === "en" ? "Set up a store for me" : "أعدّ لي متجراً";
		const composer = page.getByRole("textbox", {
			name: state.locale === "en" ? "Try a message" : "جرّب إرسال رسالة",
		});
		for (let count = 1; count <= 2; count += 1) {
			await composer.fill(opening);
			await page.getByRole("button", { name: state.locale === "en" ? "Send" : "إرسال", exact: true }).click();
			await expect(page.locator(".ts-chat-reply").getByText(state.freeReply, { exact: true })).toHaveCount(count);
			await expect(page.locator(".ts-chat__user-message")).toHaveCount(count + 1);
			await expect(page.locator(".chat-demo__steps")).toHaveCount(1);
			await expect(field).toHaveValue(state.store);
		}
		await page.getByRole("button", { name: state.approve }).click();
		await expect(field).toBeDisabled();
		await page
			.locator(".chat-hero")
			.getByRole("button", { name: state.locale === "en" ? "Replay" : "إعادة العرض", exact: true })
			.click();
		await expect(page.getByRole("button", { name: state.approve })).toBeEnabled();
		await expect(page.locator(".chat-demo__steps")).toHaveCount(1);
		await expect(page.locator(".ts-chat__user-message")).toHaveCount(1);
	});
}

test("chat guide and pins link bidirectionally on hover, focus, and keyboard", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/chat");
	await expectThemeFocusRing(page, "light");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

	await expect(page.locator(".chat-pin")).toHaveText(["1", "2", "3", "4", "5", "6"]);
	const guide = page.getByRole("complementary", { name: "In this screen" });
	const plan = guide.getByRole("link", { name: "OpenUI block" });

	await guide.getByRole("link", { name: "ChatReply" }).hover();
	await expect(page.locator(".chat-demo__turn--opening")).toHaveCSS("outline-width", "2px");
	await expect(page.locator('.chat-pin[data-pin="reply"]')).toHaveAttribute("data-active", "true");

	await plan.hover();
	await expect(page.locator(".chat-demo__plan")).toHaveCSS("outline-width", "2px");
	await expect(page.locator('.chat-pin[data-pin="plan"]')).toHaveAttribute("data-active", "true");

	await guide.getByRole("link", { name: "Step rows" }).focus();
	await expect(page.locator(".chat-demo__steps")).toHaveCSS("outline-width", "2px");
	await expect(page.locator('.chat-pin[data-pin="steps"]')).toHaveAttribute("data-active", "true");

	const stepsPin = page.locator('.chat-pin[data-pin="steps"]');
	await stepsPin.focus();
	await expect(guide.locator('[data-part="steps"]')).toHaveAttribute("data-active", "true");
	await expect(page.locator(".chat-demo__steps")).toHaveCSS("outline-width", "2px");
	await stepsPin.click();
	await expect(stepsPin).toHaveAttribute("aria-pressed", "true");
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
	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/chat");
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

for (const state of states) {
	for (const theme of ["light", "dark"] as const) {
		test(`chat latest interaction selects the part with hover and focus fallbacks in ${state.locale} ${theme}`, async ({
			page,
		}) => {
			await openPreview(page, { ...state, theme }, "/chat");
			await expect(page.getByRole("button", { name: state.approve })).toBeVisible();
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
					await expect(page.locator(`.chat-guide__item[data-part="${id}"]`)).toHaveAttribute(
						"data-active",
						"true",
					);
					await expect(page.locator(`.chat-guide-chip[data-guide-chip="${id}"]`)).toHaveAttribute(
						"data-active",
						"true",
					);
					await expect(page.locator(".chat-demo__plan")).toHaveCSS(
						"outline-style",
						id === "plan" ? "solid" : "none",
					);
					await expect(page.locator(".chat-demo__steps")).toHaveCSS(
						"outline-style",
						id === "steps" ? "solid" : "none",
					);
					await expect(page.locator(id === "plan" ? ".chat-demo__plan" : ".chat-demo__steps")).toHaveCSS(
						"outline-width",
						"2px",
					);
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

		test(`chat mobile chips synchronize hover, focus, and click locks in ${state.locale} ${theme}`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 390, height: 844 });
			await openPreview(page, { ...state, theme }, "/chat");
			await expect(page.getByRole("button", { name: state.approve })).toBeVisible();
			const guide = page.locator(".chat-guide-mobile");
			const replay = page.locator(".chat-hero").getByRole("button", {
				name: state.locale === "en" ? "Replay" : "إعادة العرض",
				exact: true,
			});
			const regions = {
				reply: ".chat-demo__turn--opening",
				steps: ".chat-demo__steps",
				plan: ".chat-demo__plan",
				fields: ".chat-demo__plan .ts-field",
				approval: '.chat-demo__plan .ts-form [data-slot="button"]',
				composer: ".chat-demo__compose",
			};
			for (const [id, selector] of Object.entries(regions)) {
				const chip = guide.locator(`[data-guide-chip="${id}"]`);
				const pin = page.locator(`.chat-pin[data-pin="${id}"]`);
				const region = page.locator(selector).first();
				await chip.focus();
				await expect(pin).toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "solid");
				await expect(region).toHaveCSS("outline-width", "2px");
				await expect(chip).toHaveAttribute("aria-pressed", "false");
				await replay.focus();
				await expect(pin).not.toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "none");

				await chip.hover();
				await expect(pin).toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "solid");
				await expect(region).toHaveCSS("outline-width", "2px");
				await page.mouse.move(0, 0);
				await expect(pin).not.toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "none");

				await chip.focus();
				await chip.hover();
				await page.mouse.move(0, 0);
				await expect(chip).toBeFocused();
				await expect(pin).toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "solid");
				await expect(region).toHaveCSS("outline-width", "2px");
				await chip.hover();
				await chip.evaluate((element) => element.blur());
				await expect(pin).toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "solid");
				await expect(region).toHaveCSS("outline-width", "2px");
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
				await expect(region).toHaveCSS("outline-style", "solid");
				await expect(region).toHaveCSS("outline-width", "2px");
				await expect(guide.locator('[data-mobile-detail="true"]')).toBeVisible();
				await page.keyboard.press("Escape");
				await expect(chip).toHaveAttribute("aria-pressed", "false");
				await expect(pin).not.toHaveAttribute("data-active", "true");
				await expect(region).toHaveCSS("outline-style", "none");
				await expect(guide.locator('[data-mobile-detail="true"]')).toHaveCount(0);
			}

			await page.setViewportSize({ width: 1440, height: 900 });
			for (const [id, selector] of Object.entries(regions)) {
				const pin = page.locator(`.chat-pin[data-pin="${id}"]`);
				const region = page.locator(selector).first();
				const link = page.locator(`.chat-guide__item[data-part="${id}"] a`).first();
				for (const control of [pin, link]) {
					await control.focus();
					await control.hover();
					await page.mouse.move(0, 0);
					await expect(control).toBeFocused();
					await expect(pin).toHaveAttribute("data-active", "true");
					await expect(region).toHaveCSS("outline-style", "solid");
					await expect(region).toHaveCSS("outline-width", "2px");
					await control.hover();
					await control.evaluate((element) => element.blur());
					await expect(pin).toHaveAttribute("data-active", "true");
					await expect(region).toHaveCSS("outline-style", "solid");
					await expect(region).toHaveCSS("outline-width", "2px");
					await page.mouse.move(0, 0);
					await expect(pin).not.toHaveAttribute("data-active", "true");
					await expect(region).toHaveCSS("outline-style", "none");
				}
			}
		});
	}
}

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

for (const theme of ["light", "dark"] as const) {
	test(`active annotation numbers keep WCAG AA contrast in ${theme}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await openPreview(page, { locale: "en", direction: "ltr", theme }, "/chat");
		await expect(page.getByRole("button", { name: "Approve plan" })).toBeVisible();

		const pin = page.locator('.chat-pin[data-pin="plan"]');
		const guideNumber = page.locator('.chat-guide__item[data-part="plan"] .chat-guide__number');
		const idlePinBg = await pin.evaluate((el) => getComputedStyle(el).backgroundColor);
		const idleGuideBg = await guideNumber.evaluate((el) => getComputedStyle(el).backgroundColor);

		await pin.click();
		await expect(pin).toHaveAttribute("data-active", "true");
		await expect(page.locator('.chat-guide__item[data-part="plan"]')).toHaveAttribute("data-active", "true");

		const activePin = await computedContrastRatio(pin);
		expect(activePin.backgroundColor).not.toBe(idlePinBg);
		expect(activePin.ratio, `active pin contrast (${theme})`).toBeGreaterThanOrEqual(4.5);

		const activeGuide = await computedContrastRatio(guideNumber);
		expect(activeGuide.backgroundColor).not.toBe(idleGuideBg);
		expect(activeGuide.ratio, `active desktop guide number contrast (${theme})`).toBeGreaterThanOrEqual(4.5);

		await page.keyboard.press("Escape");
		await pin.evaluate((el) => el.blur());
		await page.mouse.move(0, 0);
		await expect(pin).not.toHaveAttribute("data-active", "true");

		await page.setViewportSize({ width: 390, height: 844 });
		const chip = page.locator('.chat-guide-chip[data-guide-chip="plan"]');
		const chipNumber = chip.locator(".chat-guide-chip__num");
		await expect(chip).toBeVisible();
		const idleChipBg = await chipNumber.evaluate((el) => getComputedStyle(el).backgroundColor);

		await chip.click();
		await expect(chip).toHaveAttribute("data-active", "true");

		const activeChip = await computedContrastRatio(chipNumber);
		expect(activeChip.backgroundColor).not.toBe(idleChipBg);
		expect(activeChip.ratio, `active 390px chip number contrast (${theme})`).toBeGreaterThanOrEqual(4.5);
	});
}
