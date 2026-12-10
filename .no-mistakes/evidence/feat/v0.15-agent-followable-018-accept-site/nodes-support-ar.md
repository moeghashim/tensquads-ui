# فرز طلبات الدعم

يمكن تعديل هذا المسار التجريبي في المتصفّح. تُستعاد حالته الأصلية عند مغادرة الصفحة.

[مسارات العمل](/workflows.md?locale=ar)

## كيفية بناء مسار عمل

- **إضافة** · يمكن سحب خطوة من القائمة أو الضغط عليها (`A`)
- **الأوامر** · انتقل للخطوات أو نفّذ الإجراءات أو الصفحات (`⌘K`)
- **ربط** · يبدأ السحب من النقطة على حافة الخطوة وينتهي عند الخطوة التالية (`لوحة الخصائص`)
- **نقل** · يمكن سحب الخطوة أو تحريكها بمفاتيح الأسهم (`⇧ الأسهم`)
- **حذف** · يمكن تحديد خطوة ثم حذفها (`⌫`)
- **تراجع** · يمكن التراجع عن أي تغيير (`⌘Z`)

## العُقَد

- البداية
- تصنيف الطلب · منطق · تصنيف
- وكيل الاسترداد · وكيل · بيزا
- إجابة من الأسئلة الشائعة · وكيل · دلفي
- طلب قرار بشري · منطق · موافقة المستخدم
- النهاية

## الروابط

- البداية → تصنيف الطلب · ٢٤/دقيقة
- تصنيف الطلب (استرداد) → وكيل الاسترداد · ١٨/دقيقة
- تصنيف الطلب (سؤال) → إجابة من الأسئلة الشائعة
- تصنيف الطلب (أخرى) → طلب قرار بشري · ٦/دقيقة
- وكيل الاسترداد → النهاية · ١٨/دقيقة
- إجابة من الأسئلة الشائعة → النهاية
- طلب قرار بشري → النهاية

## الإجراءات

- إضافة خطوة `A`
- بحث `⌘K`
- إيقاف التدفق مؤقتًا / استئناف التدفق
- شاهد بترا تبني
- الدليل
- ترتيب الخطوات `⌘⇧L`
- تحريك العرض `V`
- تحديد `S`
- تراجع `⌘Z`
- إعادة `⌘⇧Z`
- نسخ الخطوة `⌘D`
- حذف الخطوة `⌫`
- تبديل المظهر `⌘⇧T`

## الشيفرة

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/workflow-builder)

### WorkflowBuilder.tsx

- [WorkflowBuilder.tsx](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/WorkflowBuilder.tsx)

### StepInspector.tsx

- [StepInspector.tsx](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/StepInspector.tsx)

### BuilderGuide.tsx

- [BuilderGuide.tsx](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/BuilderGuide.tsx)

### PetraRunPanel.tsx

- [PetraRunPanel.tsx](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/PetraRunPanel.tsx)

### agent.ts

- [agent.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/agent.ts)

### copy.ts

- [copy.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/copy.ts)

### demo-workflows.ts

- [demo-workflows.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/demo-workflows.ts)

### node-accessible-names.ts

- [node-accessible-names.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/node-accessible-names.ts)

### history.ts

- [history.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/history.ts)

### viewport.ts

- [viewport.ts](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/viewport.ts)

### workflow-builder.css

- [workflow-builder.css](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/workflow-builder.css)

يتوفر دليل هذا القالب باللغة الإنجليزية.

## What it shows

A full-viewport workflow editor for building and inspecting multi-step agent graphs in English and Arabic. It combines a builder bar (breadcrumb, status badge, Pause or Resume, Watch Petra build, Guide, Tidy layout, and overflow menu), a `Canvas` stage with live flow motion (`edgeActivity`, `nodeStates`, path highlight), a floating `Palette`, `StepInspector`, and `PetraRunPanel` side log, a bottom `Toolbar`, a `MiniMap`, a `CommandPalette`, an `AlertDialog` for agent delete confirmation, and a phone step list below `40rem`.

## Files

