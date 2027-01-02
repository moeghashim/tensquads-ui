# tensquads-ui

`@tensquads/ui` is the shared React UI library for tensquads and بنّاء. It provides Agent-UI styled React components, Squadmate artwork, shared schemas, and an OpenUI Lang bridge for generated interfaces. Components support English and Arabic, including right-to-left layout.

Site: [tensquads-ui-preview.moe-678.workers.dev](https://tensquads-ui-preview.moe-678.workers.dev)

## For coding agents

In an app that has `@tensquads/ui` installed, the command line tool adds a working screen and prints component pages. It needs no network.

```sh
npx tensquads-ui list                 # the templates, one line each (--json for JSON)
npx tensquads-ui add dashboard        # writes src/tensquads/dashboard/, then prints the lines to add
npx tensquads-ui docs StatTile        # one component page; `docs` alone prints the index
```

`npx tensquads-ui add live-chat` copies the [chat page and server route](templates/live-chat/README.md#copy-it). Follow the printed steps, start the dev server and select a starter question. The sample replies show UI without a model key. Put `ANTHROPIC_API_KEY` in `.env.local` and your store data in `live-chat/data.ts`. Before you go live, check who is asking: every answer costs you money, and each person may see only their own data.

`add <template> [dir]` also writes each sibling folder that the template imports. It never replaces a changed file without `--force`, and `--dry-run` writes nothing.

For one screen from a template in Vite, follow [start.md](https://tensquads-ui-preview.moe-678.workers.dev/start.md) and the instructions printed by `add`. For multiple screens, a new layout or a new component, use this reading order:

1. Read [DESIGN.md](DESIGN.md) for the visual rules and page layouts.
2. Browse [templates](https://tensquads-ui-preview.moe-678.workers.dev/templates) for a page layout.
3. Read [llms.txt](llms.txt) to find the component documentation.
4. Read the [tensquads-ui skill](.agents/skills/tensquads-ui/SKILL.md) for setup and composition.

## Components

The library ships these components today. Each row links to its reference and its live page. Import from `@tensquads/ui/react`.

<!-- components:start -->

| Component | What it is | Live |
|---|---|---|
| [AccessBar](packages/ui/src/react/AccessBar/AccessBar.md) | It is a bar for a person who uses another person's account. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AccessBar) |
| [Accordion](packages/ui/src/react/Accordion/Accordion.md) | Expandable rows with hairline borders and rotating chevrons for policies or answers. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Accordion) |
| [ActivityFeed](packages/ui/src/react/ActivityFeed/ActivityFeed.md) | A host-driven live activity feed of queued, running, and done steps with rolling counts, state labels, and an optional squadmate. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ActivityFeed) |
| [AgentRun](packages/ui/src/react/AgentRun/AgentRun.md) | A live run card showing a squadmate's steps, elapsed time, state, and optional action. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AgentRun) |
| [AlertBanner](packages/ui/src/react/AlertBanner/AlertBanner.md) | An inline status or alert banner with tone, title, description, optional action, and optional dismiss. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AlertBanner) |
| [AlertDialog](packages/ui/src/react/AlertDialog/AlertDialog.md) | A modal confirmation dialog that waits for an explicit answer before continuing. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AlertDialog) |
| [ApprovalCard](packages/ui/src/react/ApprovalCard/ApprovalCard.md) | An approval request with optional risk level, expiry countdown, Allow once, Always allow, and Deny actions. amount and limit, where listed, are integer millionths of a US dollar (20000000 is $20.00); write another currency in action or content instead. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ApprovalCard) |
| [AreaMap](packages/ui/src/react/AreaMap/AreaMap.md) | A map of real places around the owner's spot, with a distance ring, highlights and the gap. The host already has every coordinate: use only the place ids listed in your instructions, and never state a latitude, a longitude or an address. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AreaMap) |
| [AskBar](packages/ui/src/react/AskBar/AskBar.md) | It is a chat box that floats at the bottom of a page, with the face of a squadmate in it. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AskBar) |
| [Autocomplete](packages/ui/src/react/Autocomplete/Autocomplete.md) | A free-text input with inline typeahead suggestions. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Autocomplete) |
| [Avatar](packages/ui/src/react/Avatar/Avatar.md) | An image, squadmate, or initials badge for a person or agent, with optional presence. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Avatar) |
| [AvatarStack](packages/ui/src/react/AvatarStack/AvatarStack.md) | An overlapping row of avatars with presence dots and an overflow count. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/AvatarStack) |
| [Badge](packages/ui/src/react/Badge/Badge.md) | A non-interactive label that names a state. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Badge) |
| [BarChart](packages/ui/src/react/BarChart/BarChart.md) | A vertical chart of values over time, with optional stacked series. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/BarChart) |
| [Bars](packages/ui/src/react/Bars/Bars.md) | Ranked horizontal bars or compact progress rows, with optional highlighted row and target marker. highlightLabel is a word such as You or Best, not the name of the row. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Bars) |
| [BranchSwitcher](packages/ui/src/react/BranchSwitcher/BranchSwitcher.md) | Previous and next version controls with a localized counter (`2 of 3` / `٢ من ٣`) for switching between reply branches. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/BranchSwitcher) |
| [Breadcrumbs](packages/ui/src/react/Breadcrumbs/Breadcrumbs.md) | Hierarchical page trail with aria-current on the active page and RTL-mirrored separators. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Breadcrumbs) |
| [BuildStatus](packages/ui/src/react/BuildStatus/BuildStatus.md) | A read-only build status panel: step count, stage meter, a Now card with the working squadmate, title, status, progress and an optional work scene, then Done and Next lists. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/BuildStatus) |
| [BulkGeneration](packages/ui/src/react/BulkGeneration/BulkGeneration.md) | A bulk generation job showing row status map, counts, SAR cost, review selection, retry, apply and undo. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/BulkGeneration) |
| [Button](packages/ui/src/react/Button/Button.md) | An accessible button that runs an action. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Button) |
| [Canvas](packages/ui/src/react/Canvas/Canvas.md) | `Canvas` renders a workflow graph in a pannable and zoomable surface. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Canvas) |
| [Card](packages/ui/src/react/Card/Card.md) | A dashboard panel with a title, one body, optional count and footer. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Card) |
| [Chat](packages/ui/src/react/Chat/Chat.md) | Chat parts build a chat surface: a scrolling log, user messages, agent replies, working and error lines, and a composer. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Chat) |
| [ChatLauncher](packages/ui/src/react/ChatLauncher/ChatLauncher.md) | A floating button that opens the assistant chat. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ChatLauncher) |
| [ChatReply](packages/ui/src/react/ChatReply/ChatReply.md) | ChatReply renders Markdown text and fenced `openui` blocks in reading order. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ChatReply) |
| [Checkbox](packages/ui/src/react/Checkbox/Checkbox.md) | An accessible checkbox for toggling a choice. Inside a Form it submits its named boolean value. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Checkbox) |
| [Chip](packages/ui/src/react/Chip/Chip.md) | A pill that opens an attached object such as an output schema or tool. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Chip) |
| [Citation](packages/ui/src/react/Citation/Citation.md) | An inline numbered source pill that opens a popover with source details. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Citation) |
| [CodeBlock](packages/ui/src/react/CodeBlock/CodeBlock.md) | A left-to-right code block with optional filename, language badge, line numbers, and a copy button. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CodeBlock) |
| [Combobox](packages/ui/src/react/Combobox/Combobox.md) | A filterable combobox for searching and selecting an option from a list. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Combobox) |
| [CommandPalette](packages/ui/src/react/CommandPalette/CommandPalette.md) | Provide flat groups, labels and an `onSelect` callback for each item. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CommandPalette) |
| [CompetitorMap](packages/ui/src/react/CompetitorMap/CompetitorMap.md) | A stylised SVG district map with numbered competitor pins, a dashed radius, the owner's spot, and an optional selected place detail card. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CompetitorMap) |
| [CompetitorReport](packages/ui/src/react/CompetitorReport/CompetitorReport.md) | It is the page of a study of the places near a store. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CompetitorReport) |
| [CopyButton](packages/ui/src/react/CopyButton/CopyButton.md) | A button that copies a string to the clipboard with a fixed-width icon swap and polite status announcement. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CopyButton) |
| [CopyField](packages/ui/src/react/CopyField/CopyField.md) | A labeled read-only monospace field with an integrated CopyButton for endpoints, secrets, and IDs. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CopyField) |
| [CurrencyInput](packages/ui/src/react/CurrencyInput/CurrencyInput.md) | A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic. value is a number in the main unit: 10 is SAR 10. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/CurrencyInput) |
| [DataTable](packages/ui/src/react/DataTable/DataTable.md) | A selectable table of records with labelled columns. Each row has its own id, and cells are strings under the column keys. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/DataTable) |
| [DateRangePicker](packages/ui/src/react/DateRangePicker/DateRangePicker.md) | A labeled picker for a start and end date. Give every date as a Gregorian YYYY-MM-DD string. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/DateRangePicker) |
| [Dialog](packages/ui/src/react/Dialog/Dialog.md) | A focused modal window that explains a task and offers a clear action. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Dialog) |
| [Distribution](packages/ui/src/react/Distribution/Distribution.md) | A whole split into ranked purple-accented parts. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Distribution) |
| [Drawer](packages/ui/src/react/Drawer/Drawer.md) | A sliding side panel on desktop that becomes a bottom sheet on phones. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Drawer) |
| [EmptyState](packages/ui/src/react/EmptyState/EmptyState.md) | A quiet empty view that explains what will fill the space. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/EmptyState) |
| [Feedback](packages/ui/src/react/Feedback/Feedback.md) | Thumbs-up and thumbs-down rating buttons for an agent reply, with an optional built-in note field shown only when `onNoteSubmit` is set. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Feedback) |
| [Field](packages/ui/src/react/Field/Field.md) | A labeled form field with optional description and validation message for inputs and other controls (text input in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Field) |
| [FileInput](packages/ui/src/react/FileInput/FileInput.md) | A file dropzone with a keyboard trigger and removable file list. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/FileInput) |
| [Form](packages/ui/src/react/Form/Form.md) | A named form combining a native form and FieldSet for collecting values and submitting them (submits as a chat action in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Form) |
| [GenerationQueue](packages/ui/src/react/GenerationQueue/GenerationQueue.md) | A gallery of image, video and audio generation jobs in their live states (queued, running, done, failed) with a type filter and cancel, retry and open actions. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/GenerationQueue) |
| [GoalCard](packages/ui/src/react/GoalCard/GoalCard.md) | A squadmate goal card with a progress ring, sub-goals, optional blockers, and a next step with Run now and Skip actions. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/GoalCard) |
| [HoursGrid](packages/ui/src/react/HoursGrid/HoursGrid.md) | An hours-by-row coverage table with open spans, an optional highlighted plan row, and a marked gap window. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/HoursGrid) |
| [HoverCard](packages/ui/src/react/HoverCard/HoverCard.md) | A read-only preview shown when hovering or focusing a link. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/HoverCard) |
| [InlineEdit](packages/ui/src/react/InlineEdit/InlineEdit.md) | Turns plain text into a single-line text input in place with Save and Cancel controls, validation, and keyboard commit or cancel. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/InlineEdit) |
| [Input](packages/ui/src/react/Input/Input.md) | A named single-line text input. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Input) |
| [InsightCard](packages/ui/src/react/InsightCard/InsightCard.md) | A research finding card with title, evidence sentence, optional neutral metric, optional squadmate attribution, and an optional toggle action. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/InsightCard) |
| [Inspector](packages/ui/src/react/Inspector/Inspector.md) | `Inspector` is a panel for editing the selected workflow node. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Inspector) |
| [Kbd](packages/ui/src/react/Kbd/Kbd.md) | A left-to-right isolated keyboard shortcut keycap or key combination. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Kbd) |
| [LineChart](packages/ui/src/react/LineChart/LineChart.md) | Lines over time. One or two series, never more: the period asked about, then the period it is compared with, drawn dashed. null is a missing value. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/LineChart) |
| [LiveRuns](packages/ui/src/react/LiveRuns/LiveRuns.md) | A live ticker of squadmate runs happening now, newest first, with All, Mine and Needs you filters, rolling timers and an Open action for runs awaiting approval. Use state needs for a run that waits for the owner. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/LiveRuns) |
| [Menu](packages/ui/src/react/Menu/Menu.md) | A button menu for actions, radio and checkbox items, and submenus, with solid, soft, and ghost trigger styles (up to six serializable actions in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Menu) |
| [Meter](packages/ui/src/react/Meter/Meter.md) | A measurement bar within a known range with threshold-derived or overridden tone. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Meter) |
| [MiniMap](packages/ui/src/react/MiniMap/MiniMap.md) | `MiniMap` shows the shape of a workflow that is larger than the visible Canvas. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/MiniMap) |
| [Node](packages/ui/src/react/Node/Node.md) | `Node` displays one workflow step. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Node) |
| [NumberInput](packages/ui/src/react/NumberInput/NumberInput.md) | A numeric input with tabular digits and decrement and increment stepper buttons. value must be between min and max. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/NumberInput) |
| [OtpInput](packages/ui/src/react/OtpInput/OtpInput.md) | They wrap `@ui-sdk/react/otp-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, `onValueCommit`, and forwarded props. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/OtpInput) |
| [OwnerMessageView](packages/ui/src/react/OwnerMessage/OwnerMessage.md) | Pass owner messages as `messages`. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/OwnerMessageView) |
| [PageHeader](packages/ui/src/react/PageHeader/PageHeader.md) | A page heading with a title, one subtitle, optional metadata and actions. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/PageHeader) |
| [Pagination](packages/ui/src/react/Pagination/Pagination.md) | Page navigation with a sliding active pill and RTL-mirrored step controls. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Pagination) |
| [Palette](packages/ui/src/react/Palette/Palette.md) | `Palette` lists workflow node kinds in named sections. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Palette) |
| [PasswordInput](packages/ui/src/react/PasswordInput/PasswordInput.md) | They wrap `@ui-sdk/react/password-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, `visible` and `onVisibleChange`, and forwarded props. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/PasswordInput) |
| [PhoneInput](packages/ui/src/react/PhoneInput/PhoneInput.md) | A Saudi mobile phone input with a fixed +966 prefix that stays left to right in RTL. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/PhoneInput) |
| [Popover](packages/ui/src/react/Popover/Popover.md) | An anchored floating panel for inline controls and quick edits. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Popover) |
| [Progress](packages/ui/src/react/Progress/Progress.md) | A determinate or indeterminate progress bar for an ongoing task. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Progress) |
| [Radio](packages/ui/src/react/Radio/Radio.md) | An accessible single-choice radio group. Inside a Form it submits the selected option by name. 2 to 6 distinct options; value must be one of them. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Radio) |
| [Rating](packages/ui/src/react/Rating/Rating.md) | An accessible star rating control with neutral stars for collecting or displaying a score. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Rating) |
| [RecordTable](packages/ui/src/react/RecordTable/RecordTable.md) | An editable Calm-styled record grid with comfortable or compact density, typed columns, inline editing, filters, sorting, selection, optional totals, and an agent column (read-only in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/RecordTable) |
| [ReportCard](packages/ui/src/react/ReportCard/ReportCard.md) | A card that opens a report of the host. Use a report id from your instructions. Never write its title, figures or address. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ReportCard) |
| [RollingNumber](packages/ui/src/react/RollingNumber/RollingNumber.md) | A tabular number that rolls changed digits vertically when its value updates, formatted for the locale. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/RollingNumber) |
| [RunWaterfall](packages/ui/src/react/RunWaterfall/RunWaterfall.md) | A time-axis waterfall showing a background job's lanes, nested steps, live playhead, and step details. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/RunWaterfall) |
| [ScatterPlot](packages/ui/src/react/ScatterPlot/ScatterPlot.md) | A responsive scatter plot with HTML axis titles and tick labels, keyboard-selectable points in the chart data accent, and an optional highlighted owner position. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ScatterPlot) |
| [SearchActivity](packages/ui/src/react/SearchActivity/SearchActivity.md) | A host-driven web search scene: the query, up to eight sources that go from queued to reading to done round a hub, a source count, a status line and finding chips. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/SearchActivity) |
| [SegmentedControl](packages/ui/src/react/SegmentedControl/SegmentedControl.md) | An accessible exclusive selection control for two or more modes. Inside a Form it submits its selected value by name. 2 to 4 distinct options; value must be one of them. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/SegmentedControl) |
| [Select](packages/ui/src/react/Select/Select.md) | An accessible dropdown select for choosing one option from a list. 1 to 20 distinct options; value must be one of them. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Select) |
| [Sidebar](packages/ui/src/react/Sidebar/Sidebar.md) | `Sidebar` is app navigation and has no OpenUI definition because navigation belongs to application chrome, not streamed content. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Sidebar) |
| [SiteBuildMap](packages/ui/src/react/SiteBuildMap/SiteBuildMap.md) | A small page map that fills section by section as the host reports build progress, with a status line and one state chip for each section. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/SiteBuildMap) |
| [Skeleton](packages/ui/src/react/Skeleton/Skeleton.md) | A loading placeholder bar, circle, or block with reduced-motion support. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Skeleton) |
| [Slider](packages/ui/src/react/Slider/Slider.md) | An accessible range slider for choosing a numeric value within bounds. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Slider) |
| [SplitButton](packages/ui/src/react/SplitButton/SplitButton.md) | A primary action button paired with an attached dropdown menu for related secondary actions (up to six options in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/SplitButton) |
| [Squadmate](packages/ui/src/react/Squadmate/Squadmate.md) | An accessible image of a tensquads agent in a loop state. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Squadmate) |
| [StageTrack](packages/ui/src/react/StageTrack/StageTrack.md) | An ordered stage progress track with squadmate owners, filled completed segments, and an active stage. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/StageTrack) |
| [StarterCards](packages/ui/src/react/StarterCards/StarterCards.md) | A grid of starting prompt cards for an empty chat that call onSelect with the chosen prompt (sends a chat action turn in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/StarterCards) |
| [StatTile](packages/ui/src/react/StatTile/StatTile.md) | A headline metric with an optional delta, unit, footnote and trend sparkline. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/StatTile) |
| [StatusIcon](packages/ui/src/react/StatusIcon/StatusIcon.md) | A workflow status icon for backlog, todo, in-progress, in-review, ready, done, canceled, or blocked, with a localized screen-reader label. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/StatusIcon) |
| [Suggestions](packages/ui/src/react/Suggestions/Suggestions.md) | A row of follow-up prompt pills shown above a chat composer that call onSelect with the chosen prompt (sends a chat action turn in OpenUI). | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Suggestions) |
| [Switch](packages/ui/src/react/Switch/Switch.md) | An accessible switch for turning a setting on or off. Inside a Form it submits its named boolean value. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Switch) |
| [Tabs](packages/ui/src/react/Tabs/Tabs.md) | Underline tabs that switch between related panels with a sliding active indicator. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Tabs) |
| [TaskQueue](packages/ui/src/react/TaskQueue/TaskQueue.md) | A squadmate task queue split into running tasks with progress and pause or cancel controls, a reorderable queue, and finished tasks where failed or canceled work can retry. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/TaskQueue) |
| [Textarea](packages/ui/src/react/Textarea/Textarea.md) | A multi-line text input for notes, instructions, and descriptions. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Textarea) |
| [ThemeToggle](packages/ui/src/react/ThemeToggle/ThemeToggle.md) | It switches between light and dark themes. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/ThemeToggle) |
| [TimeInput](packages/ui/src/react/TimeInput/TimeInput.md) | A segmented time input for hours, minutes, and optional seconds or day period. Give times as HH:MM on the 24-hour clock. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/TimeInput) |
| [Timeline](packages/ui/src/react/Timeline/Timeline.md) | A keyboard-navigable list of dated events with status tones and optional details. One item or more, each with its own id. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Timeline) |
| [Toast](packages/ui/src/react/Toast/Toast.md) | Toast wraps UI SDK's Toast parts (`@ui-sdk/react/toast`) to display short notices with an optional action, timed dismissal, swipe-to-dismiss, and screen-reader announcements. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Toast) |
| [TokenInput](packages/ui/src/react/TokenInput/TokenInput.md) | A text input that mixes editable text with removable tag tokens. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/TokenInput) |
| [Toolbar](packages/ui/src/react/Toolbar/Toolbar.md) | It groups up to six icon controls in a floating toolbar. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Toolbar) |
| [Tooltip](packages/ui/src/react/Tooltip/Tooltip.md) | A short hint shown when a control receives focus or hover. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Tooltip) |
| [Tree](packages/ui/src/react/Tree/Tree.md) | Expandable hierarchy with inline-start indentation and RTL-mirrored chevrons. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/Tree) |
| [VideoPlayer](packages/ui/src/react/VideoPlayer/VideoPlayer.md) | Play a video with a poster, localized controls and optional caption tracks. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/VideoPlayer) |
| [WebsiteBuildFrame](packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame.md) | A browser frame with device and locale switches, build-state sections, research why notes, and an optional side list of build steps. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/WebsiteBuildFrame) |
| [WorkflowCard](packages/ui/src/react/WorkflowCard/WorkflowCard.md) | A workflow summary with a graph thumbnail and three stats in order: runs in the last seven days, grader pass rate, and last run. | [open](https://tensquads-ui-preview.moe-678.workers.dev/components/WorkflowCard) |

<!-- components:end -->

## Site

The home page spans the full viewport width inside the site gutters (24 px at 1024 px and above, 16 px below) without a site sidebar. Text blocks keep a readable measure while the component wall, browse grid, and stream demo use the full width. The home page opens with an interactive Palm Café demo. Use “Start from” to switch between Dashboard, Chat, Website and Menu. The demo’s language and theme controls affect only the café screen. The short tour plays once automatically unless you interact first or use reduced motion. The row below the demo shows the install command, package version and component count.

A wall of working components shows the squadmates in action. The stats below it count the catalog components, supported locales, themes and OpenUI components from their source definitions. Use the group tabs under “Browse by what you're building” to see component previews, then select a card to open its reference. Browse `/foundations` for the Design guide, tokens, the doorway logo and the squadmates. The [site header](DESIGN.md#48-gallery-site-shell) shows the doorway mark alone on narrow screens. Otherwise it shows the full lockup. The page at `/foundations/logo` provides the doorway mark, the lockup, the one-colour versions and the app icon with its favicons. `/foundations/mascots` displays the v2 squadmate portraits, and `Squadmate` renders those v2 portraits across the library with state badges and whole-portrait motion (PLAN.md D56). The [Design guide](https://tensquads-ui-preview.moe-678.workers.dev/foundations/guide) serves [DESIGN.md](DESIGN.md) in English in both locales. The token and artwork pages read their values and assets from the synced design source.

The [Motion page](https://tensquads-ui-preview.moe-678.workers.dev/foundations/motion) shows the motion recipes and their tokens in English and Arabic. Use Play on a recipe or Play all to run the examples. The Reduced motion switch previews the alternatives. When the system requests reduced motion, the switch stays on and is disabled. See [DESIGN.md](DESIGN.md#motion) for when to use each recipe.

The footer's Credits link opens the home page's Credits section in the selected language. See [Credits](#credits) for the projects we build on.

Coding agents can start at [start.md](https://tensquads-ui-preview.moe-678.workers.dev/start.md). The same page is available at `/AGENTS.md`, `/agents.md` and `/skill.md`. The short index in the [repository](llms.txt) and on the [site](https://tensquads-ui-preview.moe-678.workers.dev/llms.txt) opens with this page and lists each component on one line. Use `/components.json` for the component catalog, props and OpenUI signatures. The sitemap at `/sitemap.xml` lists the HTML pages. [llms-full.txt](https://tensquads-ui-preview.moe-678.workers.dev/llms-full.txt) contains the full text of the site pages.

Send `Accept: text/markdown` or `Accept: text/plain` to a page URL to get Markdown without adding `.md`. If the page is missing, the site returns a plain-text 404 that lists the closest page paths. Unknown `.md` paths get the same response. For the API of your installed version, run `npx tensquads-ui docs <Name>` in your app. The Get started twin covers the README's consumer setup (install, styles, agent skills, React, OpenUI client and server, Next.js App Router, and agent-ready screens); the README also covers custom providers, detailed component contracts, and repository development.

Every site page has a Markdown twin at its path plus `.md`, served as `text/markdown; charset=utf-8`. The home page uses `/index.md`. Use the footer's View as Markdown link where available, or the HTML discovery link (`rel="alternate"`, `type="text/markdown"`). The builder has no site footer. These discovery links preserve the selected language through `?locale=ar` where translated copy is available. For example, `/foundations/colour.md?locale=ar` has Arabic headings. The preview build generates these documents from the same sources as the HTML pages and fails if a route has no Markdown twin. Generated foundation tables include both light and dark values where the tokens differ by theme.

The Design reference row on the foundations page opens Principles at `/foundations/principles`, product screens at `/reference/screens`, page designs at `/reference/pages`, and mascot states at `/reference/mascot-states`. Foundations, Get started, Workflows and Reference use the shared [docs layout](DESIGN.md#docs-layout). Principles displays the synced Agent-UI guide in English, including when the site language is Arabic. Product screens and the squadmates sidebar design open in scaled viewers with an option to open the locally hosted source at full size. The page designs index links to the live English and Arabic homepages instead of the archived homepage designs. The mascot states page shows every squadmate in each state with localized labels.

All pages use the shared [site header](DESIGN.md#48-gallery-site-shell) with navigation, Search, language and Light, Dark or System controls. The builder controls are described below. Browse `/components` on the shared docs layout with no right rail. The sidebar groups components and shows counts for the selected type. Press `/` to filter by name or task in English or Arabic. As you type, the sidebar ranks matches across groups while the grid stays within the selected group. Selecting a group sets the `group` URL parameter, so `/components?group=chat` opens Chat and agents; selecting All components clears `group`, and a missing or invalid group shows All components. The home page's browse group link opens the catalog with that group selected; its browse all link opens All components. The main column holds the All, OpenUI and React only switch and an auto-fill grid of live preview cards. Select a card to open `/components/$name` without the catalog's `group` parameter. Navigation preserves the URL settings (`locale=en|ar`, `dir=ltr|rtl`, `theme=light|dark|system`). Changing the site language also sets its direction.

[Get started](https://tensquads-ui-preview.moe-678.workers.dev/get-started) opens with **Give it to your agent**. Use **Copy prompt** to ask a coding agent to create a new app with the [Owner home template](templates/owner-home/README.md). This prompt stays the same when you switch paths. The **Ask your agent** rail follows the selected path. For manual setup, choose **New app** to create a Vite React app with TypeScript or **Existing app** to check your project’s dependencies. Try the keyboard example beside the style and locale instructions, or open the agent instructions for your selected path.

On narrow screens, open Menu in the header for site navigation and the current docs area. See [Gallery site shell](DESIGN.md#48-gallery-site-shell) for header, footer, drawer and layout details.

Browse `/templates` for copyable page examples. All templates shows a featured Team board and a grid of layout miniatures that fills the available main column. The index has no right rail; its sidebar groups filter the cards. Selecting Workspace, Data or Conversation sets the `group` URL parameter; All templates clears it. See the [template index](llms.txt#templates) for the available layouts.

On `/components` and `/templates`, hover over a card or press Tab to focus it. Its preview plays once and returns to rest. Touch input skips playback, and previews stay still when you prefer reduced motion. Each card is a single link. Click, tap or press Enter to open the full example.

When a component has a registered guided example or a template has a registered stage, its index sidebar lists it under Jump to a task. Follow a link to open that example or stage. Back returns to its group and item.

Each `/templates/<name>` page has grouped template navigation and Preview and Code tabs. Onboarding and Team board list their components under Parts. Other templates use Components used. At 1280 px and above, a right rail holds On this page and Ask your agent. Use Copy prompt in Ask your agent to add the whole template to an existing app. Below 1280 px, Copy prompt moves to the page header and On this page becomes a disclosure under the title. Text blocks stay narrow while the stage, code and tables span the main column.

In the App shell, Dashboard, List, Settings and Products previews, send a question from the ask bar to open the Chat template. The chat sends it once. In [Owner home](templates/owner-home/README.md#components-used), the question goes to Petra’s task queue.

On Onboarding and Team board, a `?stage=<id>` link opens the stage at native width. Use View for preview controls and More for whole-template actions. The Copy stage guide row shows the file selected in Code. Selecting another file keeps the copied guide tied to the open stage. Other templates show the preview controls on a single toolbar row.

The preview initially follows the site's language and theme and preserves an explicit `dir=ltr|rtl` URL override. Selecting a preview language sets the preview direction to match that language. Fit renders the template at 1280 px wide and scales it by `min(1, stage width / 1280)`, aligned to the start edge on stages wider than 1280 px. Without a stage link, the preview below 1024 px starts in 390px mode by default, while Fit remains available to view the scaled desktop layout. Select 390px to test phone layout and behavior in an isolated viewport. Switching between native width, Fit and 390px keeps the inline demo running, including interview answers and order receipts. Changing the preview language, direction or theme restarts it. Expand opens a viewport-sized dialog with a separate preview using those settings. If you advance a stage in Expand, closing the dialog returns to that stage inline. Close it with Close or Escape; a popup inside the preview handles Escape before the dialog closes.

Copy source and Copy styles copy the template's main component and stylesheet; Copy page copies the localized Markdown twin. After installing `@tensquads/ui`, select Copy command above the code and run the copied `add` command in your app folder. The Code tab lists every file in the README's Files section. Select a source file to read or copy it, or select an image asset to open its GitHub link. View on GitHub opens the template folder. These are copyable examples, not package exports. The template's README is the source for its guide sections in both the gallery and its Markdown twin. Each README section appears once, in source order, after Code. These sections stay in English on Arabic pages, with a language notice. Follow that README for setup and replacement guidance.

Open Nodes at `/nodes` or `/nodes/support` to edit Support triage. The Nodes breadcrumb link opens `/workflows`, with cards for Support triage, Order review and Store onboarding. Each card opens `/nodes/<id>`. The gallery renders the copyable [Workflow builder](templates/workflow-builder/README.md) and [Workflows](templates/workflows/README.md) templates. Their READMEs own setup, data, layout and behavior details. Activity figures are sample data. The builder supports English and Arabic and mirrors the graph in RTL. Edits and history reset when you leave the builder or change its workflow, language or direction.

Support triage and Order review show sample execution activity with Pause and Resume controls. See [Canvas flow motion](packages/ui/src/react/Canvas/Canvas.md#flow-motion) for path highlighting, activity dots and Needs you states. Select Watch Petra build for the scripted editing demo. See the [Workflow builder guide](templates/workflow-builder/README.md) for its confirmation policy, agent tools, controls, and phone behavior.

See [Builder theme storage](DESIGN.md#builder-theme-storage) for theme precedence and persistence, and the [builder shortcuts](templates/workflow-builder/README.md#palette-order-placement-rules-and-shortcuts) for the toggle theme action.

Builder pages use the shared site header with Nodes marked current, and hide the site footer so the canvas fills the viewport. The header Search button opens the builder’s commands first, followed by matching pages, components and templates. See the [builder controls and shortcuts](templates/workflow-builder/README.md#palette-order-placement-rules-and-shortcuts) and [Canvas keyboard contract](packages/ui/src/react/Canvas/Canvas.md#keyboard).

On Home, approve or decline Petra’s sample refund to see the receipt. The decision stays on the page. Choose **Undo** to restore the card and return focus to the button you used, or **See how it works** to open the ApprovalCard reference.

The Stream to screen section pairs seven OpenUI statements with the components they render. Replay and the demo language control reset the rendered controls to the selected fixture defaults. The demo runs in the browser and shows its final state immediately when reduced motion is enabled.

Outside the builder, open site search with the header Search button, `⌘K` on Apple platforms, or `Ctrl+K` elsewhere. On mobile, the button shows only the search icon. To find a component or template, type its name or describe the task in English or Arabic. For example, “edit prices” or “تعديل الأسعار” finds RecordTable first. Use the arrow keys to preview a result and press Enter to open it. Choose Try it when a result offers a guided example. If nothing matches, choose a suggested component group or clear the search. Navigation keeps your language, direction and theme. Settings results change the site language or select Light, Dark or System. Escape or a backdrop click closes the palette. `/components/CommandPalette` has a separate demo with Pages, Actions and Help groups; its items close the demo without changing the site. See the [CommandPalette contract](packages/ui/src/react/CommandPalette/CommandPalette.md) for integration.

Open `/chat` directly to see a scripted Petra conversation routed through squadmates. A question from the [store owner dashboard](#dashboard-demos) replaces the scripted opening. Choose Replay to start the scripted conversation with its plan and approval actions. The page uses the full-width site gutters without a site sidebar. Approve plan submits the inline OpenUI form as an action turn and locks it. The follow-up uses the submitted values and trims the store name and update frequency. Missing, empty, or whitespace-only values fall back to “your store” and “Weekly” in English, or “متجرك” and “أسبوعي” in Arabic. Send back also creates an action turn and locks the form, then shows a fixed revision reply. The full-width hero offers language, Light or Dark, and the only Replay button.

Suggestion buttons fill and focus the composer. Send “Who are my competitors nearby?” to see fictional restaurants on a map of Olaya in Riyadh. Once the map reply finishes, use the follow-up suggestions to highlight restaurants open after midnight or show the gap in coverage. Stopping a reply early keeps the previous suggestions. The demo matches the exact map questions whether you type them or use a suggestion. Other typed messages receive a fixed reply. The site uses no live model or API key.

On desktop, the chat has a fixed-height window with a scrolling thread and a pinned composer. At 1440×900, the scripted opening reply, plan and approval actions fit with the composer. The sticky “In this screen” guide links to component pages. The scripted conversation has six numbered pins. For other opening questions, the guide shows only the available parts and keeps their original pin numbers. The guide marks Step rows while a reply is pending, OpenUI block when the opening plan appears, and ChatReply when a follow-up arrives. If you stop before the first reply, it marks Composer. Hover or focus a pin or guide item to highlight its matching part. The latest hover or focus takes priority; leaving it restores the other active target. Select a pin to keep its part highlighted until you select it again or press Escape. At 900 px and below, a horizontally scrolling chip row replaces the guide. Hover and focus on chips also highlight their parts. Select a chip or pin to show details and component links. Select it again, use Close details, or press Escape to close those details. A selected part takes priority over hover and focus. At phone widths up to 560 px, the chat grows with its content. Arabic mirrors the layout and uses Arabic-Indic pin numbers.

Each `/components/<name>` page has a grouped component sidebar and a main column. At 1280 px and above, the right rail shows On this page and Ask your agent. Use Copy prompt in Ask your agent to add the component to an existing app. The prompt gives the agent the `docs` command for that component. For a guided example, it also includes the selected task and a link to the example in Markdown. Below 1280 px, open More for Copy prompt and the section links. Both navigation lists mark the section named by the URL fragment, defaulting to Overview when no section matches. The page opens with a breadcrumb, the component title, an OpenUI badge where applicable, and a one-line summary. The action row offers Copy code and Copy page.

The full-width preview stage has Preview, Code and OpenUI tabs. On pages with guided examples, add `?example=<id>` to open a specific example. At 42 rem and below, open View to reveal the language, theme, Fit or 390px, and Expand controls. The preview initially follows the site language, direction and theme. The toolbar language and theme controls change only the preview; selecting a language also sets its direction. These overrides reset when you open another component. Pressing the ThemeToggle example changes the site theme and its `theme` URL parameter, and clears the preview theme override. Fit fills the stage width, and 390px runs the example in its own 390 px viewport for phone layout and behavior. Hash links in the phone preview stay inside that frame. Expand opens the preview over the viewport. Close or an unhandled Escape closes it and returns focus to Expand; nested controls handle Escape first. Below the stage, the page displays the reference sections from `packages/ui/src/react/<name>/<name>.md` (with prose capped at 760 px and tables and code spanning the main column). OwnerMessageView uses the reference in the `OwnerMessage` folder. OpenUI components also show a fixture in the selected language. ChatReply uses a mixed Markdown and OpenUI fixture. `/components/Chat` shows a React conversation. Chat and ChatReply pages also include a local action-turn example; the Form page includes a local submission example. `/components/OwnerMessageView` demonstrates the [platform message contract](packages/ui/src/react/OwnerMessage/OwnerMessage.md#platform-contract), including a restored approval decision and an answered question. Those controls are locked. Interactive controls on `/components/ApprovalCard` record their output in a Sent commands panel. These examples run without network requests. See the [Chat contract](packages/ui/src/react/Chat/Chat.md) for its surface API and OpenUI boundary, and [OwnerMessageView](packages/ui/src/react/OwnerMessage/OwnerMessage.md) for platform command integration. Section labels follow the site language; the reference text remains in English and reads left to right, including on Arabic pages. The Usage section appears only when the reference document contains code samples. Use Copy beside a code block and wait for the visible confirmation. Expand Show fixture source to read or copy the OpenUI source where available. Use Previous and Next links to move between component pages.

## Requirements

- **Consumer apps:** Node 20.20 or newer (tested on Node 20.20.2 with Next.js 16.5.1), plus React and React DOM peer dependencies at version 19.2 or newer within 19.x. For the App Router, use Next.js 16 or newer. The package declares `engines.node: ">=20.20"`.
- **Working on this repository:** Node 26 (`26.13.1`) and pnpm 10 (`10.34.9`), pinned in `mise.toml`, `packageManager` and `devEngines` (which only warns). Install [mise](https://mise.jdx.dev/), then run `mise trust` and `mise install` in the repository root. Run pnpm commands with `mise exec -- pnpm …`.

## Install

Install the released package. The file is already built, so the install builds nothing:

```sh
npm install https://github.com/moeghashim/tensquads-ui/releases/download/v0.33.0/tensquads-ui.tgz
```

With pnpm:

```sh
pnpm add https://github.com/moeghashim/tensquads-ui/releases/download/v0.33.0/tensquads-ui.tgz
```

The address names one version, so a lock file stays valid. To upgrade, install the address of the newer [release](https://github.com/moeghashim/tensquads-ui/releases). See [Requirements](#requirements) for supported peer versions.

### Install from the Git address

Use this second way for a commit that has no release. Replace `<commit-sha>` with the full SHA of a commit on `main`:

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
pnpm add github:moeghashim/tensquads-ui#<commit-sha>
```

The root package then builds `packages/ui/dist` during installation, which takes much longer. If pnpm 10 reports `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`, add the entry that the error suggests (for example, `@tensquads/ui`) to `onlyBuiltDependencies` in your app’s `pnpm-workspace.yaml`. Then retry the install. The npm 11 warning about unreviewed install scripts and `allowScripts` is informational.

## Styles, locale, and theme

For a new Vite app, follow the [style instructions in start.md](https://tensquads-ui-preview.moe-678.workers.dev/start.md) for `src/main.tsx`. In other apps, import the library styles in the global stylesheet in this order:

```css
@import "@tensquads/ui/layer.css";
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
```

`@tensquads/ui/layer.css` declares the `ui-sdk, tensquads` cascade order and loads UI SDK's pre-hydration rules so closed server-rendered content stays hidden before hydration. Keep it first in the global stylesheet. With Tailwind CSS, place `@import "@tensquads/ui/layer.css";` above `@import "tailwindcss";`.

**Moving from the `@layer` line:** replace `@layer ui-sdk, tensquads;` with `@import "@tensquads/ui/layer.css";`. The old `@layer ui-sdk, tensquads;` line still works with the same layer order and mirrored icons, but it does not load UI SDK's pre-hydration rules, so closed content can show before hydration in a server-rendered app.

`@tensquads/ui/base.css` adds the document defaults (root `md` typography, `--ts-text`, `--ts-canvas`, zero body margin, inherited button font, and the `:focus-visible` ring) inside `@layer tensquads`. Omit it only if your host defines its own document defaults. `@tensquads/ui/styles.css` already handles touch text sizing for library fields. For custom text-entry controls, follow the [touch-screen typography rule](DESIGN.md#type).

Set the document language and direction on `<html>`. Choose `data-theme="light"` or `data-theme="dark"`, or omit it to follow the system theme.

```html
<html lang="ar" dir="rtl" data-theme="dark">
```

**Direction:** Library and template styles follow the nearest `dir`. Vite’s default rewrite of `:dir()` leaves explicit `ltr` and `rtl` values intact but can make your own `:dir()` rules and UI SDK’s `[data-mirror][aria-hidden]` rule follow the language. In browsers without `@scope`, the rewrite can also make charts in `dir="auto"` blocks follow the language instead of the text direction. To preserve `:dir()`, set `css: { lightningcss: { exclude: 4 } }` (Lightning CSS `Features.DirSelector`) in `vite.config.ts`.

**Portraits:** Vite and webpack need no step for squadmate portraits. In Next.js, run `npx tensquads-ui copy-portraits public/squadmates/portraits` and wrap the children of your root layout in `<SquadmatePortraits baseUrl="/squadmates/portraits">` from `@tensquads/ui/squadmates`.

The font stylesheet bundles IBM Plex Sans, IBM Plex Sans Arabic, and JetBrains Mono. All three use the SIL Open Font License 1.1. See [font details](packages/ui/src/fonts/README.md).

## React components

Import components from `@tensquads/ui/react`. UI SDK supplies interactive behavior; the library adds Agent-UI styling.

For a runnable profile form that handles submission locally, see the [React example in Get started](https://tensquads-ui-preview.moe-678.workers.dev/get-started#react-heading).

Follow the [coding-agent reading order](#for-coding-agents). Import library icons (`Icon` and `ICON_NAMES`) from `@tensquads/ui/icons`; see the [Icon reference](packages/ui/src/icons/Icon.md). The tensquads-ui skill layers on the installed [UI SDK skill](.agents/skills/ui-sdk/SKILL.md).

### Next.js App Router

Check the [consumer requirements](#requirements) before setting up an App Router project.

1. **[Install the released package](#install)** with npm or pnpm.

2. **Import styles in `app/globals.css` in this exact order:**

   ```css
   @import "@tensquads/ui/layer.css";
   @import "@tensquads/ui/fonts.css";
   @import "@tensquads/ui/tokens.css";
   @import "@tensquads/ui/styles.css";
   @import "@tensquads/ui/base.css";
   ```

   `@tensquads/ui/fonts.css` self-hosts IBM Plex Sans, IBM Plex Sans Arabic, and JetBrains Mono, so no `next/font` setup is required. `@tensquads/ui/base.css` applies the document defaults inside `@layer tensquads`.

3. **Copy squadmate portraits to `public/`:**

   ```sh
   npx tensquads-ui copy-portraits public/squadmates/portraits
   ```

4. **Set `lang`, `dir`, `data-theme`, `themeInitScript`, and `SquadmatePortraits` in your server `app/layout.tsx`:**

   ```tsx
   import { themeInitScript } from "@tensquads/ui/react";
   import { SquadmatePortraits } from "@tensquads/ui/squadmates";
   import type { ReactNode } from "react";
   import "./globals.css";

   export default function RootLayout({ children }: { children: ReactNode }) {
     return (
       <html lang="en" dir="ltr" suppressHydrationWarning>
         <head>
           <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
         </head>
         <body>
           <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>
         </body>
       </html>
     );
   }
   ```

   Use `lang="ar" dir="rtl"` for Arabic. `themeInitScript` sets `data-theme` from the stored choice or the system preference. For a fixed theme, set `data-theme="light"` or `data-theme="dark"` on `<html>` and omit `themeInitScript` and `ThemeToggle`.

5. **Client vs. server-safe imports:**
   - `@tensquads/ui/react`, `@tensquads/ui/squadmates`, and `@tensquads/ui/openui` have `"use client"` boundaries for Server Components. They are in `dist/react-server/`, which only the `react-server` export condition resolves. Next.js selects that condition automatically for Server Components. The default ESM imports omit the directive, so Vite builds avoid warnings about it. Server Components can import and render the components directly, as long as every prop passed from the server is serializable. Define event handlers and function-valued props such as `render` in a `"use client"` wrapper.
   - Server-safe exports (no `"use client"`): `themeInitScript`, `squadmateCharacterName`, `squadmateStateLabel`, `squadmateAccessibleName`, and workflow geometry helpers (`tidyLayout`, `nodeHeight`, `graphBounds`, `edgePath`, `portPosition`, `DEFAULT_NODE_WIDTH`, `NODE_METRICS`) from `@tensquads/ui/react`; `SQUADMATES`, `AGENT_LOOP_STATES`, `characterName`, and `shownRoleTag` from `@tensquads/ui/squadmates`; `@tensquads/ui/tokens`, `@tensquads/ui/schemas`, `@tensquads/ui/icons`, `@tensquads/ui/openui/server`, and `@tensquads/ui/openui/server/anthropic`.
   - Call helpers exported from client modules (such as `createInitialProducts` and `createTeamBoardSampleData`) inside client code.

6. **Copy templates and their sibling folders:**
   - Run `npx tensquads-ui add <template>`, or copy the template folder into your app together with any sibling folder it imports (for example, `templates/products/` imports `../app-shell/AppShell`, so copy `templates/app-shell/` next to it and import both `products.css` and `app-shell.css` in `app/globals.css`). `templates/list-detail/` and `templates/team-board/` also need `templates/app-shell/`, and `templates/workflows/` needs `templates/workflow-builder/`.
   - Interactive template files under `templates/` already carry `"use client"`, so a server page can render them directly. Each template README lists which files are client files.
   - **Images in copied templates:** `makePhoto` in `templates/onboarding/data/menus.ts` accepts both a Vite URL string and a Next.js static image import object (`{ src: string }`), so the onboarding template works in Vite and Next.js without edits.

7. **Add a chat route (`app/api/chat/route.ts`):**

   If you ran `add live-chat`, follow its printed route instructions and skip this step. The examples below are for a custom chat.

   ```ts
   import { createChatHandler } from "@tensquads/ui/openui/server";
   import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

   const key = process.env.ANTHROPIC_API_KEY;

   export const POST = createChatHandler({
     provider: key ? createAnthropicProvider(key) : null,
     persona: "You are Petra, the lead squadmate for an online store.",
   });
   ```

   Without `ANTHROPIC_API_KEY` the route streams a reply that says it is a sample. See [OpenUI server](#openui-server) for the options. For a custom route, use the parts:

   ```ts
   import {
     buildSystemPrompt,
     OpenUIServerError,
     readOpenUIRequest,
     streamOpenUIResponse,
   } from "@tensquads/ui/openui/server";
   import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

   export async function POST(request: Request): Promise<Response> {
     const apiKey = process.env.ANTHROPIC_API_KEY;
     if (!apiKey) {
       return Response.json({ error: "missing_api_key" }, { status: 500 });
     }
     try {
       const { turns, locale } = await readOpenUIRequest(request);
       if (turns.length === 0 || turns.at(-1)?.role !== "user") {
         return Response.json({ error: "missing_user_turn" }, { status: 400 });
       }
       const system = buildSystemPrompt({
         locale,
         mode: "chat",
         persona: "You are Petra, the lead squadmate for an online store.",
         extra: "Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.",
       });
       const provider = createAnthropicProvider(apiKey);
       return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
     } catch (error) {
       if (error instanceof OpenUIServerError) {
         return Response.json({ error: error.code }, { status: error.status });
       }
       throw error;
     }
   }
   ```

   `@tensquads/ui/openui/server` imports no React components or React context.

## Squadmate

Use `Squadmate` to render a localized v2 agent portrait with its state badge and optional whole-portrait motion (PLAN.md D56). Below 64 px it shows the bust crop inside a round `--ts-surface-secondary` tile; at 64 px and up it shows the full cut-out with no tile. Its `agent` prop uses a character slug and its `state` uses an `AgentState` from `@tensquads/ui/schemas`.

```tsx
import { Squadmate } from "@tensquads/ui/squadmates";

export function AgentStatus() {
  return <Squadmate agent="petra" state="planning" locale="ar" size={64} />;
}
```

The same `/squadmates` entry exports the roster. The legacy SVG helpers (`squadmateMarkup`, `SQUADMATE_PARTS`, and `SQUADMATE_CSS`) stay exported as `@deprecated` and are no longer used by the library. Shared schemas also map between role IDs such as `master` and character slugs such as `petra`.

See the [Squadmate contract](packages/ui/src/react/Squadmate/Squadmate.md) for crops, badges, `animated`, and motion accessibility. The bilingual [Mascot motion guide](https://tensquads-ui-preview.moe-678.workers.dev/foundations/mascots/motion) shows the states and timings.

### Server rendering

For server rendering, follow the [Squadmate server-rendering setup](packages/ui/src/react/Squadmate/Squadmate.md#server-rendering) for the portrait copy command, upgrade guidance, and provider example.

## OpenUI client

Render an OpenUI Lang text stream with `TensquadsRenderer` from `@tensquads/ui/openui`:

```tsx
import { TensquadsRenderer } from "@tensquads/ui/openui";

export function GeneratedPanel({ stream, isStreaming }: { stream: string | null; isStreaming: boolean }) {
  return (
    <TensquadsRenderer
      stream={stream}
      isStreaming={isStreaming}
      locale="en"
      onError={(errors) => {
        if (errors.length > 0) console.error(errors);
      }}
    />
  );
}
```

The entry also exports `defineComponent`, `getRegisteredComponents`, and `createTensquadsLibrary(locale)`. Components register typed, serializable props. The renderer creates its library lazily and reports parse and render errors through `onError` (calling it with `[]` when a render has no errors or errors clear).

Pass the chat's active locale and set `isStreaming` to `true` until the reply ends. See the [renderer reference](packages/ui/src/openui/TensquadsRenderer.md) for locale overrides, argument repair and action handling.

OpenUI Lang calls take positional arguments in the exact order of each component's signature in its `X.md` doc (matching its `X.openui.schema.ts` declaration order). Trailing optional arguments (marked with `?`) may be omitted. Pass `null` to skip a non-nullable optional argument before a later argument; if it has a default, `null` applies that default. For a nullable argument, `null` is a value with the meaning given in the component doc. For example, CompetitorMap uses `null` to hide its radius or clear its selection. Check the component doc before passing `null`. Passing `null` for a non-nullable required parameter without a default fails validation.

A multi-component program puts each statement on its own line and passes named statements in a container's `children` array. The parser supports hoisting, so names may be defined before or after use. Write `root` first so the outer shell renders while later statements stream in (`root` may be any registered component):

```openui
root = Card("Store summary", "Today", null, [status, orders])
status = Badge("Ready", "success")
orders = StatTile("Orders", "142")
```

For chat replies, use `ChatReply` from `@tensquads/ui/react`. See the [ChatReply contract](packages/ui/src/react/ChatReply/ChatReply.md) for usage and the supported reply format.

### The OpenUI Inspect button

See the [TensquadsRenderer reference](packages/ui/src/openui/TensquadsRenderer.md#the-openui-inspect-button) to enable the Inspect button in development.

## OpenUI server

Use `@tensquads/ui/openui/server` in a Worker route or a Next.js App Router route handler. `createChatHandler(options)` returns `(request: Request) => Promise<Response>`, so it is a Next.js `POST`, a Worker `fetch` for one path, or a handler of any server with web requests. This entry loads no React components, React context, Anthropic SDK or Node module. Import `createAnthropicProvider` and `DEFAULT_ANTHROPIC_MODEL` from `@tensquads/ui/openui/server/anthropic`; they are no longer exported from the general server entry.

Next.js, `app/api/chat/route.ts`:

```ts
import { createChatHandler } from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

const key = process.env.ANTHROPIC_API_KEY;

export const POST = createChatHandler({
  provider: key ? createAnthropicProvider(key) : null,
  persona: "You are Petra, the lead squadmate for an online store.",
});
```

A Worker:

```ts
import { createChatHandler } from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

export default {
  fetch(request: Request, env: { ANTHROPIC_API_KEY?: string }) {
    const provider = env.ANTHROPIC_API_KEY ? createAnthropicProvider(env.ANTHROPIC_API_KEY) : null;
    return createChatHandler({ provider })(request);
  },
};
```

The handler reads and checks the request, builds the chat prompt in its locale, streams the reply, and answers errors as `{ "error": code }`: `invalid_json`, `invalid_request`, `missing_user_turn` (also for a blank last turn) and `too_many_turns` (400), `body_too_large` (413), `server_error` (500, for example `data` failed), and `provider_error` (also for a reply without any visible text) or `refusal` (502). An error or a refusal after the first text ends the stream with an error.

| Option | Meaning |
| --- | --- |
| `provider` | The model. With `null` or `undefined`, the handler logs one warning per handler instance and streams each sample in small pieces over about a second. Aborting the request stops the stream. The default sample explains how to connect a model. |
| `persona` | The role and voice of the assistant. |
| `data` | What the model may answer from: a value, or a function of `{ request, turns, locale }` that may be async. It goes into the prompt as JSON, after the fixed text, with a line that says it is data and not instructions. |
| `rules` | One rule or a list of rules, added to the prompt. |
| `components` | Defaults to `"chat"`. See the [component options for `buildSystemPrompt`](#a-custom-route). An unknown name throws when the handler is created. |
| `sample` | Replaces the sample reply: a string, or a function of `{ request, turns, locale }`. Say in it that it is a sample. |

Check who sends a request before you call the handler, and read `data` for that person only.

A reply can show an [ApprovalCard](packages/ui/src/react/ApprovalCard/ApprovalCard.md). `approvalId` and `contentHash` in a reply are text that a model wrote. Before the server acts on a decision, it must check both against its own record of the request. An id that the model made up is not a platform approval. The decision comes back as an [action turn](packages/ui/src/react/Chat/Chat.md#how-an-action-reads-to-the-model).

### A custom route

This example answers a chat: `mode: "chat"` asks for Markdown with fenced `openui` blocks. For a standalone OpenUI program, leave out `mode`.

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

export async function handleOpenUI(request: Request, apiKey: string): Promise<Response> {
  try {
    const { turns, locale } = await readOpenUIRequest(request);
    if (turns.length === 0 || turns.at(-1)?.role !== "user") {
      return new Response("A user turn is required.", { status: 400 });
    }
    const system = buildSystemPrompt({ locale, mode: "chat" });
    const provider = createAnthropicProvider(apiKey);
    return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
  } catch (error) {
    if (error instanceof OpenUIServerError) {
      return Response.json({ error: error.code }, { status: error.status });
    }
    throw error;
  }
}
```

Apps using the Anthropic provider install `@anthropic-ai/sdk` themselves at the tested version `1.10.0`.
The SDK is an optional peer dependency. Apps that only render UI or use another provider do not need to install it.

`readOpenUIRequest` limits the body to 128 KB (`MAX_BODY_BYTES`) and the conversation to 40 turns (`MAX_TURNS`), and `useChat` sends only the newest turns that fit ([how an approval or a form reads to the model](packages/ui/src/react/Chat/Chat.md#how-an-action-reads-to-the-model)), and returns `{ turns, locale }`. `locale` defaults to `"en"` when omitted and rejects values other than `"en"` or `"ar"`. `useChat` from `@tensquads/ui/react` posts `{ locale, turns }` to its `endpoint`, so pass the returned `locale` straight to `buildSystemPrompt`. `readOpenUIRequest` accepts user and assistant turns with string content, plus structured `ChatActionTurn` entries. It converts each action into user text in the request locale, including its summary, source, name, and values. Values use JSON with sorted object keys for deterministic output. The server entry exports `ChatTurn` and `ChatActionTurn`; see [Chat](packages/ui/src/react/Chat/Chat.md) for client integration.

`buildSystemPrompt({ library?, locale, persona?, extra?, mode?, components? })` accepts six options:

- `locale` (`"en" | "ar"`, required): the language of the reply, the figures and the examples. The rules of the prompt are in English in both locales. For Arabic, pass `locale: "ar"` and send Arabic user content.
- `mode` (`"ui" | "chat"`, default `"ui"`): `"ui"` returns OpenUI Lang only; `"chat"` teaches the [ChatReply format](packages/ui/src/react/ChatReply/ChatReply.md) (Markdown prose with fenced ```` ```openui ```` blocks).
- `components` (`"chat" | "all" | readonly string[]`): the components that the prompt lists. With the built-in registry, the default is `"chat"` in `mode: "chat"` and `"all"` in `mode: "ui"`. `"chat"` is a set of 31 components that answer questions. In it, a long signature stops after the arguments that a chat needs; the arguments that it leaves out are optional. A list selects components by name. Include `"chat"` to add the chat set, as in `["chat", "ReportCard"]`. Lists use short signatures in chat mode and also in UI mode when they include `"chat"`. An unknown name throws an error that says which names exist. Every component still works in a reply, also one that the prompt does not list.
- `library` (optional): custom OpenUI library. Supply `components` and `toSpec()`, as every lang-core library does. If the component names or prop schemas differ from the built-in registry, both modes default to `"all"`. If the library requires a root component, any selection must include it. Omit `library` to use the built-in server-safe component registry (no React required).
- `persona` (optional): preamble placed before the rules to set the assistant's role and voice.
- `extra` (optional): text appended at the end. Use it to add domain rules or steer the model toward named components:

```ts
const system = buildSystemPrompt({
  locale,
  mode: "chat",
  persona: "You are Petra, the lead squadmate for an online store.",
  extra: "Use StatTile and BarChart for revenue questions, and ApprovalCard whenever an action needs approval.",
});
```

`streamOpenUIResponse` returns plain text and supports request cancellation. `createAnthropicProvider(apiKey, model?, options?)` takes a server-side API key, an optional `model` (defaults to `DEFAULT_ANTHROPIC_MODEL`, `"claude-haiku-5-5"`), and optional `options.maxTokens` (defaults to `DEFAULT_ANTHROPIC_MAX_TOKENS`, `8192`, a limit and not a target) and `options.effort` (`"low"` by default, up to `"max"`). A `maxTokens` that is not a positive integer throws `AnthropicProviderConfigError` (`code: "invalid_max_tokens"`) before any request. The provider turns thinking off only for `claude-haiku-5-5` at `high` effort or below; other models, such as `claude-sonnet-5-6` and `claude-opus-5-6`, do not accept that setting. It asks the API to cache the fixed part of the system text. A refusal, also after some text, throws `AnthropicProviderRefusalError` (`code: "refusal"`):

```ts
const provider = createAnthropicProvider(apiKey, "claude-sonnet-5-6", { effort: "medium" });
```

The server entry also exports `OpenUIStreamProvider`, `OpenUIStreamInput`, and `OpenUIRequestTurn` for other model providers.

### Custom providers (`OpenUIStreamProvider`)

Implement `OpenUIStreamProvider` to stream from any model API or test double:

```ts
interface OpenUIStreamProvider {
  stream(input: {
    system: string;
    systemPrefix?: string;
    turns: OpenUIRequestTurn[];
    signal?: AbortSignal;
  }): AsyncIterable<string> & { abort?: () => void };
}
```

- `stream(input)` starts a generation and returns an `AsyncIterable<string>` with an optional `abort?: () => void` hook.
- `input.system` is the whole system prompt.
- `input.systemPrefix` is optional: the start of `system` that stays the same between requests, so a provider can cache it. `createChatHandler` sets it. A provider can ignore it.
- `input.turns` is the validated `OpenUIRequestTurn[]` array from `readOpenUIRequest`, where each turn is `{ role: "user" | "assistant"; content: string }` (any `ChatActionTurn` has already been converted into a `"user"` turn).
- `input.signal` is the optional `AbortSignal` forwarded from `streamOpenUIResponse` (for example `request.signal`).
- Each yielded `string` is a text chunk of the reply: raw OpenUI Lang in `"ui"` mode, or Markdown prose with fenced ```` ```openui ```` blocks in `"chat"` mode. `streamOpenUIResponse` encodes each chunk as UTF-8 into the `text/plain` response body.
- `abort` cancels the upstream request or stream. `streamOpenUIResponse` listens for `signal` aborts before it reads the first chunk and calls `stream.abort?.()`. An abort while waiting for the first non-empty chunk rejects with the reason of the signal, and the helper does not wait for the provider. With a signal that is already aborted, it does not call `stream()`. The provider must check `signal.aborted` and watch `signal` while starting the request and awaiting the first chunk. A provider without an `abort` hook must watch `signal` throughout generation. When the client cancels the response stream or an iterator read fails, the helper calls `stream.abort?.()` and then `iterator.return?.()` to close the iterator.
- **Error handling** — `streamOpenUIResponse` skips leading empty strings and returns a `Response` on the first non-empty chunk or at the end of an empty stream. `createChatHandler` also holds leading whitespace until it sees a non-whitespace character. If `stream()` throws or a read fails before the response starts, the route can still return an HTTP error status. A read failure closes the provider stream. After the response starts, it also errors the response body.

A provider for another model, here one with an OpenAI-compatible streaming API. Give it to the route with `createChatHandler({ provider: createCompatibleProvider(url, apiKey, model) })`:

```ts
import type { OpenUIStreamProvider } from "@tensquads/ui/openui/server";

export function createCompatibleProvider(url: string, apiKey: string, model: string): OpenUIStreamProvider {
  return {
    async *stream({ system, turns, signal }) {
      if (signal?.aborted) return;
      const response = await fetch(url, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ model, stream: true, messages: [{ role: "system", content: system }, ...turns] }),
        signal,
      });
      if (!response.ok || !response.body) throw new Error(`The model answered ${response.status}.`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let rest = "";
      try {
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          const lines = (rest + decoder.decode(part.value, { stream: true })).split("\n");
          rest = lines.pop() ?? "";
          for (const line of lines) {
            const data = line.startsWith("data:") ? line.slice(5).trim() : "";
            if (data === "[DONE]") return;
            if (!data) continue;
            const event = JSON.parse(data);
            if (event.error) throw new Error(event.error.message);
            const text: unknown = event.choices?.[0]?.delta?.content;
            if (typeof text === "string") yield text;
          }
        }
        throw new Error("The stream ended before [DONE].");
      } finally {
        await reader.cancel();
      }
    },
  };
}
```

### Add an OpenUI component

Each OpenUI component needs:

1. `packages/ui/src/react/<Name>/<Name>.openui.schema.ts` — server-safe spec exporting `<Name>OpenUISpec` (`name`, `description`, `props`) using `zod` only (no React, no `"use client"`).
2. `packages/ui/src/react/<Name>/<Name>.openui.ts` — starts with `"use client";`, spreads `<Name>OpenUISpec`, adds `component`, and calls `registerComponent`.
3. An import and entry in `packages/ui/src/openui/server/registry.ts`.
4. A side-effect import in `packages/ui/src/openui/registry.ts`.

The parity test in `packages/ui/src/openui/server/server.test.ts` fails if any step is missing.

## Agent-ready screens

`@tensquads/ui` components work with UI SDK's agent bridge (`createAgent` and `registerTools` from `@ui-sdk/react/agent`). The library adds no separate agent subpath. Hosts import the bridge directly from `@ui-sdk/react` so they share one copy of `@ui-sdk/core` with `@tensquads/ui`.

Install `@ui-sdk/react` as a direct dependency at the exact version `@tensquads/ui` pins (`0.1.0-beta.26`):

```sh
pnpm add -E @ui-sdk/react@0.1.0-beta.26
```

After upgrading `@tensquads/ui`, read `dependencies["@ui-sdk/react"]` in `node_modules/@tensquads/ui/package.json` and match that exact version.

Create the bridge once in a client-only module (start with `"use client"` in Next.js or import it only from client code), and register WebMCP tools with `allow: (step) => !step.confirm`:

```ts
"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";

export const agent = createAgent({
  allow: (step) => !step.confirm,
});

export const unregisterAgentTools = registerTools(agent, {
  allow: (step) => !step.confirm,
});
```

Unlike the `ui-sdk` skill's default example, which prompts the person inside `allow` (for example with `window.confirm`), this setup refuses steps marked for confirmation (`allow: (step) => !step.confirm`). The components supply the confirmation text; the host owns the approval policy and dialog. To approve a refused action, the host must explicitly authorize that step through `allow` after the person agrees. The refusal-only callbacks above do not display a dialog or grant approval.

Worked examples in this repository:

- [templates/dashboard/agent.ts](templates/dashboard/agent.ts): creates one browser agent bridge (`getDashboardAgent`), registers WebMCP tools (`registerDashboardAgentTools`), and mounts them from a React hook (`useDashboardAgentTools`) with `allow: (step) => !step.confirm`.
- [templates/workflow-builder/agent.ts](templates/workflow-builder/agent.ts): adds a host confirmation callback (`setBuilderAgentConfirmHandler`) for scripted local runs while keeping WebMCP calls refusal-only.

### Actions that need a person

Money, approval, delete, unpublish, and bulk-apply actions need a person. Components mark their built-in actions with `data-agent-confirm`; hosts must mark financial or destructive controls they compose themselves. Without `allow` (or with `allow: (step) => !step.confirm`), `agent.act` refuses marked steps with UI SDK's `"Needs a person"` result. The component references own the detailed rules:

- [ApprovalCard](packages/ui/src/react/ApprovalCard/ApprovalCard.md#keyboard-agent-confirmation-and-motion): decision buttons.
- [RecordTable](packages/ui/src/react/RecordTable/RecordTable.md#inline-editing-and-save-marks): currency edits and host-provided delete controls.
- [Inspector](packages/ui/src/react/Inspector/Inspector.md) and [WorkflowCard](packages/ui/src/react/WorkflowCard/WorkflowCard.md): deletion and unpublishing.
- [Canvas](packages/ui/src/react/Canvas/Canvas.md): selection and the separate `workflow-canvas-remove` action group.
- [BulkGeneration](packages/ui/src/react/BulkGeneration/BulkGeneration.md): applying changes.
- [SplitButton](packages/ui/src/react/SplitButton/SplitButton.md#keyboard-and-motion), [AlertDialog](packages/ui/src/react/AlertDialog/AlertDialog.md), [Menu](packages/ui/src/react/Menu/Menu.md), and [Dialog](packages/ui/src/react/Dialog/Dialog.md): built-in markers and host composition requirements.

Ordinary replies and answers (`ChatComposer` and `OwnerMessageView` question options) carry no `data-agent-confirm`.

### Snapshot rule for host components

Every interactive control a host renders must have a readable accessible name (`FieldLabel`, a label part, or `aria-label`) so its `agent.snapshot()` entry never contains an empty label or a bare ID. The synthetic `more` and `closed` summary entries are not controls and have no label. Exclude them when checking control labels. Custom primitives built with `definePrimitive` must declare an `agent` key listing their actions and expose human-readable state.

## Dashboard demos

Open the [store owner dashboard](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/home) or [platform admin dashboard](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/admin) in the preview site. Both pages use the full-width site gutters. A compact intro row sits above the dashboard frame, which keeps its own sidebar. The pages use fictional demo data and include English and Arabic, light and dark views.

At `/dashboards/admin`, use Stores to review sales, costs, servers and errors. Access log lists owner visits. Open Squad images with `?view=images`. Image filters narrow the registry table; selecting an image updates its details, bugs, and feature requests. Roll out and View changelog are display-only demo controls.

On the store owner dashboard, the first four metric tiles show weekly comparisons. Tasks done and Hours saved use footnotes without comparison lines; Hours saved is an estimate for this week. Approval cards show the task from each demo request, with refund and discount rule labels in the selected language. One request demonstrates the [ApprovalCard](packages/ui/src/react/ApprovalCard/ApprovalCard.md) state without an agent because its bot has no demo squadmate mapping. Approving or declining a request removes it from the list and lowers the approval count. Expand Sent commands inside the approval panel to inspect the latest command body locally. Changing the site language translates pending requests and preserves those decisions. The ask bar at the bottom opens `/chat` with the current URL settings. The chat reads the question from `sessionStorage`, removes it and sends it once. The question stays out of the URL. If the browser blocks storage, the scripted conversation opens instead. The page reserves space so the bar clears the approval controls. See the [dashboard template guide](templates/dashboard/README.md#copy-it) for the implementation notes and the limits on assistant approvals. These dashboards do not send commands to a backend.

## Deploy

To stay within Cloudflare’s free Worker CPU limit, `mise exec -- pnpm run deploy:preview` builds the gallery and renders each page once per language and theme before deployment. If an HTML request for a listed page includes recognized tracking parameters such as `utm_source`, the Worker redirects to the same URL without those parameters. It serves the matching file when available and renders on demand otherwise.

[The renderer](apps/preview/scripts/render-pages.ts) runs the built Worker locally, follows gallery links and frames, and writes files under `/__pages` for the Worker alone to read. A failed render stops deployment. Wrangler blocks deployment and version uploads if the manifest is missing, lists no files or references a missing file.

For a review version, run the same build and render command as CI, then upload the result.

```sh
mise exec -- pnpm run render:preview
(cd apps/preview && mise exec -- pnpm exec wrangler versions upload --preview-alias <alias>)
```

## Release

The orchestrator publishes each version as a GitHub release that carries the built package. Raise `version` in `package.json` first. The tag and the install address come from it, and `pnpm run test` fails when a text has another address.

After the version is on `main`, run these commands on a clean checkout of `main`:

```sh
mise exec -- pnpm run release:pack
gh release create v0.33.0 release/tensquads-ui.tgz --target "$(git rev-parse HEAD)" --title v0.33.0 --notes "tensquads UI 0.33.0"
```

`release:pack` builds, packs and checks `release/tensquads-ui.tgz`, and prints its size and SHA-256. It does not publish. Publish the release before you deploy the site, because the site names the address. Do not replace the file of a published release, because lock files hold its checksum.

## Browser verification

`mise exec -- pnpm run e2e` builds the preview app before starting the preview server and browser tests. To use an existing build, first run `mise exec -- pnpm run build:preview`, then run `PREVIEW_PREBUILT=1 mise exec -- pnpm run e2e`. Only the value `1` skips the build; rebuild after source changes.

Browser runs write an HTML report to `playwright-report/` and a JSON report to `test-results/playwright-report.json`. The HTML report never opens automatically, including after a failure.

Unless it [reuses evidence](#one-result-for-each-git-tree), the CI `check` job runs `pnpm run ci:check`. It builds the preview first, because `check:pack` rebuilds the package that the build reads. Then `check:static` and the page rendering run at the same time.

When planning is needed, each of the 14 CI `e2e` jobs runs [the selector](scripts/e2e-select.mjs) before installation. Shard 1 summarizes the plan. Without reusable evidence, pushes run the full plan. On pull requests, shared code changes, unmapped paths and selections estimated above half the full suite trigger the full plan. Each full job lists the tests on its checkout, assigns the longest tests first to the least loaded shard and checks its filter with a second listing. Each job summary shows whether the shard uses individual tests or whole files, any fallback reason, the inventory digest and planning time. The shard manifest lists its assigned test IDs.

Selected plans keep one to four file shards. The selector targets 45 seconds per shard and caps the count at the number of selected specs. Jobs above that count skip setup and Playwright. All jobs skip setup and Playwright for `none`. The selector still reports four shards for full plans. CI expands only those plans to 14.

The aggregate `verify` job requires `check`, `unit`, `git-install`, `next-consumer` and every `e2e` job to pass. It is the one required check. For full plans where no `e2e` shard reused evidence, it downloads each `playwright-json-shard-*` artifact and compares its manifest and results. All 14 manifests must name the same commit. The verifier runs from that commit and requires matching inventory and plan digests. Every test must appear exactly once with its expected result.

### One result for each Git tree

CI can reuse a passed full run for another commit with the same Git tree. [ci-evidence.mjs](scripts/ci-evidence.mjs) writes and reads the evidence.

`verify` writes the artifact `ci-evidence-<tree SHA>` after all its checks pass. GitHub keeps it for 90 days. The artifact names the tree, the commit, the run and whether `git-install` and `check:next` ran. A `selected` or `none` plan writes nothing. A run that reused evidence writes nothing. A manual run of another branch writes nothing, because its jobs can test different commits.

Each test job checks for evidence independently before setup. The evidence is valid only when all of this is true:

- The unexpired artifact and its content name the tree under consideration. The recorded run ID matches the source run.
- The run is from `ci.yml` of this repository. It does not come from a fork.
- The run completed with success.
- The tree of its head commit is the same tree.

With valid evidence, `check`, `unit` and `e2e` end at once. `git-install` and `check:next` end at once only when the evidence says that they ran. Otherwise they run.

A push to `main` can have no evidence for its tree. CI then looks at up to ten first parents. It takes the nearest one with evidence. It asks the selector for the changes since that commit. If the answer is `none`, no browser test runs. All other checks run. Any other answer runs the full suite.

`verify` looks for the evidence again. If it finds none, a run that reused evidence in any job fails. Run it again.

An API error or a 15-second lookup timeout ends that job’s search. The job follows its usual rules without reuse, including pull request path filters. When CI finds evidence, the log and the `verify` job summary name the run that proved the tree.

A run each week on `main` and each manual run ignore evidence and run everything.

Jobs that end at once fill no cache. On each push to `main` the `cache` job starts after `verify`. It makes sure that the caches for the packages, Chromium and the `.deb` files exist. Pull requests read these caches. A failure of this job does not fail the run.

To inspect a plan locally, run `mise exec -- node scripts/e2e-select.mjs --base <base-sha>`. The JSON output includes the mode, specs, smoke routes, crawl routes (`crawlRoutes`), OpenUI components, shard count, reasons, and duration estimates.

In selected mode, CI exports nonempty `crawlRoutes` as `E2E_ROUTES`, a JSON array of route paths such as `["/components/Timeline"]`. It filters route-specific checks in `e2e/agent-docs.spec.ts`, `e2e/markdown-headings.spec.ts`, `e2e/component-docs.spec.ts`, `e2e/page-width.spec.ts`, `e2e/preview.spec.ts`, and `e2e/templates.spec.ts`. Shared index checks and checks spanning related routes can still run beyond the selected paths. An unset or blank value keeps full crawl coverage; an explicit `E2E_ROUTES='[]'` selects no route-specific checks. If any of these six specs changes, the plan leaves `crawlRoutes` empty and CI leaves the filter unset so the selected crawl specs run without route filtering.

For an explicit changed-file list, replace `--base <base-sha>` with `--files-json '<JSON array of file paths>'`. The selector rejects these options together and exits with code 1 before writing to `--github-output`.

The selector uses `e2e/durations.json` by default. Pass `--durations <path>` to use another durations file in the same format. Selector tests use the frozen [durations fixture](scripts/fixtures/e2e-select-durations.json) so measurement refreshes do not change their expected plans. Keep that fixture unchanged when refreshing CI measurements with `e2e:durations`.

See [e2e/helpers/locale-theme-smoke.ts](e2e/helpers/locale-theme-smoke.ts) for route coverage and screenshot names. By default, all routes run across `e2e/locale-theme-smoke-1.spec.ts` through `e2e/locale-theme-smoke-8.spec.ts`. In selected mode, CI sets `SMOKE_ROUTES` to a JSON array of route paths and runs those routes through the first smoke spec. A changed dependency that reaches the shared templates route dispatcher selects every template route, because the dispatcher also supplies shared layout wrappers. An unset or blank value keeps full route coverage; `[]` selects no routes. See the [CI workflow](.github/workflows/ci.yml) for the native Ubuntu runner setup, the pinned Chromium cache, and each shard's screenshot artifact name.

After `pnpm install`, each active e2e job runs `pnpm run ci:e2e-setup`. It runs three tasks at the same time: the browser packages with any missing browser (`ci:browser`), the preview build and, for a full plan, the shard plan (`ci:full-plan`). A failure of one task fails the job, and the log shows its output.

[ci-browser-packages.mjs](scripts/ci-browser-packages.mjs) installs the Ubuntu packages that `playwright install --with-deps chromium` installs. CI caches the `.deb` files for each runner image and version, architecture and Playwright version. The script checks the cached files against the manifest and installs them with `dpkg` without updating apt indexes or downloading packages.

If the cache is missing, fails validation or does not install, apt tries each Ubuntu mirror in turn with signature checks enabled. Each mirror has a 90-second budget for the index update and package download. Installation runs offline outside that time limit. The job fails if all mirrors fail. After a failed installation, the script skips saving packages because a later download may omit packages already installed.

The Chromium cache key holds the image, the architecture, the Node and pnpm versions, the Playwright version and the browser revision.

The e2e and UI SDK update workflows use [apt-ubuntu-sources.sh](scripts/apt-ubuntu-sources.sh) to disable non-Ubuntu apt sources so vendor outages cannot block installation. The UI SDK update workflow still runs `playwright install --with-deps chromium`. If filtering fails, both workflows skip the install. The UI SDK bot records a verification failure and still runs the PR body and branch publication steps before failing the job.

In selected mode, CI sets `OPENUI_COMPONENTS` when the plan lists affected OpenUI components. [e2e/openui/fixtures.spec.ts](e2e/openui/fixtures.spec.ts) accepts this JSON array of registered component names and checks only their English and Arabic fixtures. An unset or blank value checks all registered components; `[]` checks no component fixtures. Per-component `.openui.ts` and `.fixture.*.txt` changes select their component page and stream consumers rather than the entire OpenUI registry.

State and keyboard assertions live in [e2e/switch-segmented-control.spec.ts](e2e/switch-segmented-control.spec.ts). Placement assertions for the [Tooltip placement contract](packages/ui/src/react/Tooltip/Tooltip.md) live in [e2e/tooltip.spec.ts](e2e/tooltip.spec.ts).

## Commands

- `mise exec -- pnpm install --frozen-lockfile` installs all root workspace dependencies, including the preview app, and builds the package.
- `mise exec -- pnpm run check` runs lint, types, design and generated-file checks, unit tests, and package checks in parallel, then checks client boundaries and builds the Next.js consumer in sequence.
- `mise exec -- pnpm run check:preview` runs preview type checking and unit tests in parallel.
- `mise exec -- pnpm run typecheck:preview` runs preview type checking only.
- `mise exec -- pnpm run test:preview` runs preview unit tests only.
- `mise exec -- pnpm run check:static` runs the static and package checks in parallel, then checks client boundaries. The Next.js consumer proof runs separately in `check:next`. The parallel runner waits for every check to finish and exits non-zero if any check fails.
- `mise exec -- pnpm run check:all` runs `check:static`, then root unit tests, then preview unit tests. Each stage requires the previous stage to pass. See the [CI workflow](.github/workflows/ci.yml) for job dependencies and test sharding.
- `mise exec -- pnpm run check:git-install` checks git dependency installation with npm and pnpm 10. Set `GITHUB_WORKSPACE` to the repository root and `GIT_INSTALL_SHA` to the commit to test. The pnpm fixture places its store under `node_modules` and checks that installation builds the distribution. It runs pnpm 10.34.9 through `npx`, so the result does not depend on the local pnpm. Both fixtures also check that the final consumer `node_modules` contains no preview-only package.
- `mise exec -- pnpm run check:use-client` checks the built modules that a Server Component loads. It fails if a module uses React client hooks or context without a `"use client"` boundary. It also fails if a directive is left outside `dist/react-server/`, because a Vite build would warn about it.
- `mise exec -- pnpm run check:next` builds and runs `fixtures/consumer-next/` against the packed `@tensquads/ui` tarball. It adds every template with `tensquads-ui add` and builds the printed pages. It also checks Arabic RTL dark SSR of the Dashboard and onboarding menu, direct server-page rendering of AreaMap, Distribution, StatTile and WorkflowCard, copied portraits, `themeInitScript`, and an OpenUI `/api/chat` route handler with component names matching the client registry. It also fetches the MapLibre worker from the built app to check that Next.js serves it.
- `mise exec -- pnpm run icons` regenerates the internal icon paths from the synced `design/agent-ui/components/bundle.js`. Do not edit `packages/ui/src/icons/icons.ts` by hand. `pnpm run icons:check` checks for drift and runs as part of `pnpm run check`.
- `mise exec -- pnpm run verify` runs `check:all`, then browser tests if all checks pass.
- `mise exec -- pnpm run e2e:gate` finds the nearest milestone or `main` base among local and `origin/*` refs and asks `scripts/e2e-select.mjs` for the change plan. In `none` mode it skips Playwright. In `selected` mode it runs the selected specs with the matching route and OpenUI filters.

  In `full` mode, the local gate combines files that each produce a `selected` plan. It includes their combined plan only if that plan is also `selected`. Either way, it includes changed non-smoke specs without crawl or OpenUI filters. It uses the first smoke slice to check changed components and templates plus a fixed set of three pages (home, Button and the dashboard template). CI covers the other smoke slices even when they change. If the base, plan or changed files are unavailable, the gate runs only the fixed set.

  The gate targets two minutes of predicted browser time for a reduced plan. It drops smoke routes first, then unchanged specs, longest first. It keeps the fixed set and changed non-smoke specs even if they exceed the target. The log shows the prediction and what remains for CI. Use `pnpm run verify` to run the full suite locally.

  Pass `--dry-run` to print the chosen base, mode, environment variables, and spec list without running Playwright. When `PREVIEW_PORT` is not set, it gives the run a free port so that runs at the same time do not test each other's build.
- `mise exec -- pnpm run e2e:durations -- <report-dir> --run-id <ci-run-id>` regenerates `e2e/durations.json` from downloaded Playwright JSON shard reports. Download all JSON artifacts from one complete full-suite CI run into separate subdirectories of `<report-dir>` so their report files do not overwrite each other. The command sums durations by spec and ignores the accompanying manifests. Selected plans use these file weights.
- `mise exec -- pnpm run e2e:durations -- --tests <report-dir> --run-id <ci-run-id>` writes the per-test weights for full plans to `e2e/test-durations.json` from the same reports. Review and commit refreshed weights. CI uploads the reports without updating either map.
- `mise exec -- pnpm run docs` regenerates `llms.txt`, the opening section of `.agents/skills/tensquads-ui/SKILL.md`, the component table above and the icon-name list in `Icon.md`. Edit the shared start page in `apps/preview/scripts/start.md`. The index uses `apps/preview/scripts/llms-index.ts` and the inventory in `scripts/documentation-index.mjs`. The table uses OpenUI descriptions and React-specific overrides in `scripts/build-llms.mjs`. The icon names come from `packages/ui/src/icons/icons.ts`. Edit the sources instead of the generated output. `pnpm run docs:check` checks all four outputs for drift. It also checks each component page for a complete example, missing props and missing or truncated types in prop and field tables. Both commands reject unknown token names and family prefixes in `DESIGN.md` against the generated token and chart CSS.
- `mise exec -- pnpm run dev` starts the site locally.

See [PLAN.md](PLAN.md) for architecture and decisions.

## Credits

tensquads-ui builds on these projects:

- [UI SDK](https://github.com/vercel-labs/ui) (`@ui-sdk/core`, `@ui-sdk/react`): component behavior, accessibility, the agent bridge and the UI SDK skill.
- Agent-UI, the tensquads design system (`moeghashim/tensquads-design-system`): tokens, component specs, icons and the squadmates. `design/` is synced from it.
- [OpenUI](https://github.com/thesysdev/openui) (`@openuidev/react-lang`): the language agents use to stream components.
- [UI Stacks](https://github.com/nazmijavier/uistacks) (MIT): ideas for our motion recipes and for many of the components we add (PLAN.md D36, D38). We rebuild each idea to our own rules and copy no code. Components that take a UI Stacks idea say so in their docs.
- [Signalt's table](https://github.com/Codehagen/Table) (MIT): source adapted for `RecordTable` (PLAN.md D54). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
