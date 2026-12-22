# Palette

`Palette` lists workflow node kinds in named sections. Press a row to ask the host to insert that kind. It does not position itself. The host floats it at the inline start of the canvas, aligned at the top with the Inspector.

Follow the [builder layout rules](../../../../../DESIGN.md#46-builder) for panel gutters and offsets.

```tsx
import { DEFAULT_PALETTE_SECTIONS, Palette } from "@tensquads/ui/react";

export function NodePalette() {
	return (
		<Palette
			label="Add a step"
			sections={DEFAULT_PALETTE_SECTIONS.en}
			onInsert={(kind, details) => console.log(kind, details.source)}
		/>
	);
}
```

Import `Palette`, `PaletteProps`, `PaletteSection`, `PaletteItem`, `PaletteInsertDetails`, and `DEFAULT_PALETTE_SECTIONS` from `@tensquads/ui/react`. Supply localized `label`, `sections`, and `onInsert`. The default sections contain Core, Tools, Logic, and Data in order for English and Arabic. Start is omitted.

`onInsert(kind, details)` reports the node kind and UI SDK `source`. A pointer press reports its pointer source; Enter or Space reports `keyboard`. Pass the `CanvasHandle` ref as `canvas` to enable drag and drop. Mouse and pen drags that end over the canvas call `onInsert` once with `position` in logical graph coordinates; the host decides how to center the node. Drops outside the canvas and drops on Canvas overlays do nothing. Escape and pointer cancellation also do nothing. Without `canvas`, rows only insert by press or keyboard. Touch never starts a drag, so touch remains available for scrolling and pressing.

A row press inserts the same kind without a pointer drag, so keyboard and assistive technology need no drag. The host chooses the place of a pressed row.

The Palette agent bridge registers `workflow-palette` with `insert(kind)` and exposes its available node kinds as snapshot items (queryable with `agent.query({ within })`). `insert` accepts an exact node kind ID and calls `onInsert(kind, { source: "agent" })`. Unknown kinds are refused with an error listing the available kinds.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Accessible name of the palette. |
| `sections` | `readonly PaletteSection[]` | Yes | — | Named groups of node kinds. `DEFAULT_PALETTE_SECTIONS.en` and `.ar` are ready. |
| `onInsert` | `(kind: "agent" \| "classify" \| "if-else" \| "while" \| "user-approval" \| "start" \| "end" \| "note" \| "file-search" \| "guardrails" \| "mcp" \| "transform" \| "set-state", details: PaletteInsertDetails) => void` | Yes | — | Called to insert a kind. |
| `canvas` | `RefObject<CanvasHandle \| null>` | No | — | Enables mouse and pen drag and drop onto that Canvas. |
| `disabled` | `boolean` | No | `false` | Disables inserting. |

`WorkflowNodeKind` is listed on the [Node](../Node/Node.md) page. `CanvasHandle` is described on the [Canvas](../Canvas/Canvas.md) page. The other UI SDK Toolbar root props are also forwarded, except `children`, `aria-label` and `orientation`.

### PaletteSection

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique section id. |
| `label` | `string` | Yes | Section heading. |
| `items` | `readonly PaletteItem[]` | Yes | Node kinds in the section. |

### PaletteItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `kind` | `"agent" \| "classify" \| "if-else" \| "while" \| "user-approval" \| "start" \| "end" \| "note" \| "file-search" \| "guardrails" \| "mcp" \| "transform" \| "set-state"` | Yes | Node kind. |
| `label` | `string` | Yes | Row text. |

### PaletteInsertDetails

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `source` | `"mouse" \| "touch" \| "pen" \| "keyboard" \| "virtual" \| "programmatic" \| "agent"` | Yes | How the insert happened (UI SDK type). |
| `position` | `{ x: number; y: number }` | No | Logical graph coordinates of a drop. |

## Keyboard

The vertical Toolbar has one Tab stop. Up and Down move between rows; Home and End move to the first and last row. Enter and Space insert the focused kind. Focus does not wrap past the ends.

Palette is used without an OpenUI definition because it is interactive application chrome, not streamed content.