- `WorkflowBuilder.tsx` — client file (`"use client"`). Main builder component, state and undo history, keyboard shortcuts, custom palette ordering (`paletteSections`), command palette groups, scripted "Watch Petra build" `agent.act` runner with `AlertDialog` delete confirmation, and phone step list.
- `StepInspector.tsx` — client file (`"use client"`). Selected step editor wrapping `Inspector` with a kind-icon tile, Title, Squadmate (for `agent` nodes), Instructions, From/To connection rows, multi-select `+ Connect to a step` triggers per output port, Duplicate step, and Delete step.
- `BuilderGuide.tsx` — client file (`"use client"`). Floating how-to guide card (`aside.builder-guide`) showing desktop or phone instructions and keyboard hints.
- `PetraRunPanel.tsx` — client file (`"use client"`). Side log (`aside.builder-petra-log`) showing Petra's `Squadmate` in `planning`, `running`, `waiting`, `done`, and `idle` states alongside an `AgentRun` step list with Stop and Close controls.
- `agent.ts` — client file (`"use client"`). Creates one browser UI SDK agent bridge (`getBuilderAgent`), registers WebMCP tools with `registerTools(agent, { allow: (step) => !step.confirm })` via `registerBuilderAgentTools`, and wires the confirmation handler for scripted deletes (`setBuilderAgentConfirmHandler`).
- `copy.ts` — shared module (not client-only). Localized English and Arabic labels, guide steps, command palette labels, and palette item overrides.
- `demo-workflows.ts` — shared module (not client-only). Three localized demo workflows (`support`, `orders`, `onboarding`) with graphs, node positions, edges, step settings, `edgeActivity`, `nodeStates`, `initialSelection`, card status, and `Intl`-formatted card stats.
- `node-accessible-names.ts` — shared module (not client-only). Pure localized node control names in graph order.
- `history.ts` — shared module (not client-only). Pure undo/redo reducer (`initialHistory`, `updateHistory`) with edit coalescing by group object, plus `addConnection`.
- `viewport.ts` — shared module (not client-only). Pure `fitSteps` helper computing a clamped `CanvasViewport` (`0.5` to `maxZoom`) from node positions and measured sizes.
- `workflow-builder.css` — stylesheet. Builder bar, floating panels, Inspector footer pattern, guide card, phone step list, motion recipes, and responsive breakpoints inside `@layer tensquads`.

## Copy it

Copy the `templates/workflow-builder/` folder into your app. Keep all files in the folder together.

Follow the [agent bridge dependency setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens) for the direct UI SDK dependency.

Import the library stylesheets in order, then import `workflow-builder.css`:

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
@import "./workflow-builder.css";
```

The gallery renders `WorkflowBuilder` inside its shared site header (`64px` tall, footer hidden) inside a `100dvh` flex column (`min-block-size: 38rem`) so `.builder` fills the remaining viewport height. A host app must supply:

- A flex-column viewport container (`block-size: 100dvh; min-block-size: 38rem; display: flex; flex-direction: column`) so `.builder` and `.builder-stage` stretch to fill the screen.
- The active `workflow` document, `locale` (`"en"` or `"ar"`), `dir` (`"ltr"` or `"rtl"`), `theme` (`"light"` or `"dark"`), and an optional `onTheme` callback to persist or apply theme changes.
- Optional `breadcrumbLabel` (defaults to Nodes / العقد) and `renderBreadcrumbLink` (or `workflowsHref`, default `"/workflows"`) to link the breadcrumb back to the workflows list.
- Optional `extraCommands` (such as site page navigation) and `searchEventName` if an external header Search button should open the builder's `CommandPalette`.

```tsx
import { WorkflowBuilder } from "./WorkflowBuilder";
import { demoWorkflow } from "./demo-workflows";

