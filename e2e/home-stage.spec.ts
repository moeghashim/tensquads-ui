import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { isRouteSelected } from "./helpers/e2e-filters";
import { openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");

const screen = (page: Page) => page.locator(".hx-screen");
const workspace = (page: Page) => page.getByRole("region", { name: "A tensquads workspace that you can change" });
const control = (page: Page, group: string, name: string) =>
	page.locator(".hx-controls").getByRole("radiogroup", { name: group }).getByRole("radio", { name, exact: true });

/** Opens the page with a stopped clock, so that the tour waits at the start while the test acts. */
async function openWithPausedClock(page: Page) {
	await page.clock.install({ time: 0 });
	await page.clock.pauseAt(1000);
	await openPreview(page, enLight);
}

async function openAtRest(page: Page) {
	await openWithPausedClock(page);
	await expect(page.getByRole("button", { name: "Stop the tour" })).toBeVisible();
}

test("the three controls change the screen and not the site", async ({ page }) => {
	await openAtRest(page);
	await control(page, "Start from", "Menu").click();
	await expect(screen(page)).toHaveAttribute("data-view", "menu");
	await expect(workspace(page).getByRole("heading", { name: "Menu" })).toBeVisible();
	await control(page, "Theme", "Dark").click();
	await expect(screen(page)).toHaveAttribute("data-theme", "dark");
	await control(page, "Language", "العربية").click();
	await expect(screen(page)).toHaveAttribute("lang", "ar");
	await expect(screen(page)).toHaveAttribute("dir", "rtl");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
	await expect(page.getByRole("button", { name: "Play the tour" })).toBeVisible();
});

test("focus stays on the menu item, and the controls of the screen work", async ({ page }) => {
	await openAtRest(page);
	const menu = workspace(page).getByRole("navigation", { name: "Workspace" });
	const item = menu.getByRole("button", { name: "Menu" });
	await item.click();
	await expect(screen(page)).toHaveAttribute("data-view", "menu");
	await expect(item).toBeFocused();
	await expect(item).toHaveAttribute("aria-current", "page");
	// A press during the crossing works at once.
	await workspace(page).getByRole("button", { name: "Publish", exact: true }).click();
	await expect(workspace(page).getByRole("button", { name: "Unpublish" })).toBeVisible();
	await expect(workspace(page).getByRole("status")).toContainText("Your menu is live.");
	const drink = workspace(page).getByRole("switch").first();
	await drink.click();
	await expect(drink).not.toBeChecked();
	await expect(workspace(page).getByText("3 drinks on sale")).toBeVisible();
	await expect(workspace(page).getByText("Demo data")).toBeVisible();
	await control(page, "Start from", "Dashboard").click();
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
	await control(page, "Start from", "Menu").click();
	await expect(workspace(page).getByRole("status")).toContainText("Your menu is live.");
});

test("the phone chart shows all days without a scroll; the 44 px rule covers controls, not chart columns", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enLight);
	const scroller = workspace(page).locator(".ts-bar-chart__scroll");
	await scroller.scrollIntoViewIfNeeded();
	expect(await scroller.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
	const columns = scroller.locator(".ts-bar-chart__column");
	await expect(columns).toHaveCount(7);
	for (const column of await columns.all()) {
		await expect(column).toBeVisible();
		await expect(column).toBeInViewport({ ratio: 1 });
	}
});

test("the phone exposes Petra’s status before the first refund and menu replies", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, enLight);
	const status = workspace(page).getByRole("status");
	await expect(status).toBeEmpty();
	await workspace(page).getByRole("button", { name: "Approve", exact: true }).click();
	await expect(status).toHaveText("Done. SAR 34 goes back for order 1042 today.");
	await control(page, "Start from", "Menu").click();
	await expect(status).toBeEmpty();
	await workspace(page).getByRole("button", { name: "Publish", exact: true }).click();
	await expect(status).toContainText("Your menu is live.");
});

test("Approve shows its result and Petra answers", async ({ page }) => {
	await openAtRest(page);
	await expect(workspace(page)).not.toContainText("task-");
	await workspace(page).getByRole("button", { name: "Approve", exact: true }).click();
	await expect(workspace(page).locator("[data-decision='approve']")).toHaveText("Approved");
	const status = workspace(page).getByRole("status");
	await expect(status).toHaveText("Done. SAR 34 goes back for order 1042 today.");
	await control(page, "Start from", "Website").click();
	await expect(screen(page)).toHaveAttribute("data-view", "website");
	await control(page, "Start from", "Dashboard").click();
	await expect(status).toHaveText("Done. SAR 34 goes back for order 1042 today.");
	await control(page, "Start from", "Website").click();
	await expect(screen(page)).toHaveAttribute("data-view", "website");
	const websiteStatus = await status.evaluateHandle((node) => node);
	await page.getByRole("button", { name: "Play the tour" }).click();
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
	await expect(status).toHaveText("Done. SAR 34 goes back for order 1042 today.");
	expect(await websiteStatus.evaluate((node) => node.textContent)).toBe("");
});

