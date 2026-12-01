import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, openPreview } from "./helpers/preview";

for (const locale of ["en", "ar"] as const) {
	const ar = locale === "ar";
	const direction = ar ? "rtl" : "ltr";

	test(`Canvas flow highlights path, stops dots when paused, and mirrors in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await openPreview(page, { locale, direction, theme: "light" }, "/nodes");

		const canvas = page.locator('[data-slot="workflow-canvas"]');
		await expect(canvas).toHaveAttribute("dir", direction);
		if (ar) {
			await expect(canvas.locator("svg > g")).toHaveAttribute("transform", "scale(-1 1)");
		}

		// Initial selection is refund: its upstream and downstream path is highlighted.
		for (const id of ["start", "classify", "refund", "end"]) {
			await expect(canvas.locator(`[data-node-id="${id}"]`)).toHaveAttribute("data-path", "true");
		}
		await expect(canvas.locator('[data-node-id="faq"]')).toHaveAttribute("data-dim", "true");

		// Needs you node is undimmed and announces Needs you in its option name.
		const approval = canvas.locator('[data-node-id="approval"]');
		await expect(approval).toHaveAttribute("data-state", "needs-you");
		await expect(approval).not.toHaveAttribute("data-dim", "true");
		await expect(canvas.getByRole("option", { name: ar ? /بانتظارك/ : /Needs you/ })).toHaveAttribute(
			"data-node-id",
			"approval",
		);

		// Keyboard selection switches the highlighted path.
		const faq = canvas.locator('[data-node-id="faq"]');
		await faq.focus();
		await page.keyboard.press("Enter");
		await expect(faq).toHaveAttribute("aria-selected", "true");
		await expect(faq).toHaveAttribute("data-path", "true");
		await expect(canvas.locator('[data-node-id="refund"]')).toHaveAttribute("data-dim", "true");
		await expect(canvas.locator('[data-edge-id="classify-faq"]')).toHaveAttribute("data-path", "true");
		await expect(canvas.locator('[data-edge-id="classify-refund"]')).toHaveAttribute("data-dim", "true");

		// Busy edges carry animated travelling dots.
		const busyDot = canvas.locator('[data-edge-dot="start-classify"]').first();
		await expect(busyDot).toHaveCount(1);
		await expect(canvas.locator('[data-edge-dot="start-classify"]')).toHaveCount(2);
		await expect.poll(() => busyDot.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-canvas-flow");

		// Pausing stops dots and switches edges to paused state.
		const pauseButton = page.getByRole("button", { name: ar ? "إيقاف مؤقت" : "Pause", exact: true });
		await pauseButton.click();
		await expect(canvas).toHaveAttribute("data-paused", "true");
		await expect(page.getByText(ar ? "متوقف مؤقتًا" : "Paused", { exact: true })).toBeVisible();
		await expect.poll(() => busyDot.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");

		// Resuming restarts dots.
		const resumeButton = page.getByRole("button", { name: ar ? "استئناف" : "Resume", exact: true });
		await resumeButton.click();
		await expect(canvas).not.toHaveAttribute("data-paused", "true");
		await expect.poll(() => busyDot.evaluate((el) => getComputedStyle(el).animationName)).toBe("ts-canvas-flow");

		await expectAccessible(page);
	});

	test(`Canvas flow stops travelling dots under reduced motion in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.emulateMedia({ reducedMotion: "reduce" });
		await openPreview(page, { locale, direction, theme: "dark" }, "/nodes");

		const busyDot = page.locator('[data-edge-dot="start-classify"]').first();
		await expect(busyDot).toHaveCount(1);
		await expect.poll(() => busyDot.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
		await expectAccessible(page);
	});

	test(`Nodes shows a vertical step summary on phones at 390px in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale, direction, theme: "light" }, "/nodes");

		const phoneFlow = page.locator(".builder-phone-flow");
		await expect(phoneFlow).toBeVisible();
		await expect(page.locator('[data-slot="workflow-canvas"]')).toHaveCount(0);
		await expect(phoneFlow.locator('[data-node-id="refund"]')).toHaveAttribute("aria-pressed", "true");
		await expect(phoneFlow.locator('[data-node-id="refund"]')).toHaveAttribute("data-path", "true");
		await expect(phoneFlow.locator('[data-node-id="approval"]')).toHaveAttribute("data-state", "needs-you");
		await expect(phoneFlow.getByText(ar ? "بانتظارك" : "Needs you", { exact: true })).toBeVisible();

		await phoneFlow.locator('[data-node-id="faq"]').click();
		await expect(phoneFlow.locator('[data-node-id="faq"]')).toHaveAttribute("aria-pressed", "true");
		await expect(phoneFlow.locator('[data-node-id="faq"]')).toHaveAttribute("data-path", "true");

		await expectNoHorizontalScroll(page);
		await expectAccessible(page);
	});
}