export function BuilderPage() {
	return (
		<WorkflowBuilder
			workflow={demoWorkflow("support", "en")}
			locale="en"
			dir="ltr"
			theme="light"
			workflowsHref="/workflows"
		/>
	);
}
```

`WorkflowBuilder` mounts `registerBuilderAgentTools()` from `./agent` in an effect, registering WebMCP tools (`allow: (step) => !step.confirm`) when `document.modelContext` is available and removing them when the person leaves the page. Browsers without `document.modelContext` see no change. Selecting "Watch Petra build" runs a local scripted sequence of `agent.act` steps (insert an agent node, rename it, connect it, move it, and delete a step through Canvas's confirmed `remove()` action) with no model, network call, or API key. The script captures the inserted node ID from the graph change. Rename, connect, and move reselect that ID through the Canvas agent bridge and verify the selection before acting. Each step checks the resulting graph before logging success. A missing node or failed check stops the run and logs a short reason. Every step enters undo history, and the delete waits for the person's answer in `AlertDialog`. The run opens the sheet a step needs and restores its previous state afterward. Start a new run after completion, stop, or failure with the builder-bar "Watch Petra build" button or its responsive overflow menu item.

WebMCP calls refuse confirmation-marked steps without opening a dialog. Only the local script installs the confirmation handler for its delete. Cancel or Escape keeps the target node and completes the run with a cancelled delete row. Backdrop clicks leave the confirmation open. Stop or Close ends the active run and keeps edits already made; use Undo to reverse them.

## Data

Demo data lives in `templates/workflow-builder/demo-workflows.ts` (`workflowIds`, `isWorkflowId`, `demoWorkflow`). Each `DemoWorkflow` has:

- `id`: `"support" | "orders" | "onboarding"`
- `name`, `meta`: localized title and one-line description
- `status`: `"live"` for `orders`, `"draft"` for `support` and `onboarding`. With execution activity, the builder badge shows Running or Paused; otherwise it shows Live or Draft. Draft uses `Badge` `tone="default"`, matching `WorkflowCard`
- `document`: `{ graph: WorkflowGraph, settings: Record<string, { instructions: string; squadmate?: AgentSlug }> }`
- `edgeActivity`: calls per minute per edge ID (`support`: `start-classify: 24`, `classify-refund: 18`, `classify-approval: 6`, `refund-end: 18`; `orders`: `start-middle: 14`, `middle-end: 14`; `onboarding`: `{}`)
- `nodeStates`: live node states (`support`: `start: "done"`, `classify: "done"`, `refund: "running"`, `approval: "needs-you"`; `orders`: `start: "done"`, `review: "running"`; `onboarding`: `{}`)
- `initialSelection`: `"refund"` for `support`, `"review"` for `orders`, `"prepare"` for `onboarding`
- `stats`: three `WorkflowCardStat` items formatted with `Intl.NumberFormat` using `"en-US"` in English and `"ar-EG-u-nu-arab"` in Arabic

Demo graphs and positions:

- **Support triage (`support`)**: 6 nodes — `start` (`292, 346`), `classify` (`448, 304`, branches `Refund` / `Question` / `Other`), `refund` (`700, 240`, squadmate `pisa`, refund instructions), `faq` (`700, 346`, squadmate `delphi`, FAQ instructions), `approval` (`700, 458`), `end` (`948, 346`); 7 edges (`start → classify`, `classify[0] → refund`, `classify[1] → faq`, `classify[2] → approval`, `refund → end`, `faq → end`, `approval → end`).
- **Order review (`orders`)**: 3 nodes — `start` (`292, 346`), `review` (`500, 346`, squadmate `pisa`), `end` (`765, 346`); 2 edges.
- **Store onboarding (`onboarding`)**: 3 nodes — `start` (`292, 346`), `prepare` (`500, 346`, `set-state`), `end` (`765, 346`); 2 edges.

`StepInspector` offers three squadmate options for `agent` steps: `pisa` (Orders / الطلبات), `delphi` (Analytics / التحليلات), and `petra` (`AGENT_ROLE_TO_SLUG.master`, Coordinator / التنسيق).

The Petra script names its inserted node `Order follow-up` / `متابعة الطلب`, connects it to the first `end` node (or the first non-`start` node), and moves it to `{ x: 700, y: 120 }`. It requests deletion of `faq` when present, otherwise the first node whose kind is neither `start` nor `end`, or the inserted node if neither exists. Targets come from the graph at run start.

`PetraRunPanel` accepts `locale`, `phase` (`planning`, `running`, `waiting`, `done`, or `stopped`), `steps` (`readonly AgentRunStep[]`), `reducedMotion`, `onStop`, and `onClose`. Stop appears during planning, running, and waiting; Close is always available.

## Components used

- `Canvas`, `Node`, `MiniMap`, `Palette`, `Inspector`, `Toolbar`, `CommandPalette` from `@tensquads/ui/react`
- `AgentRun`, `AlertDialog`, `AlertDialogBackdrop`, `AlertDialogClose`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogTitle`, `Badge`, `Button`, `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuItemIndicator`, `MenuShortcut`, `Squadmate` from `@tensquads/ui/react`
- `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectItemIndicator` from `@tensquads/ui/react` (used for the multi-select connect control in `StepInspector`)
- `createAgent`, `registerTools` from `@ui-sdk/react/agent` (used in `agent.ts`)
- `Icon` from `@tensquads/ui/icons` (including `more` at `16px` for the overflow menu trigger)

