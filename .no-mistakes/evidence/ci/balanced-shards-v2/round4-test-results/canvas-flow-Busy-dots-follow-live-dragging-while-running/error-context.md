# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: canvas-flow.spec.ts >> Busy dots follow live dragging while running
- Location: e2e/canvas-flow.spec.ts:162:2

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('[data-edge-id="start-classify"]').locator('.ts-canvas__edge')
Expected: "M472,372.5 C460,372.5 460,330.5 448,330.5"
Received: "M380.84375,372.5 C414.421875,372.5 414.421875,330.5 448,330.5"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" locator('[data-edge-id="start-classify"]').locator('.ts-canvas__edge') with timeout 5000ms
  - waiting for locator('[data-edge-id="start-classify"]').locator('.ts-canvas__edge')
    14 × locator resolved to <path class="ts-canvas__edge" data-slot="workflow-canvas-path" d="M380.84375,372.5 C414.421875,372.5 414.421875,330.5 448,330.5"></path>
       - unexpected value "M380.84375,372.5 C414.421875,372.5 414.421875,330.5 448,330.5"

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - main [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - button "Site navigation" [ref=e7] [cursor=pointer]
        - navigation "Breadcrumb" [ref=e13]:
          - link "Design system" [ref=e14] [cursor=pointer]:
            - /url: /?locale=en&dir=ltr&theme=light
          - generic [aria-hidden] [ref=e15]: /
          - link "Nodes" [ref=e16] [cursor=pointer]:
            - /url: /workflows?locale=en&dir=ltr&theme=light
          - generic [aria-hidden] [ref=e17]: /
          - heading "Support triage" [level=1] [ref=e18]
        - generic [ref=e19]: Running
      - generic [ref=e21]:
        - button "Pause" [ref=e22] [cursor=pointer]
        - button "Guide" [pressed] [ref=e29] [cursor=pointer]
        - button "Tidy layout ⌘⇧L" [ref=e32] [cursor=pointer]:
          - generic [ref=e34]:
            - text: Tidy layout
            - generic [ref=e37]: ⌘⇧L
        - button "Search ⌘K" [ref=e38] [cursor=pointer]:
          - generic [ref=e40]:
            - text: Search
            - generic [ref=e43]: ⌘K
    - generic [ref=e44]:
      - region "Workflow canvas" [ref=e45]:
        - listbox "Workflow canvas":
          - option "Start" [active] [selected] [ref=e52]
          - 'option "Classify: Classify request Logic · classify Refund Question Other" [ref=e61]':
            - generic [ref=e62]: "Classify:"
            - generic [ref=e63]:
              - generic [ref=e69]:
                - generic [ref=e70]: Classify request
                - generic [ref=e71]: Logic · classify
              - generic [ref=e72]:
                - generic [ref=e73]: Refund
                - generic [ref=e76]: Question
                - generic [ref=e79]: Other
          - 'option "Agent: Refund agent Agent · Pisa" [ref=e82]':
            - generic [ref=e83]: "Agent:"
            - generic [ref=e90]:
              - generic [ref=e91]: Refund agent
              - generic [ref=e92]: Agent · Pisa
          - 'option "Agent: Answer from FAQ Agent · Delphi" [ref=e94]':
            - generic [ref=e95]: "Agent:"
            - generic [ref=e102]:
              - generic [ref=e103]: Answer from FAQ
              - generic [ref=e104]: Agent · Delphi
          - 'option "Needs you User approval: Ask a person Logic · user approval" [ref=e106]':
            - generic [ref=e107]: Needs you
            - generic [ref=e109]: "User approval:"
            - generic [ref=e116]:
              - generic [ref=e117]: Ask a person
              - generic [ref=e118]: Logic · user approval
          - option "End" [ref=e120]
        - toolbar "Canvas tools" [ref=e129]:
          - button "Pan (V)" [ref=e130] [cursor=pointer]
          - button "Select (S)" [pressed] [ref=e134] [cursor=pointer]
          - separator [ref=e138]
          - button "Undo (⌘Z)" [disabled] [ref=e139]
          - button "Redo (⌘⇧Z)" [disabled] [ref=e142]
      - generic [ref=e145]:
        - button "Add a step A" [ref=e146] [cursor=pointer]:
          - generic [ref=e148]:
            - text: Add a step
            - generic [ref=e149]: A
        - toolbar "Add a step" [ref=e150]:
          - group "Core" [ref=e151]:
            - button "Agent" [ref=e153] [cursor=pointer]
          - group "Logic" [ref=e158]:
            - button "Classify" [ref=e160] [cursor=pointer]
            - button "If/else" [ref=e165] [cursor=pointer]
            - button "While" [ref=e170] [cursor=pointer]
            - button "User approval" [ref=e175] [cursor=pointer]
          - group "Tools" [ref=e180]:
            - button "File search" [ref=e182] [cursor=pointer]
            - button "Guardrails" [ref=e187] [cursor=pointer]
            - button "MCP" [ref=e192] [cursor=pointer]
          - group "Data" [ref=e197]:
            - button "Transform" [ref=e199] [cursor=pointer]
            - button "Set state" [ref=e204] [cursor=pointer]
          - group "Other" [ref=e209]:
            - button "Note" [ref=e211] [cursor=pointer]
            - button "End" [ref=e216] [cursor=pointer]
      - complementary [ref=e222]:
        - generic [ref=e223]:
          - heading "How to build a workflow" [level=2] [ref=e224]
          - button "Hide guide" [ref=e225] [cursor=pointer]
        - list [ref=e230]:
          - listitem [ref=e231]:
            - generic [ref=e232]:
              - strong [ref=e233]: Add
              - generic [ref=e234]: A
            - paragraph [ref=e235]: Drag a step from the palette, or press it
          - listitem [ref=e236]:
            - generic [ref=e237]:
              - strong [ref=e238]: Commands
              - generic [ref=e239]: ⌘K
            - paragraph [ref=e240]: Jump to steps, run actions, or switch pages
          - listitem [ref=e241]:
            - generic [ref=e242]:
              - strong [ref=e243]: Connect
              - generic [ref=e244]: Inspector
            - paragraph [ref=e245]: Drag from the dot on a step’s edge to the next step
          - listitem [ref=e246]:
            - generic [ref=e247]:
              - strong [ref=e248]: Move
              - generic [ref=e249]: ⇧ arrows
            - paragraph [ref=e250]: Drag a step, or nudge it with the keyboard
          - listitem [ref=e251]:
            - generic [ref=e252]:
              - strong [ref=e253]: Delete
              - generic [ref=e254]: ⌫
            - paragraph [ref=e255]: Select a step and remove it
          - listitem [ref=e256]:
            - generic [ref=e257]:
              - strong [ref=e258]: Undo
              - generic [ref=e259]: ⌘Z
            - paragraph [ref=e260]: Take back any change
      - region [ref=e261]:
        - generic [ref=e263]:
          - heading "Start" [level=2] [ref=e264]
          - paragraph [ref=e265]: Start · selected
        - generic [ref=e266]:
          - generic [ref=e267]:
            - generic [ref=e268]: Title
            - textbox "Title" [ref=e269]: Start
          - generic [ref=e270]:
            - generic [ref=e271]: Instructions
            - textbox "Instructions" [ref=e273]
        - generic [ref=e274]:
          - region "Connections" [ref=e275]:
            - heading "Connections" [level=3] [ref=e276]
            - list [ref=e277]:
              - listitem [ref=e278]:
                - generic [ref=e279]: To Classify request
                - generic [ref=e280]: output
            - combobox "+ Connect to a step" [ref=e281] [cursor=pointer]
            - textbox [aria-hidden]: classify
          - generic [ref=e287]:
            - button "Duplicate ⌘D" [ref=e288] [cursor=pointer]:
              - generic [ref=e290]:
                - text: Duplicate
                - generic [ref=e291]: ⌘D
            - button "Delete step ⌫" [ref=e292] [cursor=pointer]:
              - generic [ref=e294]:
                - text: Delete step
                - generic [ref=e295]: ⌫
```

# Test source

```ts
  95  | 					Number(match[3]),
  96  | 					match[4] === undefined ? 1 : Number(match[4]),
  97  | 				];
  98  | 			};
  99  | 			const blend = (
  100 | 				fg: [number, number, number],
  101 | 				bg: [number, number, number],
  102 | 				alpha: number,
  103 | 			): [number, number, number] => [
  104 | 				fg[0] * alpha + bg[0] * (1 - alpha),
  105 | 				fg[1] * alpha + bg[1] * (1 - alpha),
  106 | 				fg[2] * alpha + bg[2] * (1 - alpha),
  107 | 			];
  108 | 			const luminance = ([r, g, b]: [number, number, number]) => {
  109 | 				const channel = (c: number) => {
  110 | 					const s = c / 255;
  111 | 					return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  112 | 				};
  113 | 				return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  114 | 			};
  115 | 			const canvasBg = parseRgb(getComputedStyle(root).backgroundColor);
  116 | 			const baseBg: [number, number, number] = [canvasBg[0], canvasBg[1], canvasBg[2]];
  117 | 			const labels = [
  118 | 				...root.querySelectorAll<HTMLElement>(".ts-node__title, .ts-node__meta, .ts-node__branch-label"),
  119 | 			];
  120 | 			return labels.map((label) => {
  121 | 				const fg = parseRgb(getComputedStyle(label).color);
  122 | 				let bg: [number, number, number] = baseBg;
  123 | 				let opacity = 1;
  124 | 				let current: HTMLElement | null = label;
  125 | 				let foundBg = false;
  126 | 				while (current && current !== root) {
  127 | 					const style = getComputedStyle(current);
  128 | 					opacity *= Number(style.opacity);
  129 | 					if (!foundBg) {
  130 | 						const parsed = parseRgb(style.backgroundColor);
  131 | 						if (parsed[3] > 0) {
  132 | 							bg = blend([parsed[0], parsed[1], parsed[2]], baseBg, parsed[3]);
  133 | 							foundBg = true;
  134 | 						}
  135 | 					}
  136 | 					current = current.parentElement;
  137 | 				}
  138 | 				const effectiveBg = blend(bg, baseBg, opacity);
  139 | 				const effectiveFg = blend([fg[0], fg[1], fg[2]], effectiveBg, fg[3] * opacity);
  140 | 				const l1 = luminance(effectiveFg);
  141 | 				const l2 = luminance(effectiveBg);
  142 | 				const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  143 | 				const nodeEl = label.closest<HTMLElement>("[data-node-id]");
  144 | 				return {
  145 | 					nodeId: nodeEl?.dataset.nodeId ?? "",
  146 | 					dimmed: nodeEl?.dataset.dim === "true",
  147 | 					role: label.className,
  148 | 					ratio: Number(ratio.toFixed(2)),
  149 | 				};
  150 | 			});
  151 | 		});
  152 | 
  153 | 		expect(contrasts.some((entry) => entry.dimmed && entry.role.includes("ts-node__title"))).toBe(true);
  154 | 		expect(contrasts.some((entry) => entry.dimmed && entry.role.includes("ts-node__meta"))).toBe(true);
  155 | 		for (const entry of contrasts) {
  156 | 			expect(entry.ratio, `${entry.nodeId} ${entry.role} (${theme})`).toBeGreaterThanOrEqual(4.5);
  157 | 		}
  158 | 	});
  159 | }
  160 | 
  161 | for (const motion of ["running", "paused", "reduced"] as const) {
  162 | 	test(`Busy dots follow live dragging while ${motion}`, async ({ page }) => {
  163 | 		await page.setViewportSize({ width: 1440, height: 900 });
  164 | 		await page.emulateMedia({ reducedMotion: motion === "reduced" ? "reduce" : "no-preference" });
  165 | 		await openPreview(page, enLight, "/nodes");
  166 | 		if (motion === "paused") {
  167 | 			await page.getByRole("button", { name: "Pause", exact: true }).click();
  168 | 		}
  169 | 		const edge = page.locator('[data-edge-id="start-classify"]');
  170 | 		const visible = edge.locator(".ts-canvas__edge");
  171 | 		for (const id of ["start", "classify"]) {
  172 | 			const node = page.locator(`[data-node-id="${id}"]`);
  173 | 			await node.focus();
  174 | 			const box = await node.boundingBox();
  175 | 			if (!box) throw new Error("Missing node bounds");
  176 | 			const before = await visible.getAttribute("d");
  177 | 			await page.mouse.move(box.x + box.width / 2, box.y + 20);
  178 | 			await page.mouse.down();
  179 | 			await page.mouse.move(box.x + box.width / 2 + 25, box.y + 55, { steps: 4 });
  180 | 			await expect(visible).not.toHaveAttribute("d", before!);
  181 | 			await expect
  182 | 				.poll(() =>
  183 | 					edge.evaluate((element) => {
  184 | 						const path = element.querySelector<SVGPathElement>(".ts-canvas__edge")!;
  185 | 						const expected = document.createElement("span");
  186 | 						expected.style.offsetPath = `path("${path.getAttribute("d")}")`;
  187 | 						return [...element.querySelectorAll("[data-flow-dot]")].every(
  188 | 							(dot) => getComputedStyle(dot).offsetPath === expected.style.offsetPath,
  189 | 						);
  190 | 					}),
  191 | 				)
  192 | 				.toBe(true);
  193 | 			await page.keyboard.press("Escape");
  194 | 			await page.mouse.up();
> 195 | 			await expect(visible).toHaveAttribute("d", before!);
      |                          ^ Error: expect(locator).toHaveAttribute(expected) failed
  196 | 		}
  197 | 	});
  198 | }
  199 | 
  200 | test("Phone commands reveal added and offscreen steps at 390px", async ({ page }) => {
  201 | 	await page.setViewportSize({ width: 390, height: 844 });
  202 | 	await openPreview(page, enLight, "/nodes");
  203 | 	const moreActions = page.getByRole("button", { name: "Workflow actions", exact: true });
  204 | 	const dialog = page.getByRole("dialog");
  205 | 	const openSearch = async () => {
  206 | 		await moreActions.click();
  207 | 		await page.getByRole("menuitem", { name: /Search/ }).click();
  208 | 		await expect(dialog).toBeVisible();
  209 | 	};
  210 | 	const addAgent = async () => {
  211 | 		await openSearch();
  212 | 		await dialog.getByRole("option", { name: "Agent", exact: true }).first().click();
  213 | 		await expect(dialog).toBeHidden();
  214 | 	};
  215 | 	for (let index = 0; index < 12; index++) await addAgent();
  216 | 	const last = page.locator('.builder-phone-step[data-node-id="step-12"]');
  217 | 	await expect(last).toHaveAttribute("aria-pressed", "true");
  218 | 	await expect(last).toBeInViewport({ ratio: 1 });
  219 | 	const first = page.locator('.builder-phone-step[data-node-id="start"]');
  220 | 	await expect(first).not.toBeInViewport();
  221 | 	await openSearch();
  222 | 	await dialog.getByRole("option", { name: (await first.locator("strong").textContent())!, exact: true }).click();
  223 | 	await expect(dialog).toBeHidden();
  224 | 	await expect(first).toHaveAttribute("aria-pressed", "true");
  225 | 	await expect(first).toBeInViewport({ ratio: 1 });
  226 | 	await openSearch();
  227 | 	await dialog.getByRole("option", { name: "Agent", exact: true }).last().click();
  228 | 	await expect(dialog).toBeHidden();
  229 | 	await expect(last).toHaveAttribute("aria-pressed", "true");
  230 | 	await expect(last).toBeInViewport({ ratio: 1 });
  231 | });
  232 | 
  233 | test("Nodes shows a vertical step summary on phones at 390px", async ({ page }) => {
  234 | 	await page.setViewportSize({ width: 390, height: 844 });
  235 | 	await openPreview(page, enLight, "/nodes");
  236 | 
  237 | 	const phoneFlow = page.locator(".builder-phone-flow");
  238 | 	await expect(phoneFlow).toBeVisible();
  239 | 	await expect(page.locator('[data-slot="workflow-canvas"]')).toHaveCount(0);
  240 | 	await expect(phoneFlow.locator('[data-node-id="refund"]')).toHaveAttribute("aria-pressed", "true");
  241 | 	await expect(phoneFlow.locator('[data-node-id="refund"]')).toHaveAttribute("data-path", "true");
  242 | 	await expect(phoneFlow.locator('[data-node-id="approval"]')).toHaveAttribute("data-state", "needs-you");
  243 | 	await expect(phoneFlow.getByText("Needs you", { exact: true })).toBeVisible();
  244 | 
  245 | 	await phoneFlow.locator('[data-node-id="faq"]').click();
  246 | 	await expect(phoneFlow.locator('[data-node-id="faq"]')).toHaveAttribute("aria-pressed", "true");
  247 | 	await expect(phoneFlow.locator('[data-node-id="faq"]')).toHaveAttribute("data-path", "true");
  248 | 
  249 | 	await expectNoHorizontalScroll(page);
  250 | 	await expectAccessible(page);
  251 | });
  252 | 
  253 | test("Nodes builder guide shows phone copy at 390px and desktop copy at 1440px", async ({ page }) => {
  254 | 	await page.setViewportSize({ width: 390, height: 844 });
  255 | 	await openPreview(page, enLight, "/nodes");
  256 | 
  257 | 	const guide = page.locator(".builder-guide");
  258 | 	await expect(guide).toBeVisible();
  259 | 	await expect(guide.locator("li")).toHaveCount(4);
  260 | 	await expect(guide).toContainText("Tap a step in the list to select it");
  261 | 	await expect(guide).toContainText("Open Inspector to edit settings, connections, or delete");
  262 | 	await expect(guide).toContainText("Use Search to jump to any step in the workflow");
  263 | 	await expect(guide).toContainText("Use Add a step or Search commands to add a step");
  264 | 	await expect(guide).not.toContainText(/drag/i);
  265 | 	await expectNoHorizontalScroll(page);
  266 | 
  267 | 	await page.setViewportSize({ width: 1440, height: 900 });
  268 | 	await expect(guide.locator("li")).toHaveCount(6);
  269 | 	await expect(guide).toContainText("Drag a step from the palette, or press it");
  270 | 	await expect(guide).toContainText("Drag from the dot on a step’s edge to the next step");
  271 | 	await expect(guide).toContainText("Drag a step, or nudge it with the keyboard");
  272 | });
  273 | 
  274 | test("Canvas flow mirrors its graph in RTL", async ({ page }) => {
  275 | 	await openPreview(page, arLight, "/nodes");
  276 | 	await expect(page.locator('[data-slot="workflow-canvas"] svg > g')).toHaveAttribute("transform", "scale(-1 1)");
  277 | });
  278 | 
```