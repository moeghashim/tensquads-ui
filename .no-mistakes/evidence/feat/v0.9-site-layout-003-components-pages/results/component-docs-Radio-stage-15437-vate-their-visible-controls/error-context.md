# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: component-docs.spec.ts >> Radio stage expanded labels activate their visible controls
- Location: e2e/component-docs.spec.ts:265:2

# Error details

```
Error: expect(locator).not.toBeChecked() failed

Locator: getByRole('dialog', { name: 'Radio', exact: true }).getByRole('radio', { name: 'Standard national carrier', exact: true })
Expected: not checked
Error: strict mode violation: getByRole('dialog', { name: 'Radio', exact: true }).getByRole('radio', { name: 'Standard national carrier', exact: true }) resolved to 2 elements:
    1) <button role="radio" type="button" tabindex="-1" class="ts-radio" data-slot="radio" data-unchecked="" aria-checked="false" id="preview-radio-carrier"></button> aka getByRole('region', { name: 'Radio states' }).getByRole('radio', { name: 'Standard national carrier' })
    2) <button role="radio" type="button" tabindex="-1" class="ts-radio" data-slot="radio" data-unchecked="" aria-checked="false"></button> aka getByRole('region', { name: 'OpenUI fixture' }).getByRole('radio', { name: 'Standard national carrier' })

Call log:
  - Expect "not toBeChecked" getByRole('dialog', { name: 'Radio', exact: true }).getByRole('radio', { name: 'Standard national carrier', exact: true }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Radio', exact: true }).getByRole('radio', { name: 'Standard national carrier', exact: true })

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
        - generic [ref=e57]:
          - button "Forms 21" [expanded] [ref=e58] [cursor=pointer]:
            - generic [ref=e59]: Forms
            - generic [ref=e60]: "21"
          - list [ref=e64]:
            - listitem [ref=e65]:
              - link "Autocomplete" [ref=e66] [cursor=pointer]:
                - /url: /components/Autocomplete?locale=en&dir=ltr&theme=light
            - listitem [ref=e67]:
              - link "Checkbox" [ref=e68] [cursor=pointer]:
                - /url: /components/Checkbox?locale=en&dir=ltr&theme=light
            - listitem [ref=e69]:
              - link "Combobox" [ref=e70] [cursor=pointer]:
                - /url: /components/Combobox?locale=en&dir=ltr&theme=light
            - listitem [ref=e71]:
              - link "CurrencyInput" [ref=e72] [cursor=pointer]:
                - /url: /components/CurrencyInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e73]:
              - link "DateRangePicker" [ref=e74] [cursor=pointer]:
                - /url: /components/DateRangePicker?locale=en&dir=ltr&theme=light
            - listitem [ref=e75]:
              - link "Field" [ref=e76] [cursor=pointer]:
                - /url: /components/Field?locale=en&dir=ltr&theme=light
            - listitem [ref=e77]:
              - link "FileInput" [ref=e78] [cursor=pointer]:
                - /url: /components/FileInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e79]:
              - link "Form" [ref=e80] [cursor=pointer]:
                - /url: /components/Form?locale=en&dir=ltr&theme=light
            - listitem [ref=e81]:
              - link "Input" [ref=e82] [cursor=pointer]:
                - /url: /components/Input?locale=en&dir=ltr&theme=light
            - listitem [ref=e83]:
              - link "NumberInput" [ref=e84] [cursor=pointer]:
                - /url: /components/NumberInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e85]:
              - link "OtpInput" [ref=e86] [cursor=pointer]:
                - /url: /components/OtpInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e87]:
              - link "PasswordInput" [ref=e88] [cursor=pointer]:
                - /url: /components/PasswordInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e89]:
              - link "PhoneInput" [ref=e90] [cursor=pointer]:
                - /url: /components/PhoneInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e91]:
              - link "Radio" [ref=e92] [cursor=pointer]:
                - /url: /components/Radio?locale=en&dir=ltr&theme=light
            - listitem [ref=e93]:
              - link "Rating" [ref=e94] [cursor=pointer]:
                - /url: /components/Rating?locale=en&dir=ltr&theme=light
            - listitem [ref=e95]:
              - link "Select" [ref=e96] [cursor=pointer]:
                - /url: /components/Select?locale=en&dir=ltr&theme=light
            - listitem [ref=e97]:
              - link "Slider" [ref=e98] [cursor=pointer]:
                - /url: /components/Slider?locale=en&dir=ltr&theme=light
            - listitem [ref=e99]:
              - link "Switch" [ref=e100] [cursor=pointer]:
                - /url: /components/Switch?locale=en&dir=ltr&theme=light
            - listitem [ref=e101]:
              - link "Textarea" [ref=e102] [cursor=pointer]:
                - /url: /components/Textarea?locale=en&dir=ltr&theme=light
            - listitem [ref=e103]:
              - link "TimeInput" [ref=e104] [cursor=pointer]:
                - /url: /components/TimeInput?locale=en&dir=ltr&theme=light
            - listitem [ref=e105]:
              - link "TokenInput" [ref=e106] [cursor=pointer]:
                - /url: /components/TokenInput?locale=en&dir=ltr&theme=light
        - button "Feedback 13" [ref=e108] [cursor=pointer]:
          - generic [ref=e109]: Feedback
          - generic [ref=e110]: "13"
        - button "Data and charts 9" [ref=e115] [cursor=pointer]:
          - generic [ref=e116]: Data and charts
          - generic [ref=e117]: "9"
        - button "Chat and agents 20" [ref=e122] [cursor=pointer]:
          - generic [ref=e123]: Chat and agents
          - generic [ref=e124]: "20"
        - button "App shell 10" [ref=e129] [cursor=pointer]:
          - generic [ref=e130]: App shell
          - generic [ref=e131]: "10"
        - button "Workflow 6" [ref=e136] [cursor=pointer]:
          - generic [ref=e137]: Workflow
          - generic [ref=e138]: "6"
    - main "Radio" [ref=e142]:
      - generic [ref=e143]:
        - navigation "Breadcrumb" [ref=e144]:
          - link "Components" [ref=e145] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light
          - link "Forms" [ref=e149] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light&group=forms
          - generic [ref=e153]: Radio
        - generic [ref=e154]:
          - generic [ref=e155]:
            - heading "Radio" [level=1] [ref=e156]
            - generic [ref=e157]: OpenUI
          - paragraph [ref=e158]: Choose one option from a short list.
          - generic [ref=e159]:
            - button "Copy prompt" [ref=e160] [cursor=pointer]
            - status [ref=e169]
            - button "Copy code" [ref=e170] [cursor=pointer]
            - status [ref=e179]
            - button "Copy page" [ref=e180] [cursor=pointer]
            - status [ref=e189]
      - region "Live examples" [ref=e190]:
        - generic [ref=e191]:
          - radiogroup "Stage views" [ref=e192]:
            - radio "Preview" [checked] [ref=e193] [cursor=pointer]
            - radio [checked] [aria-hidden]
            - radio "Code" [ref=e194] [cursor=pointer]
            - radio [aria-hidden]
            - radio "OpenUI" [ref=e195] [cursor=pointer]
            - radio [aria-hidden]
          - generic [ref=e196]:
            - radiogroup "Preview language" [ref=e197]:
              - radio "English" [checked] [ref=e198] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "العربية" [ref=e199] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview theme" [ref=e200]:
              - radio "Light" [checked] [ref=e201] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "Dark" [ref=e205] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview width" [ref=e208]:
              - radio "Fit" [checked] [ref=e209] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "390px" [ref=e214] [cursor=pointer]
              - radio [aria-hidden]
            - button "Expand" [ref=e218] [cursor=pointer]
            - dialog [ref=e224]:
              - generic [ref=e225]:
                - heading "Radio" [level=2] [ref=e226]
                - button "Close" [active] [ref=e227] [cursor=pointer]
              - generic [ref=e232]:
                - region "Radio states" [ref=e233]:
                  - radiogroup "Fulfillment channel" [ref=e234]:
                    - generic [ref=e235] [cursor=pointer]:
                      - radio "Same-day Riyadh courier" [checked] [ref=e236]
                      - radio [checked] [aria-hidden]
                      - generic [ref=e238]: Same-day Riyadh courier
                    - generic [ref=e239] [cursor=pointer]:
                      - radio "Standard national carrier" [ref=e240]
                      - radio [aria-hidden]
                      - generic [ref=e241]: Standard national carrier
                    - generic [ref=e242] [cursor=pointer]:
                      - radio "Store pickup" [ref=e243]
                      - radio [aria-hidden]
                      - generic [ref=e244]: Store pickup
                    - generic [ref=e245]:
                      - radio "International express (unavailable)" [disabled] [ref=e246]
                      - radio [disabled] [aria-hidden]
                      - generic [ref=e247]: International express (unavailable)
                - region "OpenUI fixture" [ref=e248]:
                  - generic [ref=e251]:
                    - generic [ref=e252]: Fulfillment channel
                    - radiogroup "Fulfillment channel" [ref=e253]:
                      - generic [ref=e254] [cursor=pointer]:
                        - radio "Same-day Riyadh courier" [checked] [ref=e255]
                        - radio [checked] [aria-hidden]
                        - generic [ref=e257]: Same-day Riyadh courier
                      - generic [ref=e258] [cursor=pointer]:
                        - radio "Standard national carrier" [ref=e259]
                        - radio [aria-hidden]
                        - generic [ref=e260]: Standard national carrier
                      - generic [ref=e261] [cursor=pointer]:
                        - radio "Store pickup" [ref=e262]
                        - radio [aria-hidden]
                        - generic [ref=e263]: Store pickup
      - region "API reference" [ref=e264]:
        - generic [ref=e265]:
          - region "Description" [ref=e266]:
            - heading "Description" [level=2] [ref=e267]
            - paragraph [ref=e268]:
              - text: Import
              - code [ref=e269]: RadioGroup
              - text: ","
              - code [ref=e270]: Radio
              - text: ", and"
              - code [ref=e271]: RadioIndicator
              - text: from
              - code [ref=e272]: "@tensquads/ui/react"
              - text: . They wrap the UI SDK radio parts from
              - code [ref=e273]: "@ui-sdk/react/radio"
              - text: and preserve their slots,
              - code [ref=e274]: render
              - text: props, value state, callbacks, and forwarded props.
          - region "Props" [ref=e275]:
            - heading "Props" [level=2] [ref=e276]
            - generic [ref=e277]:
              - paragraph [ref=e278]:
                - text: Use
                - code [ref=e279]: defaultValue
                - text: or controlled
                - code [ref=e280]: value
                - text: with
                - code [ref=e281]: onValueChange(value, details)
                - text: "on"
                - code [ref=e282]: RadioGroup
                - text: . Give the group a visible label through
                - code [ref=e283]: FieldLabel
                - text: ","
                - code [ref=e284]: aria-label
                - text: ", or"
                - code [ref=e285]: aria-labelledby
                - text: . Tab enters the group on the checked radio or the first enabled radio. Arrow keys move and select options, skipping disabled items. Space checks the focused radio; Enter submits its form.
              - heading "Motion" [level=3] [ref=e286]
              - paragraph [ref=e287]:
                - text: The inner dot pops from scale
                - code [ref=e288]: "0.5"
                - text: to
                - code [ref=e289]: "1"
                - text: with
                - code [ref=e290]: "--ts-duration-basic"
                - text: and
                - code [ref=e291]: "--ts-ease-pop"
                - text: . Pressing the radio scales to
                - code [ref=e292]: "0.97"
                - text: with
                - code [ref=e293]: "--ts-duration-press"
                - text: . Reduced motion replaces scale with a fade.
              - heading "OpenUI" [level=3] [ref=e294]
              - paragraph [ref=e295]:
                - text: The OpenUI definition accepts
                - code [ref=e296]: Radio(label, options, value, disabled, name)
                - text: . Supply 2–6 distinct, non-empty option strings. If supplied,
                - code [ref=e297]: value
                - text: must match an option. Omit it to select the first option. Invalid props render no control and register no form default. See
                - link "Form" [ref=e298] [cursor=pointer]:
                  - /url: ../Form/Form.md
                - text: for field names, submitted value types, streaming, and locking.
              - paragraph [ref=e299]: "Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens."
          - region "Usage" [ref=e300]:
            - heading "Usage" [level=2] [ref=e301]
            - generic [ref=e302]:
              - generic [ref=e303]:
                - generic [ref=e304]: tsx
                - generic [ref=e305]:
                  - button "Copy" [ref=e306] [cursor=pointer]
                  - status [ref=e315]
              - code [ref=e317]: "import { Radio, RadioGroup, RadioIndicator } from \"@tensquads/ui/react\"; <RadioGroup aria-label=\"Fulfillment channel\" defaultValue=\"courier\"> <label className=\"ts-radio-option\"> <Radio value=\"courier\"> <RadioIndicator /> </Radio> <span>Same-day Riyadh courier</span> </label> <label className=\"ts-radio-option\"> <Radio value=\"pickup\"> <RadioIndicator /> </Radio> <span>Store pickup</span> </label> </RadioGroup>;"
      - generic [ref=e318]:
        - heading "OpenUI fixture" [level=2] [ref=e319]
        - group [ref=e320]:
          - generic "Show fixture source" [ref=e321] [cursor=pointer]
      - navigation "Component pages" [ref=e322]:
        - 'link "Previous: Popover" [ref=e323] [cursor=pointer]':
          - /url: /components/Popover?locale=en&dir=ltr&theme=light
          - text: "← Previous: Popover"
        - 'link "Next: Rating" [ref=e324] [cursor=pointer]':
          - /url: /components/Rating?locale=en&dir=ltr&theme=light
          - text: "Next: Rating →"
    - complementary "On this page" [ref=e325]:
      - generic [ref=e326]:
        - generic [ref=e327]: On this page
        - navigation "On this page" [ref=e332]:
          - link "Overview" [ref=e333] [cursor=pointer]:
            - /url: "#overview"
          - link "Description" [ref=e334] [cursor=pointer]:
            - /url: "#description"
          - link "Props" [ref=e335] [cursor=pointer]:
            - /url: "#props"
          - link "Usage" [ref=e336] [cursor=pointer]:
            - /url: "#usage"
          - link "OpenUI fixture" [ref=e337] [cursor=pointer]:
            - /url: "#openui"
      - generic [ref=e338]:
        - heading "Ask your agent" [level=2] [ref=e339]
        - paragraph [ref=e340]: Paste the prompt into your coding agent to add Radio with --ts-* tokens and RTL support.
        - button "Copy prompt" [ref=e341] [cursor=pointer]
        - status [ref=e350]
  - contentinfo [ref=e351]:
    - generic [ref=e352]:
      - generic [ref=e353]: tensquads · Design system
      - navigation "Project resources" [ref=e354]:
        - link "GitHub" [ref=e355] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e356] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e357] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e358] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e359] [cursor=pointer]:
          - /url: /components/Radio.md
```

