# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: component-docs.spec.ts >> HoverCard phone stage hash links stay inside the preview
- Location: e2e/component-docs.spec.ts:404:2

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('iframe.comp-stage-phone').contentFrame().locator('a[href^="#"]:visible').nth(1)
    - locator resolved to <a href="#pisa" data-closed="" class="ts-hover-card__trigger" data-slot="hover-card-trigger">Pisa</a>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <p>Handles order capture, carrier labels and return …</p> from <section class="dialog-preview__grid" aria-label="HoverCard examples">…</section> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <p>Handles order capture, carrier labels and return …</p> from <section class="dialog-preview__grid" aria-label="HoverCard examples">…</section> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    42 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <p>Handles order capture, carrier labels and return …</p> from <section class="dialog-preview__grid" aria-label="HoverCard examples">…</section> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Design system" [ref=e7] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=e9]:
        - link "Foundations" [ref=e10] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=e11] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=e12] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=e13] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=e14] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=e15] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
      - generic [ref=e16]:
        - button "Search ⌘K" [ref=e17] [cursor=pointer]:
          - generic [ref=e19]:
            - generic [ref=e23]: Search
            - generic [ref=e24]: ⌘K
        - button "العربية" [ref=e25] [cursor=pointer]
        - radiogroup "Theme" [ref=e28]:
          - radio "Light" [checked] [ref=e29] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=e32] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=e35] [cursor=pointer]
          - radio [aria-hidden]
  - generic [ref=e38]:
    - complementary "Components" [ref=e39]:
      - generic [ref=e40]:
        - searchbox "Filter components" [ref=e44]
        - generic [ref=e45]: /
      - link "All components 89" [ref=e46] [cursor=pointer]:
        - /url: /components?locale=en&dir=ltr&theme=light
        - generic [ref=e47]: All components
        - generic [ref=e48]: "89"
      - navigation "Categories" [ref=e49]:
        - button "Actions 10" [ref=e51] [cursor=pointer]:
          - generic [ref=e52]: Actions
          - generic [ref=e53]: "10"
        - button "Forms 21" [ref=e58] [cursor=pointer]:
          - generic [ref=e59]: Forms
          - generic [ref=e60]: "21"
        - generic [ref=e64]:
          - button "Feedback 13" [expanded] [ref=e65] [cursor=pointer]:
            - generic [ref=e66]: Feedback
            - generic [ref=e67]: "13"
          - list [ref=e71]:
            - listitem [ref=e72]:
              - link "AlertBanner" [ref=e73] [cursor=pointer]:
                - /url: /components/AlertBanner?locale=en&dir=ltr&theme=light
            - listitem [ref=e74]:
              - link "AlertDialog" [ref=e75] [cursor=pointer]:
                - /url: /components/AlertDialog?locale=en&dir=ltr&theme=light
            - listitem [ref=e76]:
              - link "Badge" [ref=e77] [cursor=pointer]:
                - /url: /components/Badge?locale=en&dir=ltr&theme=light
            - listitem [ref=e78]:
              - link "Dialog" [ref=e79] [cursor=pointer]:
                - /url: /components/Dialog?locale=en&dir=ltr&theme=light
            - listitem [ref=e80]:
              - link "Drawer" [ref=e81] [cursor=pointer]:
                - /url: /components/Drawer?locale=en&dir=ltr&theme=light
            - listitem [ref=e82]:
              - link "EmptyState" [ref=e83] [cursor=pointer]:
                - /url: /components/EmptyState?locale=en&dir=ltr&theme=light
            - listitem [ref=e84]:
              - link "HoverCard" [ref=e85] [cursor=pointer]:
                - /url: /components/HoverCard?locale=en&dir=ltr&theme=light
            - listitem [ref=e86]:
              - link "Kbd" [ref=e87] [cursor=pointer]:
                - /url: /components/Kbd?locale=en&dir=ltr&theme=light
            - listitem [ref=e88]:
              - link "Meter" [ref=e89] [cursor=pointer]:
                - /url: /components/Meter?locale=en&dir=ltr&theme=light
            - listitem [ref=e90]:
              - link "Popover" [ref=e91] [cursor=pointer]:
                - /url: /components/Popover?locale=en&dir=ltr&theme=light
            - listitem [ref=e92]:
              - link "Progress" [ref=e93] [cursor=pointer]:
                - /url: /components/Progress?locale=en&dir=ltr&theme=light
            - listitem [ref=e94]:
              - link "Skeleton" [ref=e95] [cursor=pointer]:
                - /url: /components/Skeleton?locale=en&dir=ltr&theme=light
            - listitem [ref=e96]:
              - link "Toast" [ref=e97] [cursor=pointer]:
                - /url: /components/Toast?locale=en&dir=ltr&theme=light
        - button "Data and charts 9" [ref=e99] [cursor=pointer]:
          - generic [ref=e100]: Data and charts
          - generic [ref=e101]: "9"
        - button "Chat and agents 20" [ref=e106] [cursor=pointer]:
          - generic [ref=e107]: Chat and agents
          - generic [ref=e108]: "20"
        - button "App shell 10" [ref=e113] [cursor=pointer]:
          - generic [ref=e114]: App shell
          - generic [ref=e115]: "10"
        - button "Workflow 6" [ref=e120] [cursor=pointer]:
          - generic [ref=e121]: Workflow
          - generic [ref=e122]: "6"
    - main "HoverCard" [ref=e126]:
      - generic [ref=e127]:
        - navigation "Breadcrumb" [ref=e128]:
          - link "Components" [ref=e129] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light
          - link "Feedback" [ref=e133] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light&group=feedback
          - generic [ref=e137]: HoverCard
        - generic [ref=e138]:
          - generic [ref=e139]:
            - heading "HoverCard" [level=1] [ref=e140]
            - generic [ref=e141]: OpenUI
          - paragraph [ref=e142]: Preview a link on hover or keyboard focus.
          - generic [ref=e143]:
            - button "Copy prompt" [ref=e144] [cursor=pointer]
            - status [ref=e153]
            - button "Copy code" [ref=e154] [cursor=pointer]
            - status [ref=e163]
            - button "Copy page" [ref=e164] [cursor=pointer]
            - status [ref=e173]
      - region "Live examples" [ref=e174]:
        - generic [ref=e175]:
          - radiogroup "Stage views" [ref=e176]:
            - radio "Preview" [checked] [ref=e177] [cursor=pointer]
            - radio [checked] [aria-hidden]
            - radio "Code" [ref=e178] [cursor=pointer]
            - radio [aria-hidden]
            - radio "OpenUI" [ref=e179] [cursor=pointer]
            - radio [aria-hidden]
          - generic [ref=e180]:
            - radiogroup "Preview language" [ref=e181]:
              - radio "English" [checked] [ref=e182] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "العربية" [ref=e183] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview theme" [ref=e184]:
              - radio "Light" [checked] [ref=e185] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "Dark" [ref=e189] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview width" [ref=e192]:
              - radio "Fit" [ref=e193] [cursor=pointer]
              - radio [aria-hidden]
              - radio "390px" [checked] [ref=e198] [cursor=pointer]
              - radio [checked] [aria-hidden]
            - button "Expand" [ref=e202] [cursor=pointer]
            - dialog [ref=e208]:
              - generic [ref=e209]:
                - heading "HoverCard" [level=2] [ref=e210]
                - button "Close" [ref=e211] [cursor=pointer]
              - iframe [active] [ref=e215]:
                - generic [ref=f2e3]:
                  - region "HoverCard examples" [ref=f2e4]:
                    - generic [ref=f2e5]:
                      - heading "Squadmate preview" [level=2] [ref=f2e6]
                      - generic [ref=f2e7]:
                        - link "Pisa, Running skill Pisa" [active] [ref=f2e8] [cursor=pointer]:
                          - /url: "#pisa"
                          - img "Pisa, Running skill" [ref=f2e9]
                          - generic [ref=f2e10]: Pisa
                        - generic [ref=f2e11]:
                          - generic [ref=f2e12]:
                            - img "Pisa, Running skill" [ref=f2e13]
                            - generic [ref=f2e14]:
                              - strong [ref=f2e15]: Pisa
                              - paragraph [ref=f2e16]: Orders squadmate
                            - generic [ref=f2e17]: Running
                          - paragraph [ref=f2e18]: Handles order capture, carrier labels and return checks for the store workspace.
                  - region "OpenUI fixture" [ref=f2e19]:
                    - link "Pisa" [ref=f2e22] [cursor=pointer]:
                      - /url: "#pisa"
      - region "API reference" [ref=e216]:
        - generic [ref=e217]:
          - region "Description" [ref=e218]:
            - heading "Description" [level=2] [ref=e219]
            - paragraph [ref=e220]:
              - text: Import
              - code [ref=e221]: HoverCard
              - text: ", its parts,"
              - code [ref=e222]: createHoverCardController
              - text: ", and the matching prop types from"
              - code [ref=e223]: "@tensquads/ui/react"
              - text: . HoverCard wraps UI SDK's
              - code [ref=e224]: "@ui-sdk/react/hover-card"
              - text: "parts:"
              - code [ref=e225]: HoverCard
              - text: ","
              - code [ref=e226]: HoverCardTrigger
              - text: ","
              - code [ref=e227]: HoverCardContent
              - text: ", and"
              - code [ref=e228]: HoverCardArrow
              - text: . Each part keeps its UI SDK
              - code [ref=e229]: data-slot
              - text: ","
              - code [ref=e230]: render
              - text: prop, open-state API, and forwarded props.
          - region "Props" [ref=e231]:
            - heading "Props" [level=2] [ref=e232]
            - generic [ref=e233]:
              - paragraph [ref=e234]:
                - text: Use HoverCard for a read-only preview of a link when the user hovers or focuses it. The trigger renders an anchor (
                - code [ref=e235]: <a>
                - text: ) and keeps normal link navigation. Anything shown in the card should also be reachable from the destination page because touch users follow the link directly. Use
                - code [ref=e236]: delay
                - text: and
                - code [ref=e237]: closeDelay
                - text: to tune open and close timing, and
                - code [ref=e238]: open
                - text: and
                - code [ref=e239]: onOpenChange
                - text: for controlled state.
                - code [ref=e240]: HoverCardContent
                - text: defaults
                - code [ref=e241]: sideOffset
                - text: to
                - code [ref=e242]: "8"
                - text: .
              - paragraph [ref=e243]:
                - text: The OpenUI definition accepts serializable
                - code [ref=e244]: triggerLabel
                - text: ","
                - code [ref=e245]: href
                - text: ","
                - code [ref=e246]: title
                - text: ", and"
                - code [ref=e247]: description
                - text: props. The OpenUI view loads its HoverCard parts after mounting in the browser and renders no server content.
              - paragraph [ref=e248]:
                - text: The trigger uses
                - code [ref=e249]: primary-soft
                - text: ","
                - code [ref=e250]: primary-soft-hover
                - text: ", and"
                - code [ref=e251]: radius-full
                - text: . The card uses
                - code [ref=e252]: surface-elevated
                - text: ","
                - code [ref=e253]: border-subtle
                - text: ","
                - code [ref=e254]: radius-xl
                - text: ","
                - code [ref=e255]: shadow-overlay
                - text: ", and"
                - code [ref=e256]: shadow-hairline
                - text: . Enter motion scales from
                - code [ref=e257]: "0.96"
                - text: to
                - code [ref=e258]: "1"
                - text: and fades in via
                - code [ref=e259]: data-starting-style
                - text: over
                - code [ref=e260]: "--ts-duration-enter"
                - text: and
                - code [ref=e261]: "--ts-ease-enter"
                - text: . Exit motion uses
                - code [ref=e262]: data-ending-style
                - text: over
                - code [ref=e263]: "--ts-duration-exit"
                - text: and
                - code [ref=e264]: "--ts-ease-exit"
                - text: . Reduced motion replaces scaling with a fade. Layout uses logical properties.
              - paragraph [ref=e265]: "Credits: motion recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK."
          - region "Usage" [ref=e266]:
            - heading "Usage" [level=2] [ref=e267]
            - generic [ref=e268]:
              - generic [ref=e269]:
                - generic [ref=e270]: tsx
                - generic [ref=e271]:
                  - button "Copy" [ref=e272] [cursor=pointer]
                  - status [ref=e281]
              - code [ref=e283]: "import { HoverCard, HoverCardContent, HoverCardTrigger } from \"@tensquads/ui/react\"; export function SquadmatePreview() { return ( <HoverCard> <HoverCardTrigger href=\"#pisa\">Pisa</HoverCardTrigger> <HoverCardContent> <strong>Pisa</strong> <p>Handles order capture, carrier labels and return checks.</p> </HoverCardContent> </HoverCard> ); }"
      - generic [ref=e284]:
        - heading "OpenUI fixture" [level=2] [ref=e285]
        - group [ref=e286]:
          - generic "Show fixture source" [ref=e287] [cursor=pointer]
      - navigation "Component pages" [ref=e288]:
        - 'link "Previous: Form" [ref=e289] [cursor=pointer]':
          - /url: /components/Form?locale=en&dir=ltr&theme=light
          - text: "← Previous: Form"
        - 'link "Next: Input" [ref=e290] [cursor=pointer]':
          - /url: /components/Input?locale=en&dir=ltr&theme=light
          - text: "Next: Input →"
    - complementary "On this page" [ref=e291]:
      - generic [ref=e292]:
        - generic [ref=e293]: On this page
        - navigation "On this page" [ref=e298]:
          - link "Overview" [ref=e299] [cursor=pointer]:
            - /url: "#overview"
          - link "Description" [ref=e300] [cursor=pointer]:
            - /url: "#description"
          - link "Props" [ref=e301] [cursor=pointer]:
            - /url: "#props"
          - link "Usage" [ref=e302] [cursor=pointer]:
            - /url: "#usage"
          - link "OpenUI fixture" [ref=e303] [cursor=pointer]:
            - /url: "#openui"
      - generic [ref=e304]:
        - heading "Ask your agent" [level=2] [ref=e305]
        - paragraph [ref=e306]: Paste the prompt into your coding agent to add HoverCard with --ts-* tokens and RTL support.
        - button "Copy prompt" [ref=e307] [cursor=pointer]
        - status [ref=e316]
  - contentinfo [ref=e317]:
    - generic [ref=e318]:
      - generic [ref=e319]: tensquads · Design system
      - navigation "Project resources" [ref=e320]:
        - link "GitHub" [ref=e321] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e322] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e323] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e324] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e325] [cursor=pointer]:
          - /url: /components/HoverCard.md
```

# Test source

```ts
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
  418 | 				const link = links.nth(index);
  419 | 				const hash = await link.getAttribute("href");
> 420 | 				await link.click();
      |                ^ Error: locator.click: Test timeout of 30000ms exceeded.
  421 | 				await expect
  422 | 					.poll(() => frame.locator("html").evaluate((html) => html.ownerDocument.defaultView?.location.hash))
  423 | 					.toBe(hash);
  424 | 				expect(page.url()).toBe(url);
  425 | 				await expect(page.locator(".site-shell")).toBeVisible();
  426 | 				await expect(stage).toBeVisible();
  427 | 			}
  428 | 			if (expanded) {
  429 | 				await page
  430 | 					.getByRole("dialog", { name, exact: true })
  431 | 					.getByRole("button", { name: "Close", exact: true })
  432 | 					.click();
  433 | 			}
  434 | 		}
  435 | 	});
  436 | }
  437 | 
```