# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: component-docs.spec.ts >> ThemeToggle stage changes only its effective preview theme
- Location: e2e/component-docs.spec.ts:303:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.stage-box').locator('.stage-canvas--component')
Expected: "light"
Received: "dark"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" locator('.stage-box').locator('.stage-canvas--component') with timeout 5000ms
  - waiting for locator('.stage-box').locator('.stage-canvas--component')
    14 × locator resolved to <div lang="en" dir="ltr" data-theme="dark" data-stage-width="phone" class="stage-canvas--component">…</div>
       - unexpected value "dark"

```

```yaml
- iframe
```

# Test source

```ts
  217 | 	const stageCanvas = stage.locator(".stage-canvas--component");
  218 | 	await expect(stageCanvas).toHaveAttribute("lang", "en");
  219 | 	await expect(stageCanvas).toHaveAttribute("dir", "ltr");
  220 | 	await expect(stageCanvas).toHaveAttribute("data-theme", "light");
  221 | 	await expect(stageCanvas).toHaveAttribute("data-stage-width", "fit");
  222 | 
  223 | 	await stage.getByRole("radio", { name: "العربية" }).click();
  224 | 	await expect(stageCanvas).toHaveAttribute("lang", "ar");
  225 | 	await expect(stageCanvas).toHaveAttribute("dir", "rtl");
  226 | 	await stage.getByRole("radio", { name: "English" }).click();
  227 | 	await expect(stageCanvas).toHaveAttribute("lang", "en");
  228 | 
  229 | 	await stage.getByRole("radio", { name: "Dark" }).click();
  230 | 	await expect(stageCanvas).toHaveAttribute("data-theme", "dark");
  231 | 	await stage.getByRole("radio", { name: "Light" }).click();
  232 | 	await expect(stageCanvas).toHaveAttribute("data-theme", "light");
  233 | 
  234 | 	await stage.getByRole("radio", { name: "390px" }).click();
  235 | 	await expect(stageCanvas).toHaveAttribute("data-stage-width", "phone");
  236 | 	const phoneBox = await stage.locator(".comp-stage-phone").boundingBox();
  237 | 	expect(Math.round(phoneBox?.width ?? 0)).toBeLessThanOrEqual(390);
  238 | 	await stage.getByRole("radio", { name: "Fit" }).click();
  239 | 	await expect(stageCanvas).toHaveAttribute("data-stage-width", "fit");
  240 | 
  241 | 	const expandButton = stage.getByRole("button", { name: "Expand" });
  242 | 	await expandButton.click();
  243 | 	const dialog = page.getByRole("dialog", { name: "Timeline" });
  244 | 	await expect(dialog).toBeVisible();
  245 | 	await page.keyboard.press("Escape");
  246 | 	await expect(dialog).toHaveCount(0);
  247 | 	await expect(expandButton).toBeFocused();
  248 | 
  249 | 	await stage.getByRole("radio", { name: "Code" }).click();
  250 | 	await expect(stage.locator(".code-card")).toBeVisible();
  251 | 	await stage.getByRole("radio", { name: "OpenUI" }).click();
  252 | 	await expect(stage.locator(".code-card")).toBeVisible();
  253 | 	await stage.getByRole("radio", { name: "Preview" }).click();
  254 | 	await expect(stageCanvas).toBeVisible();
  255 | 
  256 | 	await page.setViewportSize({ width: 1024, height: 900 });
  257 | 	await expect(rail).toBeHidden();
  258 | 	await expect(page.locator(".sl-toc-inline")).toBeVisible();
  259 | });
  260 | 
  261 | for (const [name, label, role] of [
  262 | 	["Checkbox", "Notify customer by SMS", "checkbox"],
  263 | 	["Radio", "Standard national carrier", "radio"],
  264 | ] as const) {
  265 | 	test(`${name} stage expanded labels activate their visible controls`, async ({ page }) => {
  266 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
  267 | 		await page.locator(".stage-box").getByRole("button", { name: "Expand" }).click();
  268 | 		const dialog = page.getByRole("dialog", { name, exact: true });
  269 | 		const control = dialog.getByRole(role, { name: label, exact: true });
  270 | 		await expect(control).not.toBeChecked();
  271 | 		await dialog.locator("label").filter({ hasText: label }).click();
  272 | 		await expect(control).toBeChecked();
  273 | 		await expect(page.locator(".stage-canvas--component")).toHaveCount(0);
  274 | 		await dialog.getByRole("button", { name: "Close", exact: true }).click();
  275 | 		await expect(
  276 | 			page.locator(".stage-canvas--component").getByRole(role, { name: label, exact: true }),
  277 | 		).toBeVisible();
  278 | 	});
  279 | }
  280 | 
  281 | for (const name of ["Sidebar", "DataTable"]) {
  282 | 	test(`${name} stage phone mode creates a mobile viewport inline and expanded`, async ({ page }) => {
  283 | 		await page.setViewportSize({ width: 1440, height: 900 });
  284 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
  285 | 		const stage = page.locator(".stage-box");
  286 | 		await stage.getByRole("radio", { name: "390px" }).click();
  287 | 		for (const expanded of [false, true]) {
  288 | 			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
  289 | 			const frame = page.frameLocator("iframe.comp-stage-phone");
  290 | 			await expect(frame.locator("body")).toBeVisible();
  291 | 			await expect
  292 | 				.poll(() => frame.locator("body").evaluate((body) => body.ownerDocument.defaultView?.innerWidth))
  293 | 				.toBe(390);
  294 | 			if (name === "Sidebar") {
  295 | 				await expect(frame.getByRole("button", { name: "Open navigation" })).toBeVisible();
  296 | 			} else {
  297 | 				await expect(frame.getByRole("table").first()).toBeVisible();
  298 | 			}
  299 | 		}
  300 | 	});
  301 | }
  302 | 
  303 | test("ThemeToggle stage changes only its effective preview theme", async ({ page }) => {
  304 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/ThemeToggle");
  305 | 	const url = page.url();
  306 | 	const stage = page.locator(".stage-box");
  307 | 	for (const phone of [false, true]) {
  308 | 		if (phone) await stage.getByRole("radio", { name: "390px" }).click();
  309 | 		for (const expanded of [false, true]) {
  310 | 			await stage.getByRole("radio", { name: "Dark", exact: true }).click();
  311 | 			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
  312 | 			const canvas = expanded
  313 | 				? page.locator(".sl-expand-dialog__canvas")
  314 | 				: stage.locator(".stage-canvas--component");
  315 | 			const example = phone ? page.frameLocator("iframe.comp-stage-phone").locator("body") : canvas;
  316 | 			await example.getByRole("button", { name: "Switch to light theme" }).click();
> 317 | 			await expect(canvas).toHaveAttribute("data-theme", "light");
      |                         ^ Error: expect(locator).toHaveAttribute(expected) failed
  318 | 			await expect(example.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  319 | 			if (phone) {
  320 | 				await expect(page.frameLocator("iframe.comp-stage-phone").locator("html")).toHaveAttribute("data-theme", "light");
  321 | 			}
  322 | 			expect(page.url()).toBe(url);
  323 | 			if (expanded) {
  324 | 				await page
  325 | 					.getByRole("dialog", { name: "ThemeToggle", exact: true })
  326 | 					.getByRole("button", { name: "Close", exact: true })
  327 | 					.click();
  328 | 			}
  329 | 		}
  330 | 	}
  331 | });
  332 | 
  333 | for (const name of ["DateRangePicker", "Drawer", "CommandPalette"]) {
  334 | 	test(`${name} phone stage uses its own viewport, portals and focus`, async ({ page }) => {
  335 | 		await page.setViewportSize({ width: 1440, height: 900 });
  336 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
  337 | 		const stage = page.locator(".stage-box");
  338 | 		await stage.getByRole("radio", { name: "390px" }).click();
  339 | 		for (const expanded of [false, true]) {
  340 | 			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
  341 | 			const frame = page.frameLocator("iframe.comp-stage-phone");
  342 | 			await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  343 | 			await expect(frame.locator(".site-shell")).toHaveCount(0);
  344 | 			if (name === "DateRangePicker") {
  345 | 				const trigger = frame.getByRole("button", { name: "Start date – End date", exact: true });
  346 | 				await trigger.click();
  347 | 				const dialog = frame.getByRole("dialog", { name: "Start date – End date" });
  348 | 				await expect(dialog).toHaveAttribute("data-presentation", "sheet");
  349 | 				await expect(dialog.getByRole("grid")).toHaveCount(1);
  350 | 				await dialog.getByRole("button", { name: "Apply", exact: true }).press("Escape");
  351 | 				await expect(dialog).toHaveCount(0);
  352 | 				await expect(trigger).toBeFocused();
  353 | 			} else if (name === "Drawer") {
  354 | 				for (const label of ["View order details", "Open navigation", "Quick actions"]) {
  355 | 					const trigger = frame.getByRole("button", { name: label, exact: true });
  356 | 					await trigger.click();
  357 | 					const dialog = frame.getByRole("dialog");
  358 | 					await expect(dialog).toHaveAttribute("data-side", "bottom");
  359 | 					await dialog.getByRole("button", { name: "Close", exact: true }).press("Escape");
  360 | 					await expect(dialog).toHaveCount(0);
  361 | 					await expect(trigger).toBeFocused();
  362 | 				}
  363 | 			} else {
  364 | 				const trigger = frame.getByRole("button", { name: "Open search" });
  365 | 				await trigger.click();
  366 | 				const input = frame.getByRole("combobox");
  367 | 				await expect(input).toBeFocused();
  368 | 				await input.fill("dark");
  369 | 				await expect(frame.getByRole("option", { name: "Change theme" })).toBeVisible();
  370 | 				await input.press("Escape");
  371 | 				await expect(frame.getByRole("dialog")).toHaveCount(0);
  372 | 				await expect(trigger).toBeFocused();
  373 | 			}
  374 | 			await expect(page.getByRole("dialog")).toHaveCount(expanded ? 1 : 0);
  375 | 			if (expanded) {
  376 | 				await frame.getByRole("button").first().press("Escape");
  377 | 				await expect(page.getByRole("dialog")).toHaveCount(0);
  378 | 				await expect(stage.getByRole("button", { name: "Expand" })).toBeFocused();
  379 | 			}
  380 | 		}
  381 | 	});
  382 | }
  383 | 
  384 | 
  385 | test("phone stage relays unhandled Escape and restores Expand focus", async ({ page }) => {
  386 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Checkbox");
  387 | 	const stage = page.locator(".stage-box");
  388 | 	await stage.getByRole("radio", { name: "390px" }).click();
  389 | 	const frame = page.frameLocator("iframe.comp-stage-phone");
  390 | 	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  391 | 	await frame.getByRole("checkbox", { name: "Notify customer by SMS", exact: true }).press("Escape");
  392 | 	await expect(stage.locator(".stage-canvas--component")).toBeVisible();
  393 | 	const expand = stage.getByRole("button", { name: "Expand" });
  394 | 	await expand.click();
  395 | 	const dialog = page.getByRole("dialog", { name: "Checkbox", exact: true });
  396 | 	await expect(dialog).toBeVisible();
  397 | 	await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  398 | 	await frame.getByRole("checkbox", { name: "Notify customer by SMS", exact: true }).press("Escape");
  399 | 	await expect(dialog).toHaveCount(0);
  400 | 	await expect(expand).toBeFocused();
  401 | });
  402 | 
  403 | for (const name of ["Sidebar", "Breadcrumbs", "HoverCard"]) {
  404 | 	test(`${name} phone stage hash links stay inside the preview`, async ({ page }) => {
  405 | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, `/components/${name}`);
  406 | 		const url = page.url();
  407 | 		const stage = page.locator(".stage-box");
  408 | 		await stage.getByRole("radio", { name: "390px" }).click();
  409 | 		for (const expanded of [false, true]) {
  410 | 			if (expanded) await stage.getByRole("button", { name: "Expand" }).click();
  411 | 			const frame = page.frameLocator("iframe.comp-stage-phone");
  412 | 			await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  413 | 			if (name === "Sidebar") await frame.getByRole("button", { name: "Open navigation" }).click();
  414 | 			const links = frame.locator('a[href^="#"]:visible');
  415 | 			const count = await links.count();
  416 | 			expect(count).toBeGreaterThan(0);
  417 | 			for (let index = 0; index < count; index++) {
```