### Hand-built local glyphs

`WorkflowBuilder.tsx` draws one `aria-hidden="true"` inline SVG. The `pause` glyph comes from the approved Workflow builder comp and has no library equivalent yet:

- `pause` — two vertical rounded pause bars (`width="14"`, `height="14"`, `viewBox="0 0 16 16"`, `fill="none"` on the root with filled `currentColor` `<rect>` bars and no stroke), used in the builder bar's Pause button and the command palette's Pause flow action.

## Layout

Below 1024px, the builder actions move into the "Workflow actions" menu, whose library `MenuTrigger` uses the compact icon-only rule `.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger` in `workflow-builder.css`, with `--ts-control-sm` for height, zero inline padding, a square aspect ratio, and the `--ts-button-sm-font-size`, `--ts-button-sm-line-height`, and `--ts-button-sm-letter-spacing` tokens.

### Regions and sizes

- **Builder bar (`.builder-bar`)**: `block-size: var(--ts-space-12)` (`48px`), `padding-inline: var(--ts-space-6)` (`24px`), `--ts-surface` background with a `1px solid var(--ts-border-subtle)` bottom border. The breadcrumb `h1` uses `--ts-text-sm-font-size` with `--ts-panel-title-font-weight`.
- **Stage (`.builder-stage`)**: sets `--builder-panel-gutter: var(--ts-space-6)` (`24px`), `--builder-panel-gap: var(--ts-space-5)` (`20px`), `--builder-palette-width: calc(var(--ts-palette-width) + var(--ts-space-4))`, `--builder-inspector-width: var(--ts-inspector-width)`.
- **Nodes**: capped at `max-inline-size: 16rem` (`256px`), with title and meta ellipsized.
- **MiniMap**: `placement="start"`, `inline-size: min(180px, 36vw)`, aligned to `--builder-panel-gutter` and `--builder-panel-gap`. When `.ts-minimap` is present, `.builder-palette` shortens by `110px` (`max-block-size: calc(100% - 2 * var(--builder-panel-gap) - 110px)`).
- **Guide card (`.builder-guide`)**: open by default (`guideOpen = true`). Centered between the palette and inspector, `max-inline-size: 38.75rem`, `background: var(--ts-surface-elevated)`, `border-radius: var(--ts-radius-2xl)`, `box-shadow: var(--ts-shadow-overlay)`, 3-column step grid (`repeat(3, minmax(0, 1fr))`).
- **Petra side log (`.builder-petra-log`)**: opens when "Watch Petra build" runs (closing the guide). Floats beside the Inspector at `inset-block-start: var(--builder-panel-gap)`, `inset-inline-end: calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--ts-space-3))`, `inline-size` capped at `19rem`, `max-block-size: calc(100% - 2 * var(--builder-panel-gap) - var(--ts-space-14))`, `padding: var(--ts-space-3)`, `--ts-panel` background, `--ts-radius-2xl`, and `--ts-shadow-overlay`.
- **Initial viewport**: stays at `{ x: 0, y: 0, zoom: 1 }` only when the stage is at least `1380 × 620` px; otherwise `fitSteps` fits all nodes within the unobstructed stage area at zoom `0.5` to `1`.

