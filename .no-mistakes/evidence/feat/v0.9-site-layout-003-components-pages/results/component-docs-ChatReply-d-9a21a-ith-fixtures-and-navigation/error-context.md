# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: component-docs.spec.ts >> ChatReply docs load with fixtures and navigation
- Location: e2e/component-docs.spec.ts:35:2

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('main h1')
Expected: "ChatReply"
Error: strict mode violation: locator('main h1') resolved to 2 elements:
    1) <h1 lang="en" dir="ltr">ChatReply</h1> aka getByRole('heading', { name: 'ChatReply' })
    2) <h1>Deployment status</h1> aka getByRole('heading', { name: 'Deployment status' })

Call log:
  - Expect "toHaveText" locator('main h1') with timeout 5000ms
  - waiting for locator('main h1')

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
        - button "Feedback 13" [ref=e65] [cursor=pointer]:
          - generic [ref=e66]: Feedback
          - generic [ref=e67]: "13"
        - button "Data and charts 9" [ref=e72] [cursor=pointer]:
          - generic [ref=e73]: Data and charts
          - generic [ref=e74]: "9"
        - generic [ref=e78]:
          - button "Chat and agents 20" [expanded] [ref=e79] [cursor=pointer]:
            - generic [ref=e80]: Chat and agents
            - generic [ref=e81]: "20"
          - list [ref=e85]:
            - listitem [ref=e86]:
              - link "AgentRun" [ref=e87] [cursor=pointer]:
                - /url: /components/AgentRun?locale=en&dir=ltr&theme=light
            - listitem [ref=e88]:
              - link "ApprovalCard" [ref=e89] [cursor=pointer]:
                - /url: /components/ApprovalCard?locale=en&dir=ltr&theme=light
            - listitem [ref=e90]:
              - link "Avatar" [ref=e91] [cursor=pointer]:
                - /url: /components/Avatar?locale=en&dir=ltr&theme=light
            - listitem [ref=e92]:
              - link "AvatarStack" [ref=e93] [cursor=pointer]:
                - /url: /components/AvatarStack?locale=en&dir=ltr&theme=light
            - listitem [ref=e94]:
              - link "BranchSwitcher" [ref=e95] [cursor=pointer]:
                - /url: /components/BranchSwitcher?locale=en&dir=ltr&theme=light
            - listitem [ref=e96]:
              - link "BulkGeneration" [ref=e97] [cursor=pointer]:
                - /url: /components/BulkGeneration?locale=en&dir=ltr&theme=light
            - listitem [ref=e98]:
              - link "Chat" [ref=e99] [cursor=pointer]:
                - /url: /components/Chat?locale=en&dir=ltr&theme=light
            - listitem [ref=e100]:
              - link "ChatLauncher" [ref=e101] [cursor=pointer]:
                - /url: /components/ChatLauncher?locale=en&dir=ltr&theme=light
            - listitem [ref=e102]:
              - link "ChatReply" [ref=e103] [cursor=pointer]:
                - /url: /components/ChatReply?locale=en&dir=ltr&theme=light
            - listitem [ref=e104]:
              - link "Citation" [ref=e105] [cursor=pointer]:
                - /url: /components/Citation?locale=en&dir=ltr&theme=light
            - listitem [ref=e106]:
              - link "Feedback" [ref=e107] [cursor=pointer]:
                - /url: /components/Feedback?locale=en&dir=ltr&theme=light
            - listitem [ref=e108]:
              - link "GoalCard" [ref=e109] [cursor=pointer]:
                - /url: /components/GoalCard?locale=en&dir=ltr&theme=light
            - listitem [ref=e110]:
              - link "GenerationQueue" [ref=e111] [cursor=pointer]:
                - /url: /components/GenerationQueue?locale=en&dir=ltr&theme=light
            - listitem [ref=e112]:
              - link "OwnerMessageView" [ref=e113] [cursor=pointer]:
                - /url: /components/OwnerMessageView?locale=en&dir=ltr&theme=light
            - listitem [ref=e114]:
              - link "RunWaterfall" [ref=e115] [cursor=pointer]:
                - /url: /components/RunWaterfall?locale=en&dir=ltr&theme=light
            - listitem [ref=e116]:
              - link "Squadmate" [ref=e117] [cursor=pointer]:
                - /url: /components/Squadmate?locale=en&dir=ltr&theme=light
            - listitem [ref=e118]:
              - link "StarterCards" [ref=e119] [cursor=pointer]:
                - /url: /components/StarterCards?locale=en&dir=ltr&theme=light
            - listitem [ref=e120]:
              - link "Suggestions" [ref=e121] [cursor=pointer]:
                - /url: /components/Suggestions?locale=en&dir=ltr&theme=light
            - listitem [ref=e122]:
              - link "LiveRuns" [ref=e123] [cursor=pointer]:
                - /url: /components/LiveRuns?locale=en&dir=ltr&theme=light
            - listitem [ref=e124]:
              - link "TaskQueue" [ref=e125] [cursor=pointer]:
                - /url: /components/TaskQueue?locale=en&dir=ltr&theme=light
        - button "App shell 10" [ref=e127] [cursor=pointer]:
          - generic [ref=e128]: App shell
          - generic [ref=e129]: "10"
        - button "Workflow 6" [ref=e134] [cursor=pointer]:
          - generic [ref=e135]: Workflow
          - generic [ref=e136]: "6"
    - main "ChatReply" [ref=e140]:
      - generic [ref=e141]:
        - navigation "Breadcrumb" [ref=e142]:
          - link "Components" [ref=e143] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light
          - link "Chat and agents" [ref=e147] [cursor=pointer]:
            - /url: /components?locale=en&dir=ltr&theme=light&group=chat
          - generic [ref=e151]: ChatReply
        - generic [ref=e152]:
          - heading "ChatReply" [level=1] [ref=e154]
          - paragraph [ref=e155]: Render Markdown and inline OpenUI.
          - generic [ref=e156]:
            - button "Copy prompt" [ref=e157] [cursor=pointer]
            - status [ref=e166]
            - button "Copy code" [ref=e167] [cursor=pointer]
            - status [ref=e176]
            - button "Copy page" [ref=e177] [cursor=pointer]
            - status [ref=e186]
      - region "Live examples" [ref=e187]:
        - generic [ref=e188]:
          - radiogroup "Stage views" [ref=e189]:
            - radio "Preview" [checked] [ref=e190] [cursor=pointer]
            - radio [checked] [aria-hidden]
            - radio "Code" [ref=e191] [cursor=pointer]
            - radio [aria-hidden]
            - radio "OpenUI" [ref=e192] [cursor=pointer]
            - radio [aria-hidden]
          - generic [ref=e193]:
            - radiogroup "Preview language" [ref=e194]:
              - radio "English" [checked] [ref=e195] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "العربية" [ref=e196] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview theme" [ref=e197]:
              - radio "Light" [checked] [ref=e198] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "Dark" [ref=e202] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview width" [ref=e205]:
              - radio "Fit" [checked] [ref=e206] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "390px" [ref=e211] [cursor=pointer]
              - radio [aria-hidden]
            - button "Expand" [ref=e215] [cursor=pointer]
        - generic [ref=e223]:
          - region "Chat reply preview" [ref=e224]:
            - generic [ref=e225]:
              - generic [ref=e226]:
                - heading "Deployment status" [level=1] [ref=e227]
                - paragraph [ref=e228]:
                  - text: The deployment is
                  - strong [ref=e229]: ready
                  - text: . See the
                  - link "runbook" [ref=e230] [cursor=pointer]:
                    - /url: https://example.com/runbook
                  - text: .
              - generic [ref=e231]: Ready
              - paragraph [ref=e236]: "The checks passed:"
              - button "Continue" [ref=e240] [cursor=pointer]
              - paragraph [ref=e244]:
                - text: Use
                - code [ref=e245]: npm run deploy
                - text: to continue.
          - generic [ref=e246]:
            - generic [ref=e247]:
              - generic [ref=e248]: Code
              - generic [ref=e249]:
                - button "Copy" [ref=e250] [cursor=pointer]
                - status [ref=e259]
            - code [ref=e261]: "# Deployment status The deployment is **ready**. See the [runbook](https://example.com/runbook). ```openui root = Badge(\"Ready\", \"success\") ``` The checks passed: ```openui root = Button(\"Continue\", \"solid\", \"md\", false, false) ``` Use `npm run deploy` to continue."
      - region "API reference" [ref=e262]:
        - generic [ref=e263]:
          - region "Description" [ref=e264]:
            - heading "Description" [level=2] [ref=e265]
            - paragraph [ref=e266]:
              - text: Import
              - code [ref=e267]: ChatReply
              - text: and
              - code [ref=e268]: ChatReplyProps
              - text: from
              - code [ref=e269]: "@tensquads/ui/react"
              - text: . Pass a streaming reply string and its active locale. ChatReply renders Markdown text and fenced
              - code [ref=e270]: openui
              - text: blocks in reading order. Each OpenUI block uses
              - code [ref=e271]: TensquadsRenderer
              - text: ; renderer props pass through except for the action and locking adaptations described below.
          - region "Props" [ref=e272]:
            - heading "Props" [level=2] [ref=e273]
            - generic [ref=e274]:
              - paragraph [ref=e275]:
                - text: Text supports paragraphs, headings, ordered and unordered lists, inline code, fenced code, strong text, and safe
                - code [ref=e276]: http
                - text: ","
                - code [ref=e277]: https
                - text: ", and"
                - code [ref=e278]: mailto
                - text: links. Raw HTML is rendered as text. Code blocks always use left-to-right direction. An unfinished OpenUI fence is sent to the renderer as a live stream and its fence markers stay hidden.
              - paragraph [ref=e279]:
                - text: Backslash escapes render punctuation as literal text in plain inline text and inside strong text. For example,
                - code [ref=e280]: A \*\*B\*\*
                - text: displays as
                - code [ref=e281]: A **B**
                - text: without making B bold. Escape Markdown punctuation when inserting user values into reply text.
              - paragraph [ref=e282]: ChatReply has no OpenUI definition because it renders the mixed Markdown and OpenUI reply protocol itself. It uses Agent-UI typography, spacing, color, and radius tokens and supports automatic text direction.
              - paragraph [ref=e283]:
                - code [ref=e284]: reply
                - text: is required. Update it with the full accumulated string as tokens arrive.
                - code [ref=e285]: locale
                - text: defaults to
                - code [ref=e286]: "\"en\""
                - text: ; use
                - code [ref=e287]: "\"ar\""
                - text: for Arabic. The locale selects the OpenUI library and does not translate reply text. For server prompt setup, see
                - link "OpenUI server" [ref=e288] [cursor=pointer]:
                  - /url: ../../../../../README.md#openui-server
                - text: .
              - paragraph [ref=e289]:
                - text: Set
                - code [ref=e290]: plainText
                - text: to preserve whitespace and render Markdown, HTML, and OpenUI fences as literal text. This mode links HTTP and HTTPS URLs, preserves balanced parentheses in their paths, and leaves trailing sentence punctuation outside the link. It does not create OpenUI blocks or dispatch actions. The default is
                - code [ref=e291]: "false"
                - text: .
              - paragraph [ref=e292]:
                - code [ref=e293]: onAction(event, blockId)
                - text: returns the host acceptance result (
                - code [ref=e294]: "false"
                - text: vetoes; promises are supported). Return
                - code [ref=e295]: chat.act(event, blockId)
                - text: when using
                - code [ref=e296]: useChat
                - text: . It receives the upstream
                - code [ref=e297]: ActionEvent
                - text: and the stable block ID within this reply, including nested list blocks. When omitted, the nested renderer receives no action handler; each component applies its documented behavior for an absent handler. Pass
                - code [ref=e298]: "locked={(blockId) => consumed.has(blockId)}"
                - text: after accepting an action to keep its form state visible while disabling that block. A boolean locks all blocks. A locked block shows a Sent note (Arabic أُرسلت) below its content, keeps its values in normal text, and uses the default cursor so it reads as a record rather than a broken field. See
                - link "Chat" [ref=e299] [cursor=pointer]:
                  - /url: ../Chat/Chat.md
                - text: for wiring these callbacks to
                - code [ref=e300]: useChat
                - text: ", rendering action turns, transport, and retry usage."
              - paragraph [ref=e301]:
                - text: Use
                - link "Form" [ref=e302] [cursor=pointer]:
                  - /url: ../Form/Form.md
                - text: inside an OpenUI block to submit its supported controls as the next action turn. Its contract lists the supported controls and submitted value types.
              - paragraph [ref=e303]:
                - text: "Motion recipe: Content resolve ("
                - code [ref=e304]: "--ts-duration-enter"
                - text: ","
                - code [ref=e305]: "--ts-ease-enter"
                - text: ) on reply blocks when
                - code [ref=e306]: isStreaming
                - text: is true on the first render. New blocks animate as they appear, including a final block added when streaming ends. Updating text within an existing block does not replay its animation. Replies first rendered without
                - code [ref=e307]: isStreaming
                - text: stay at rest, even if it becomes true later. Reduced motion removes blur and fades resolved content as one block when content first appears. Motion recipes adapt ideas from UI Stacks.
          - region "Usage" [ref=e308]:
            - heading "Usage" [level=2] [ref=e309]
            - generic [ref=e310]:
              - generic [ref=e311]:
                - generic [ref=e312]: tsx
                - generic [ref=e313]:
                  - button "Copy" [ref=e314] [cursor=pointer]
                  - status [ref=e323]
              - code [ref=e325]: "import { ChatReply } from \"@tensquads/ui/react\"; <ChatReply reply={reply} locale=\"en\" onError={(errors) => console.error(errors)} />;"
      - region [ref=e326]:
        - heading "Action turn example" [level=2] [ref=e327]
        - generic [ref=e328]:
          - paragraph [ref=e329]: Local mock; no network request is sent.
          - paragraph [ref=e332]: The plan is ready for review.
          - button "Approve plan" [ref=e334] [cursor=pointer]
      - generic [ref=e337]:
        - heading "OpenUI fixture" [level=2] [ref=e338]
        - group [ref=e339]:
          - generic "Show fixture source" [ref=e340] [cursor=pointer]
      - navigation "Component pages" [ref=e341]:
        - 'link "Previous: Chat" [ref=e342] [cursor=pointer]':
          - /url: /components/Chat?locale=en&dir=ltr&theme=light
          - text: "← Previous: Chat"
        - 'link "Next: Feedback" [ref=e343] [cursor=pointer]':
          - /url: /components/Feedback?locale=en&dir=ltr&theme=light
          - text: "Next: Feedback →"
    - complementary "On this page" [ref=e344]:
      - generic [ref=e345]:
        - generic [ref=e346]: On this page
        - navigation "On this page" [ref=e351]:
          - link "Overview" [ref=e352] [cursor=pointer]:
            - /url: "#overview"
          - link "Description" [ref=e353] [cursor=pointer]:
            - /url: "#description"
          - link "Props" [ref=e354] [cursor=pointer]:
            - /url: "#props"
          - link "Usage" [ref=e355] [cursor=pointer]:
            - /url: "#usage"
          - link "Action turn example" [ref=e356] [cursor=pointer]:
            - /url: "#action-turn"
          - link "OpenUI fixture" [ref=e357] [cursor=pointer]:
            - /url: "#openui"
      - generic [ref=e358]:
        - heading "Ask your agent" [level=2] [ref=e359]
        - paragraph [ref=e360]: Paste the prompt into your coding agent to add ChatReply with --ts-* tokens and RTL support.
        - button "Copy prompt" [ref=e361] [cursor=pointer]
        - status [ref=e370]
  - contentinfo [ref=e371]:
    - generic [ref=e372]:
      - generic [ref=e373]: tensquads · Design system
      - navigation "Project resources" [ref=e374]:
        - link "GitHub" [ref=e375] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e376] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e377] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e378] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e379] [cursor=pointer]:
          - /url: /components/ChatReply.md
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | import { getRegisteredComponents } from "../packages/ui/src/openui";
  3   | import { isRouteSelected } from "./helpers/e2e-filters";
  4   | import { openPreview } from "./helpers/preview";
  5   | 
  6   | const registryOrder = [
  7   | 	...getRegisteredComponents().map(({ name }) => name),
  8   | 	"OtpInput",
  9   | 	"PasswordInput",
  10  | 	"OwnerMessageView",
  11  | 	"Chat",
  12  | 	"ChatReply",
  13  | 	"Feedback",
  14  | 	"BranchSwitcher",
  15  | 	"InlineEdit",
  16  | 	"Sidebar",
  17  | 	"ThemeToggle",
  18  | 	"Toolbar",
  19  | 	"CommandPalette",
  20  | 	"Node",
  21  | 	"Canvas",
  22  | 	"Palette",
  23  | 	"Inspector",
  24  | 	"MiniMap",
  25  | 	"Toast",
  26  | ];
  27  | 
  28  | test("component index lists every documented component", async ({ page }) => {
  29  | 	await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, "/components");
  30  | 	const names = await page.locator(".idx-card__head strong").allTextContents();
  31  | 	expect(names.sort()).toEqual([...registryOrder].sort());
  32  | });
  33  | 
  34  | for (const name of registryOrder) {
  35  | 	test(`${name} docs load with fixtures and navigation`, async ({ page }) => {
  36  | 		const route = `/components/${name}`;
  37  | 		test.skip(!isRouteSelected(route), `Route ${route} not in E2E_ROUTES`);
  38  | 		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
> 39  | 		await expect(page.locator("main h1")).toHaveText(name);
      |                                         ^ Error: expect(locator).toHaveText(expected) failed
  40  | 		const docs = page.locator(".markdown-document");
  41  | 		await expect(docs.getByRole("heading", { name: "Description" })).toBeVisible();
  42  | 		await expect(docs.getByRole("heading", { name: "Props" })).toBeVisible();
  43  | 		// Usage shows only when the component doc has code samples.
  44  | 		const usage = docs.getByRole("heading", { name: "Usage" });
  45  | 		if (
  46  | 			[
  47  | 				"Accordion",
  48  | 				"AlertBanner",
  49  | 				"AlertDialog",
  50  | 				"Autocomplete",
  51  | 				"BranchSwitcher",
  52  | 				"Breadcrumbs",
  53  | 				"BulkGeneration",
  54  | 				"Chat",
  55  | 				"ChatReply",
  56  | 				"Checkbox",
  57  | 				"Citation",
  58  | 				"CodeBlock",
  59  | 				"Combobox",
  60  | 				"CopyButton",
  61  | 				"CopyField",
  62  | 				"CurrencyInput",
  63  | 				"DateRangePicker",
  64  | 				"Drawer",
  65  | 				"Feedback",
  66  | 				"Field",
  67  | 				"FileInput",
  68  | 				"GenerationQueue",
  69  | 				"GoalCard",
  70  | 				"HoverCard",
  71  | 				"InlineEdit",
  72  | 				"Input",
  73  | 				"Kbd",
  74  | 				"LiveRuns",
  75  | 				"Menu",
  76  | 				"Meter",
  77  | 				"Node",
  78  | 				"NumberInput",
  79  | 				"OtpInput",
  80  | 				"Pagination",
  81  | 				"PasswordInput",
  82  | 				"PhoneInput",
  83  | 				"Popover",
  84  | 				"Radio",
  85  | 				"Rating",
  86  | 				"RollingNumber",
  87  | 				"RunWaterfall",
  88  | 				"Select",
  89  | 				"Skeleton",
  90  | 				"Slider",
  91  | 				"SplitButton",
  92  | 				"StarterCards",
  93  | 				"StatusIcon",
  94  | 				"Suggestions",
  95  | 				"Tabs",
  96  | 				"TaskQueue",
  97  | 				"Textarea",
  98  | 				"ThemeToggle",
  99  | 				"TimeInput",
  100 | 				"TokenInput",
  101 | 				"Toolbar",
  102 | 				"Tree",
  103 | 			].includes(name)
  104 | 		)
  105 | 			await expect(usage).toBeVisible();
  106 | 		else await expect(usage).toHaveCount(0);
  107 | 		// English doc text stays left-to-right on component pages.
  108 | 		await expect(docs.locator("p[lang='en'][dir='ltr']").first()).toBeVisible();
  109 | 		await expect(page.locator(".stage-box")).toBeVisible();
  110 | 		if (name === "Palette") await expect(page.locator(".palette-preview")).toBeVisible();
  111 | 		else if (name === "Node") await expect(page.locator(".node-preview")).toBeVisible();
  112 | 		else if (name === "MiniMap") await expect(page.locator(".minimap-preview")).toBeVisible();
  113 | 		else if (name === "Canvas") await expect(page.locator(".canvas-preview__surface")).toBeVisible();
  114 | 		else if (name === "Chat") await expect(page.locator(".chat-preview")).toBeVisible();
  115 | 		else if (["ApprovalCard", "OwnerMessageView"].includes(name))
  116 | 			await expect(page.locator(".owner-message-preview")).toBeVisible();
  117 | 		else if (name === "DataTable") await expect(page.getByRole("table").first()).toBeVisible();
  118 | 		else if (name === "EmptyState") await expect(page.locator("[data-slot='empty-state']").first()).toBeVisible();
  119 | 		else if (name === "Sidebar") await expect(page.locator(".sidebar-preview")).toBeVisible();
  120 | 		else if (name === "Toolbar") await expect(page.locator(".toolbar-preview").getByRole("toolbar")).toBeVisible();
  121 | 		else await expect(page.locator(".component-list").first()).toBeVisible();
  122 | 		if (name === "Chat") {
  123 | 			await expect(page.getByText(/hosts replies and inline OpenUI content/)).toBeVisible();
  124 | 		} else if (
  125 | 			name === "Feedback" ||
  126 | 			name === "BranchSwitcher" ||
  127 | 			name === "InlineEdit" ||
  128 | 			name === "Node" ||
  129 | 			name === "Canvas" ||
  130 | 			name === "Palette" ||
  131 | 			name === "Inspector" ||
  132 | 			name === "MiniMap"
  133 | 		) {
  134 | 			await expect(page.getByText(/without an OpenUI definition/i).first()).toBeVisible();
  135 | 		} else if (name === "Toast") {
  136 | 			await expect(page.getByText(/has no OpenUI definition/i).first()).toBeVisible();
  137 | 		} else if (name === "OtpInput" || name === "PasswordInput") {
  138 | 			await expect(page.locator(".fixture-source")).toHaveCount(0);
  139 | 		} else if (name !== "Sidebar") {
```