test("a message to Petra opens the chat with one demo answer", async ({ page }) => {
	await openAtRest(page);
	const composer = workspace(page).getByRole("textbox", { name: "Message Petra" });
	await composer.fill("Order more cups");
	await composer.press("Enter");
	await expect(screen(page)).toHaveAttribute("data-view", "chat");
	await expect(control(page, "Start from", "Chat")).toBeChecked();
	await expect(composer).toBeFocused();
	await expect(workspace(page).getByText("Order more cups")).toBeInViewport();
	await expect(workspace(page).getByText(/This is a demo/)).toBeInViewport();
});

test("a price decision reveals Petra’s reply above later messages", async ({ page }) => {
	await openAtRest(page);
	await control(page, "Start from", "Chat").click();
	const composer = workspace(page).getByRole("textbox", { name: "Message Petra" });
	for (let index = 1; index <= 10; index++) {
		await composer.fill(`Message ${index}`);
		await composer.press("Enter");
	}
	const last = workspace(page).getByText("Message 10", { exact: true });
	await expect(last).toBeInViewport();
	const approve = workspace(page).getByRole("button", { name: "Approve", exact: true });
	await expect(approve).not.toBeInViewport();
	await approve.evaluate((button) => button.scrollIntoView({ block: "center", behavior: "instant" }));
	await approve.focus();
	const top = await page.evaluate(() => window.scrollY);
	await approve.press("Enter");
	await expect(workspace(page).getByText("Done. The new price starts tomorrow morning.")).toBeInViewport();
	expect(await page.evaluate(() => window.scrollY)).toBe(top);
	await composer.fill("One more");
	await composer.press("Enter");
	await expect(workspace(page).getByText("One more", { exact: true })).toBeInViewport();
});

test("the tour plays once, returns to the start and rests", async ({ page }) => {
	await openAtRest(page);
	await page.clock.runFor(1300);
	await expect(screen(page)).toHaveAttribute("data-view", "chat");
	await page.clock.runFor(8000);
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
	await expect(screen(page)).toHaveAttribute("lang", "en");
	await expect(screen(page)).not.toHaveAttribute("data-theme");
	await expect(page.getByRole("button", { name: "Play the tour" })).toBeVisible();
});

test("a press and the button stop the tour", async ({ page }) => {
	await openAtRest(page);
	const stop = page.getByRole("button", { name: "Stop the tour" });
	const play = page.getByRole("button", { name: "Play the tour" });
	await page.clock.runFor(1300);
	await expect(screen(page)).toHaveAttribute("data-view", "chat");
	await page.getByRole("heading", { level: 1 }).click();
	await expect(play).toBeVisible();
	await page.clock.runFor(10_000);
	await expect(screen(page)).toHaveAttribute("data-view", "chat");
	await play.click();
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
	await stop.click();
	await expect(play).toBeVisible();
	await page.clock.runFor(10_000);
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
});

test("reduced motion has no tour and no crossing", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openWithPausedClock(page);
	await expect(page.locator("[data-hx-tour]")).toBeHidden();
	await page.clock.runFor(10_000);
	await expect(screen(page)).toHaveAttribute("data-view", "dashboard");
	await control(page, "Start from", "Website").click();
	await expect(screen(page)).toHaveAttribute("data-view", "website");
	await expect(page.locator("html")).not.toHaveAttribute("data-hx-cross");
});

for (const view of ["Dashboard", "Chat", "Website", "Menu"]) {
	test(`the ${view} screen passes axe`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, enLight);
		await control(page, "Start from", view).click();
		await expect(screen(page)).toHaveAttribute("data-view", view.toLowerCase());
		// Only wait for the audited subtree. Offscreen animations elsewhere can stay suspended.
		const stage = page.locator(".hx");
		await expect(stage.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
		await expect
			.poll(() =>
				stage.evaluate((node) =>
					node.getAnimations({ subtree: true }).some((animation) => {
						if (animation.playState !== "running" || animation.playbackRate === 0) return false;
						return Number.isFinite(animation.effect?.getTiming().iterations);
					}),
				),
			)
			.toBe(false);
		const results = await new AxeBuilder({ page }).include(".hx").analyze();
		expect(results.violations, view).toEqual([]);
	});
}

test("Arabic in an English page is a mirror", async ({ page }) => {
	await openAtRest(page);
	const rail = page.locator(".hx-rail");
	const petra = page.locator(".hx-petra");
	const before = [await rail.boundingBox(), await petra.boundingBox()];
	expect(before[0]!.x).toBeLessThan(before[1]!.x);
	await control(page, "Language", "العربية").click();
	await expect(screen(page)).toHaveAttribute("dir", "rtl");
	await expect.poll(async () => (await rail.boundingBox())!.x > (await petra.boundingBox())!.x).toBe(true);
});
