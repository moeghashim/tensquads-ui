import { expect, type Locator, test } from "@playwright/test";
import { openPreview } from "./helpers/preview";

function infiniteAnimations(panel: Locator) {
	return panel.evaluate(
		(el) =>
			el
				.getAnimations({ subtree: true })
				.filter((anim) => anim.playState === "running" && anim.effect?.getTiming().iterations === Infinity).length,
	);
}

test("BuildStatus shows the static preview states with no input or button", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const first = page.getByRole("region", { name: "Build status · First stage running", exact: true });
	await expect(first).toHaveAttribute("data-state", "running");
	await expect(first.getByRole("img", { name: "Step 1 of 5, Business brief" })).toBeVisible();
	await expect(first.getByRole("list", { name: "Done" })).toHaveCount(0);

	const middle = page.getByRole("region", { name: "Build status · Middle stage running with a scene", exact: true });
	await expect(middle.getByRole("img", { name: "Step 3 of 5, Website" })).toBeVisible();
	await expect(middle.getByTestId("build-status-scene-placeholder")).toBeVisible();
	await expect(middle.getByRole("list", { name: "Done" }).getByRole("listitem")).toHaveCount(2);
	await expect(middle.getByRole("list", { name: "Next" }).getByRole("listitem")).toHaveCount(2);

	const done = page.getByRole("region", { name: "Build status · Every stage done", exact: true });
	await expect(done).toHaveAttribute("data-state", "done");
	await expect(done.getByRole("img", { name: "Step 5 of 5, Launch" })).toBeVisible();
	await expect(done.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
	await expect(done.getByRole("list", { name: "Next" })).toHaveCount(0);

	for (const panel of [first, middle, done]) {
		await expect(panel.getByRole("button")).toHaveCount(0);
		await expect(panel.getByRole("textbox")).toHaveCount(0);
	}
});

test("BuildStatus announces a complete stage once and then the new running stage", async ({ page }) => {
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const live = page.getByRole("region", { name: "Build status · Live events", exact: true });
	const status = live.getByRole("status");
	await expect(status).toHaveCount(1);
	await expect(status).toHaveText("");
	await expect(live.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();

	const send = page.getByRole("button", { name: "Send next event", exact: true });
	await send.click();
	await expect(live.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
	await expect(status).toHaveText("");

	await send.click();
	await send.click();
	await expect(live).toHaveAttribute("data-complete", "");
	await expect(live).toHaveAttribute("data-state", "running");
	await expect(live.getByRole("img", { name: "Step 2 of 5, Market" })).toBeVisible();
	await expect(live.getByText("Machu finished the market check")).toBeVisible();
	await expect(status).toHaveText("Market is done");

	await send.click();
	await expect(live).not.toHaveAttribute("data-complete");
	await expect(live.getByRole("img", { name: "Step 3 of 5, Website" })).toBeVisible();
	await expect(status).toHaveText("Now: Website");
	await expect(live.getByRole("list", { name: "Done" }).getByRole("listitem")).toHaveCount(2);
});

test("BuildStatus runs no loop for a complete stage or when every stage is done", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const middle = page.getByRole("region", { name: "Build status · Middle stage running with a scene", exact: true });
	await expect(middle).toHaveAttribute("data-state", "running");
	await expect.poll(() => infiniteAnimations(middle)).toBeGreaterThan(0);

	const complete = page.getByRole("region", { name: "Build status · Running stage complete", exact: true });
	await expect(complete).toHaveAttribute("data-state", "running");
	await expect(complete).toHaveAttribute("data-complete", "");
	await expect(complete.getByText("Machu finished the market check")).toBeVisible();
	await expect(complete.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
	expect(await infiniteAnimations(complete)).toBe(0);

	const done = page.getByRole("region", { name: "Build status · Every stage done", exact: true });
	await expect(done).toHaveAttribute("data-state", "done");
	expect(await infiniteAnimations(done)).toBe(0);
});

test("BuildStatus runs no loop for a running stage under reduced motion", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/BuildStatus");

	const middle = page.getByRole("region", { name: "Build status · Middle stage running with a scene", exact: true });
	await expect(middle).toHaveAttribute("data-state", "running");
	await expect(middle.getByText("Angkor is building your website")).toBeVisible();
	expect(await infiniteAnimations(middle)).toBe(0);
});