# Test source

```ts
  170 | 	const button = code.getByRole("button");
  171 | 	await button.click();
  172 | 	await expect(button).toHaveAccessibleName("Copied");
  173 | 	await expect(code.getByRole("status")).toHaveText("Copied");
  174 | 	expect(await page.evaluate(() => sessionStorage.getItem("copied-code"))).toBe(content);
  175 | });
  176 | 
  177 | test("copied confirmation is also the accessible button name", async ({ page }) => {
  178 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Button");
  179 | 	await page.evaluate(() => {
  180 | 		Object.defineProperty(navigator, "clipboard", {
  181 | 			configurable: true,
  182 | 			value: { writeText: async () => undefined },
  183 | 		});
  184 | 	});
  185 | 	const code = page.locator(".button-preview__row .copyable-code").first();
  186 | 	const button = code.getByRole("button");
  187 | 	await button.click();
  188 | 	await expect(button).toHaveAccessibleName("Copied");
  189 | 	await expect(code.getByRole("status")).toHaveText("Copied");
  190 | });
  191 | 
  192 | test("component page uses three-column DocsLayout with stage controls, rail and expand dialog", async ({ page }) => {
  193 | 	test.skip(!isRouteSelected("/components/Timeline"), "Route /components/Timeline not in E2E_ROUTES");
  194 | 	await page.setViewportSize({ width: 1440, height: 900 });
  195 | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components/Timeline");
  196 | 
  197 | 	await expect(page.locator('[data-layout="docs"][data-layout-variant="article"]')).toBeVisible();
  198 | 	const sidebar = page.locator(".sl-sidebar");
  199 | 	const rail = page.locator(".sl-rail");
  200 | 	await expect(sidebar).toBeVisible();
  201 | 	await expect(rail).toBeVisible();
  202 | 	await expect(sidebar.getByRole("link", { name: "Timeline", exact: true })).toHaveAttribute("aria-current", "page");
  203 | 
  204 | 	const crumb = page.getByRole("navigation", { name: "Breadcrumb" });
  205 | 	await expect(crumb.getByRole("link", { name: "Components", exact: true })).toBeVisible();
  206 | 	await expect(crumb.getByRole("link", { name: "Data and charts", exact: true })).toBeVisible();
  207 | 	await expect(crumb.locator('[aria-current="page"]')).toHaveText("Timeline");
  208 | 
  209 | 	await expect(page.locator(".doc-head .idx-card__pill")).toHaveText("OpenUI");
  210 | 	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy prompt" })).toBeVisible();
  211 | 	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy code" })).toBeVisible();
  212 | 	await expect(page.locator(".doc-actions").getByRole("button", { name: "Copy page" })).toBeVisible();
  213 | 	await expect(rail.getByRole("navigation", { name: "On this page" })).toBeVisible();
  214 | 	await expect(rail.getByRole("heading", { name: "Ask your agent" })).toBeVisible();
  215 | 
  216 | 	const stage = page.locator(".stage-box");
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
> 270 | 		await expect(control).not.toBeChecked();
      |                             ^ Error: expect(locator).not.toBeChecked() failed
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
  317 | 			await expect(canvas).toHaveAttribute("data-theme", "light");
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
```