### Breakpoints

- **`<= 71rem` (`1136px`)**: `--builder-panel-gap` drops to `--ts-space-3` (`12px`); `--builder-inspector-width` becomes `min(21rem, calc(100% - 2 * var(--builder-panel-gutter)))`; `.builder-mobile-switches` (`Add a step` and `Inspector` buttons) appears; Palette and Inspector become toggleable overlay sheets (`data-sheet-open="true"`); `.builder-petra-log` sits at `inset-inline-end: var(--builder-panel-gutter)` with `inline-size: min(20rem, calc(100% - 2 * var(--builder-panel-gutter)))`.
- **`<= 63.9375rem` (`1023px`)**: `.builder-bar` inline padding drops to `--ts-space-4` (`16px`); `--builder-panel-gutter` drops to `--ts-space-4` (`16px`); `.builder-bar__actions` hides and `.builder-bar__overflow` (`Workflow actions` menu) appears.
- **`<= 40rem` (`640px`, phone)**: `window.matchMedia("(max-width: 40rem)")` switches the idle stage from `Canvas` to the vertical `.builder-phone-flow` step list (`data-phone="true"`), with switches and `.builder-petra-log` (`position: static`, `order: 1`), step list (`order: 2`), and guide (`order: 3`).
- **`<= 34rem` (`544px`)**: `.builder-guide ol` switches to 2 columns (`repeat(2, minmax(0, 1fr))`) and `.builder-guide` padding reduces to `--ts-space-2`.

### Palette order, placement rules, and shortcuts

- **Palette sections**: `paletteSections(locale)` reorders `DEFAULT_PALETTE_SECTIONS` to **Core**, **Logic** (`classify` sorted first), **Tools**, **Data**, then **Other** (`note`, `end`). In this template, `while` is labeled `"While loop"` / `"حلقة تكرار"` and `end` is labeled `"End step"` / `"خطوة النهاية"`.
- **New step placement**: when inserted without a drop coordinate while a step is selected, the new step is placed at `{ x: Math.ceil(active.position.x + activeWidth + 40), y: active.position.y }`. Otherwise it is centered at the drop point or stage center. New branching kinds receive default branches: `classify` (`Match` / `Other`, `مطابق` / `أخرى`), `if-else` (`If` / `Else`, `نعم` / `وإلا`), `guardrails` (`Pass` / `Block`, `اجتياز` / `إيقاف`).
- **Duplicate placement**: offset by `+40` on x and `+80` on y, named `"<title> copy"` (`"نسخة من <title>"`), copying step settings.
- **Inspector footer pattern**: `StepInspector` overlays a kind-icon tile (`.builder-inspector-icon`) at the head's inline start (`padding-inline-start: var(--ts-space-10)`) and passes a custom `footer` containing a `Connections` section (incoming `From` and outgoing `To` rows, plus one multi-select `+ Connect to a step` control per output port) and an actions bar (`Duplicate step ⌘D` and `Delete step ⌫` using `Button` `variant="danger"`).
- Builder keyboard shortcuts and the external search event pause while the confirmation dialog is open.
- **Keyboard shortcuts** (ignored while focus is inside `input`, `textarea`, `select`, `[contenteditable]`, `[role=combobox]`, or `[data-slot=select-content]`):
  - `A`: focus the Palette (or open the Palette sheet on compact screens)
  - `V`: Pan mode
  - `S`: Select mode
  - `⌘K` / `Ctrl+K`: open `CommandPalette`
  - `⌘Z` / `Ctrl+Z`: Undo
  - `⌘⇧Z` / `Ctrl+Shift+Z`: Redo
  - `⌘D` / `Ctrl+D`: Duplicate selected step
  - `⌘⇧L` / `Ctrl+Shift+L`: Tidy layout (one undo step)
  - `⌘⇧T` / `Ctrl+Shift+T`: Toggle theme (when `onTheme` is provided)
  - `Delete` / `Backspace`: Delete selected nodes or edges
  - `Escape`: close an open Palette or Inspector sheet

## Motion and reduced motion

