# tensquads-ui

`@tensquads/ui` is the shared React UI library for tensquads and بنّاء. It provides Agent-UI styled React components, Squadmate artwork, shared schemas, and an OpenUI Lang bridge for generated interfaces. Components support English and Arabic, including right-to-left layout.

Site: [tensquads-ui-preview.mohanadgh.workers.dev](https://tensquads-ui-preview.mohanadgh.workers.dev)

## For coding agents

1. Read [DESIGN.md](DESIGN.md) for the visual rules and page layouts.
2. Browse [templates](https://tensquads-ui-preview.mohanadgh.workers.dev/templates) for a page layout.
3. Read [llms.txt](llms.txt) to find the component documentation.
4. Read the [tensquads-ui skill](.agents/skills/tensquads-ui/SKILL.md) for setup and composition.

## Components

The library ships these components today. Each row links to its reference and its live page. Import from `@tensquads/ui/react`.

<!-- components:start -->

| Component | What it is | Live |
|---|---|---|
| [AlertDialog](packages/ui/src/react/AlertDialog/AlertDialog.md) | A modal confirmation dialog that waits for an explicit answer before continuing. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/AlertDialog) |
| [ApprovalCard](packages/ui/src/react/ApprovalCard/ApprovalCard.md) | An approval request with approve and decline actions. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/ApprovalCard) |
| [Autocomplete](packages/ui/src/react/Autocomplete/Autocomplete.md) | A free-text input with inline typeahead suggestions. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Autocomplete) |
| [Badge](packages/ui/src/react/Badge/Badge.md) | A non-interactive label that names a state. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Badge) |
| [BarChart](packages/ui/src/react/BarChart/BarChart.md) | A vertical chart of values over time, with optional stacked series. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/BarChart) |
| [Bars](packages/ui/src/react/Bars/Bars.md) | Ranked horizontal bars or compact progress rows. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Bars) |
| [Button](packages/ui/src/react/Button/Button.md) | An accessible button that runs an action. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Button) |
| [Canvas](packages/ui/src/react/Canvas/Canvas.md) | `Canvas` renders a workflow graph in a pannable and zoomable surface. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Canvas) |
| [Card](packages/ui/src/react/Card/Card.md) | A dashboard panel with a title, one body, optional count and footer. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Card) |
| [Chat](packages/ui/src/react/Chat/Chat.md) | Chat parts build a chat surface: a scrolling log, user messages, agent replies, working and error lines, and a composer. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Chat) |
| [ChatLauncher](packages/ui/src/react/ChatLauncher/ChatLauncher.md) | A floating button that opens the assistant chat. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/ChatLauncher) |
| [ChatReply](packages/ui/src/react/ChatReply/ChatReply.md) | ChatReply renders Markdown text and fenced `openui` blocks in reading order. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/ChatReply) |
| [Checkbox](packages/ui/src/react/Checkbox/Checkbox.md) | An accessible checkbox for toggling a choice. Inside a Form it submits its named boolean value. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Checkbox) |
| [Chip](packages/ui/src/react/Chip/Chip.md) | A pill that opens an attached object such as an output schema or tool. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Chip) |
| [Combobox](packages/ui/src/react/Combobox/Combobox.md) | A filterable combobox for searching and selecting an option from a list. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Combobox) |
| [CommandPalette](packages/ui/src/react/CommandPalette/CommandPalette.md) | Provide flat groups, labels and an `onSelect` callback for each item. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/CommandPalette) |
| [DataTable](packages/ui/src/react/DataTable/DataTable.md) | A selectable table of records with labelled columns. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/DataTable) |
| [DateRangePicker](packages/ui/src/react/DateRangePicker/DateRangePicker.md) | A labeled picker for a start and end date. Give dates as Gregorian YYYY-MM-DD strings. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/DateRangePicker) |
| [Dialog](packages/ui/src/react/Dialog/Dialog.md) | A focused modal window that explains a task and offers a clear action. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Dialog) |
| [Distribution](packages/ui/src/react/Distribution/Distribution.md) | A whole split into ranked grey parts. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Distribution) |
| [Drawer](packages/ui/src/react/Drawer/Drawer.md) | A sliding side panel on desktop that becomes a bottom sheet on phones. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Drawer) |
| [EmptyState](packages/ui/src/react/EmptyState/EmptyState.md) | A quiet empty view that explains what will fill the space. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/EmptyState) |
| [Field](packages/ui/src/react/Field/Field.md) | A labeled text input with optional description and validation message. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Field) |
| [FileInput](packages/ui/src/react/FileInput/FileInput.md) | A file dropzone with a keyboard trigger and removable file list. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/FileInput) |
| [Form](packages/ui/src/react/Form/Form.md) | A named form of text fields, switches, segmented controls, and optional action buttons. Submit sends their current values as a chat action. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Form) |
| [HoverCard](packages/ui/src/react/HoverCard/HoverCard.md) | A read-only preview shown when hovering or focusing a link. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/HoverCard) |
| [Input](packages/ui/src/react/Input/Input.md) | A named single-line text input. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Input) |
| [Inspector](packages/ui/src/react/Inspector/Inspector.md) | `Inspector` is a panel for editing the selected workflow node. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Inspector) |
| [Menu](packages/ui/src/react/Menu/Menu.md) | A button menu with up to six serializable actions. Each action has a label and value, with optional danger and disabled states. A destructive action is placed last after a separator. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Menu) |
| [MiniMap](packages/ui/src/react/MiniMap/MiniMap.md) | `MiniMap` shows the shape of a workflow that is larger than the visible Canvas. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/MiniMap) |
| [Node](packages/ui/src/react/Node/Node.md) | `Node` displays one workflow step. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Node) |
| [NumberInput](packages/ui/src/react/NumberInput/NumberInput.md) | A numeric input with tabular digits and decrement and increment stepper buttons. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/NumberInput) |
| [OtpInput](packages/ui/src/react/OtpInput/OtpInput.md) | A one-time verification code input with discrete slots that stay left to right in both locales. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/OtpInput) |
| [OwnerMessageView](packages/ui/src/react/OwnerMessage/OwnerMessage.md) | Pass owner messages as `messages`. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/OwnerMessageView) |
| [PageHeader](packages/ui/src/react/PageHeader/PageHeader.md) | A page heading with a title, one subtitle, optional metadata and actions. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/PageHeader) |
| [Palette](packages/ui/src/react/Palette/Palette.md) | `Palette` lists workflow node kinds in named sections. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Palette) |
| [PasswordInput](packages/ui/src/react/PasswordInput/PasswordInput.md) | A masked password or secret input with an inline reveal toggle. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/PasswordInput) |
| [Popover](packages/ui/src/react/Popover/Popover.md) | An anchored floating panel for inline controls and quick edits. | [open](https://tensquads-ui-preview.mohanadgh.workers.dev/components/Popover) |
