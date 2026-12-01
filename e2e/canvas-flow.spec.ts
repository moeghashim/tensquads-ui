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

	for (const motion of ["running", "paused", "reduced"] as const) {
		test(`Busy dots follow live dragging while ${motion} in ${locale}`, async ({ page }) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await page.emulateMedia({ reducedMotion: motion === "reduced" ? "reduce" : "no-preference" });
			await openPreview(page, { locale, direction, theme: "light" }, "/nodes");
			if (motion === "paused") {
				await page.getByRole("button", { name: ar ? "إيقاف مؤقت" : "Pause", exact: true }).click();
			}
			const edge = page.locator('[data-edge-id="start-classify"]');
			const visible = edge.locator(".ts-canvas__edge");
			for (const id of ["start", "classify"]) {
				const node = page.locator(`[data-node-id="${id}"]`);
				await node.focus();
				const box = await node.boundingBox();
				if (!box) throw new Error("Missing node bounds");
				const before = await visible.getAttribute("d");
				await page.mouse.move(box.x + box.width / 2, box.y + 20);
				await page.mouse.down();
				await page.mouse.move(box.x + box.width / 2 + 25, box.y + 55, { steps: 4 });
				await expect(visible).not.toHaveAttribute("d", before!);
				await expect
					.poll(() =>
						edge.evaluate((element) => {
							const path = element.querySelector<SVGPathElement>(".ts-canvas__edge")!;
							const expected = document.createElement("span");
							expected.style.offsetPath = `path("${path.getAttribute("d")}")`;
							return [...element.querySelectorAll("[data-flow-dot]")].every(
								(dot) => getComputedStyle(dot).offsetPath === expected.style.offsetPath,
							);
						}),
					)
					.toBe(true);
				await page.keyboard.press("Escape");
				await page.mouse.up();
				await expect(visible).toHaveAttribute("d", before!);
			}
		});
	}

	test(`Phone commands reveal added and offscreen steps at 390px in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale, direction, theme: "light" }, "/nodes");
		const search = page.locator(".builder-header").getByRole("button", { name: ar ? /بحث/ : /Search/ });
		const dialog = page.getByRole("dialog");
		const addAgent = async () => {
			await search.click();
			await dialog
				.getByRole("option", { name: ar ? "وكيل" : "Agent", exact: true })
				.first()
				.click();
			await expect(dialog).toBeHidden();
		};
		for (let index = 0; index < 12; index++) await addAgent();
		const last = page.locator('.builder-phone-step[data-node-id="step-12"]');
		await expect(last).toHaveAttribute("aria-pressed", "true");
		await expect(last).toBeInViewport({ ratio: 1 });
		const first = page.locator('.builder-phone-step[data-node-id="start"]');
		await expect(first).not.toBeInViewport();
		await search.click();
		await dialog.getByRole("option", { name: (await first.locator("strong").textContent())!, exact: true }).click();
		await expect(dialog).toBeHidden();
		await expect(first).toHaveAttribute("aria-pressed", "true");
		await expect(first).toBeInViewport({ ratio: 1 });
		await search.click();
		await dialog
			.getByRole("option", { name: ar ? "وكيل" : "Agent", exact: true })
			.last()
			.click();
		await expect(dialog).toBeHidden();
		await expect(last).toHaveAttribute("aria-pressed", "true");
		await expect(last).toBeInViewport({ ratio: 1 });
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

	test(`Nodes builder guide shows phone copy at 390px and desktop copy at 1440px in ${locale}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await openPreview(page, { locale, direction, theme: "light" }, "/nodes");

		const guide = page.locator(".builder-guide");
		await expect(guide).toBeVisible();
		await expect(guide.locator("li")).toHaveCount(4);
		if (ar) {
			await expect(guide).toContainText("يمكن الضغط على خطوة في القائمة لإبراز مسارها");
			await expect(guide).toContainText("يمكن فتح لوحة الخصائص لتعديل الإعدادات والروابط أو الحذف");
			await expect(guide).toContainText("يمكن استخدام بحث للانتقال إلى أي خطوة في المسار");
			await expect(guide).toContainText("يمكن استخدام إضافة خطوة أو أوامر الإضافة في بحث");
			await expect(guide).not.toContainText(/سحب/);
		} else {
			await expect(guide).toContainText("Tap a step in the list to highlight its path");
			await expect(guide).toContainText("Open Inspector to edit settings, connections, or delete");
			await expect(guide).toContainText("Use Search to jump to any step in the workflow");
			await expect(guide).toContainText("Use Add a step or Search commands to add a step");
			await expect(guide).not.toContainText(/drag/i);
		}
		await expectNoHorizontalScroll(page);
		await expectAccessible(page);

		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(guide.locator("li")).toHaveCount(6);
		if (ar) {
			await expect(guide).toContainText("يمكن سحب خطوة من القائمة أو الضغط عليها");
			await expect(guide).toContainText("يبدأ السحب من النقطة على حافة الخطوة وينتهي عند الخطوة التالية");
			await expect(guide).toContainText("يمكن سحب الخطوة أو تحريكها بمفاتيح الأسهم");
		} else {
			await expect(guide).toContainText("Drag a step from the palette, or press it");
			await expect(guide).toContainText("Drag from the dot on a step’s edge to the next step");
			await expect(guide).toContainText("Drag a step, or nudge it with the keyboard");
		}
	});
}