- **Pause / Resume icon pop**: `.builder-icon-swap` runs `builder-icon-pop` (opacity `0 → 1`, scale `0.5 → 1`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Guide entrance**: `.builder-guide` and `.builder-petra-log` run `builder-guide-enter` (`translateY(-var(--ts-space-2)) → none`, opacity `0 → 1`) over `--ts-duration-enter` with `--ts-ease-enter`.
- **Petra scripted run**: desktop (above `1136px`) uses the visible panels; tablet (`641–1136px`) and phone (`640px` and below) open and restore sheets for each step. On phones, the active run uses `Canvas`, then returns to the step list when it completes, stops, or fails. The run proceeds at a `450ms` step pace with Petra's `Squadmate` animated in `planning` and `running` states.
- **Tidy layout transition**: `data-tidying` is set on `.builder-stage` for `200ms`, transitioning `.ts-canvas__node` (`inset-inline-start`, `inset-block-start`) and `.ts-canvas__world` (`transform`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Reduced motion**: under `@media (prefers-reduced-motion: reduce)`, icon pop, `.builder-petra-log` entrance, `Squadmate` motion, and tidy transitions do not run; `.builder-guide` fades in (`builder-fade`) without vertical movement; and the Petra scripted run steps execute immediately without waiting delays.

## Right to left

All layout rules use logical CSS properties (`inset-inline-start`, `inset-inline-end`, `padding-inline`, `border-block-end`). In Arabic (`dir="rtl"`), `Canvas` mirrors node positions, edges, ports, and `MiniMap` placement while keeping node text upright. Keyboard hints (`kbd`) stay isolated LTR (`unicode-bidi: isolate; direction: ltr`), and Arabic hints switch to `--ts-font-sans` so Arabic letters join cleanly.

## Accessibility

Node control names use the visible title (or the localized kind when the title is blank). Unique base titles are reserved first. Repeated titles receive the first available numbered suffix in graph order, skipping reserved or assigned names: `End (1)`, `End (2)` in English and `النهاية (١)`, `النهاية (٢)` in Arabic. Visible titles stay unchanged. Names are recalculated after edits and undo/redo for jump commands and Inspector connection targets. Canvas and the builder’s phone controls use the same naming rule, so names are unique on desktop and phone. Canvas adds an assistive-only suffix, preserving the visible card title. Phone names include the visible title, metadata, and status, then disambiguate repeated complete labels. For example, `End`, `End`, and `End (1)` become `End (2)`, `End (3)`, and `End (1)`. Add-step commands use `Add <kind label>` / `أضف <kind label>`; jump commands use `Go to <node name>` / `انتقل إلى <node name>`.

- Every agent-visible control has a unique, descriptive accessible name in both English and Arabic:
  - Mobile switch button: `"Add a step"` / `"إضافة خطوة"`
  - Palette focus button: `"Add a step A"` / `"إضافة خطوة A"`
  - Palette toolbar: `"Step palette"` / `"لوحة الخطوات"`
  - Palette items: `"While loop"` / `"حلقة تكرار"`, `"End step"` / `"خطوة النهاية"`, and all other unique step kinds
  - Inspector actions: `"Duplicate step ⌘D"` / `"نسخ الخطوة ⌘D"`, `"Delete step ⌫"` / `"حذف الخطوة ⌫"` (with `data-agent-confirm` naming the step)
  - Petra scripted run: `"Watch Petra build"` / `"شاهد بترا تبني"`, `"Petra build log"` / `"سجل بناء بترا"`, `"Stop run"` / `"إيقاف التشغيل"`, `"Close Petra run"` / `"إغلاق تشغيل بترا"`, and confirmation dialog actions `"Cancel"` / `"إلغاء"` and `"Confirm delete"` / `"تأكيد الحذف"`
- On phones (`<= 40rem`), each step in `.builder-phone-flow` is a library `Button` with its full visible label and `aria-pressed`, so `createAgent().snapshot()` lists and can activate every step while matching WCAG 2.5.3 label-in-name.
- Deleting the active step from the Inspector returns focus to the canvas (or the Inspector toggle button on compact screens). Closing a sheet or hiding the guide returns focus to its trigger button.
