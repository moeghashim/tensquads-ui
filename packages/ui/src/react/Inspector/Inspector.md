# Inspector

`Inspector` is a panel for editing the selected workflow node. It does not position itself. The host floats it at the inline end of the canvas, aligned at the top with the Palette.

Follow the [builder layout rules](../../../../../DESIGN.md#46-builder) for panel gutters and offsets.

Import `Inspector`, `InspectorProps`, `InspectorField`, and `InspectorAction` from `@tensquads/ui/react`. Set `title`, `description`, and `fields`. Fields support text, select, switch, longtext, chips, and connections. Each field has a stable `id` and a host-provided `label`. Select, text, longtext, switch, and connections are controlled by the host. Select callbacks receive the next string; connections callbacks receive the selected target ids. Text and longtext accept an optional placeholder. Longtext fields can include labeled icon actions with `id`, `icon`, and `onPress`. Chips may provide `onAdd` and `onRemove`. With `onRemove`, each chip has its own remove button; the chip itself is not a button. Item ids must be unique.

```tsx
import { Inspector } from "@tensquads/ui/react";
import { useState } from "react";

export function StepSettings() {
	const [name, setName] = useState("Classify request");
	const [retry, setRetry] = useState(true);
	return (
		<Inspector
			title={name}
			description="Agent step"
			fields={[
				{ type: "text", id: "name", label: "Name", value: name, onValueChange: setName },
				{ type: "switch", id: "retry", label: "Retry on failure", checked: retry, onCheckedChange: setRetry },
			]}
			onDuplicate={() => console.log("duplicate")}
			onDelete={() => console.log("delete")}
		/>
	);
}
```

Connections use a multiple Select as the keyboard path for connecting nodes. A node with branches has one connections field for each branch. The host offers only targets that can be connected: no self-connection, Start nodes, or connections from End nodes. The host maps changes to its edges. `onValueChange` receives every connected id in the order of `targets`; connected ids that are not in `targets` stay at the end.

Use `onDuplicate` and `onDelete` to show the corresponding head actions. The Delete button carries `data-agent-confirm` naming `title` in the selected locale so the UI SDK agent bridge requires a person's confirmation before deleting a step. `locale` selects the built-in labels in English or Arabic; it does not translate field labels. The default footer shows More when `onMore` is supplied and Evaluate when `onEvaluate` is supplied. It is hidden when neither callback is supplied. `footer` replaces that footer. Set `footer={null}` to hide it.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Panel heading; the selected step name. |
| `description` | `string` | Yes | — | Line under the heading. |
| `fields` | `readonly InspectorField[]` | Yes | — | Fields to edit. |
| `onDuplicate` | `() => void` | No | — | Shows the Duplicate head action. |
| `onDelete` | `() => void` | No | — | Shows the Delete head action, with `data-agent-confirm`. |
| `onMore` | `() => void` | No | — | Shows More in the default footer. |
| `onEvaluate` | `() => void` | No | — | Shows Evaluate in the default footer. |
| `footer` | `ReactNode` | No | — | Replaces the default footer; `null` hides it. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of built-in labels. It does not translate field labels. |

Native `section` props (except `title` and `children`) are also forwarded.

### InspectorField

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `type` | `"text" \| "switch" \| "select" \| "chips" \| "connections" \| "longtext"` | Yes | Field kind. The other fields depend on it. |
| `id` | `string` | Yes | Stable unique id. |
| `label` | `string` | Yes | Host-provided label. |
| `value` | `string \| readonly string[]` | No | Required for `text`, `select` and `longtext` (string) and `connections` (connected ids). |
| `onValueChange` | `((value: string) => void) \| ((value: string[]) => void)` | No | Required with `value`. `connections` passes `string[]`. |
| `placeholder` | `string` | No | `text` and `longtext` only. |
| `checked` | `boolean` | No | Required for `switch`. |
| `onCheckedChange` | `(checked: boolean) => void` | No | Required for `switch`. |
| `options` | `readonly { value: string; label: string }[]` | No | Required for `select`. |
| `items` | `readonly { id: string; label: string; icon?: "agent" \| "approval" \| "arrowdown" \| "arrowup" \| "attach" \| "back" \| "chart" \| "check" \| "chevron" \| "classify" \| "clock" \| "close" \| "code" \| "copy" \| "cursor" \| "end" \| "enter" \| "external" \| "file" \| "hand" \| "ifelse" \| "layout" \| "mcp" \| "moon" \| "more" \| "note" \| "pencil" \| "play" \| "plus" \| "redo" \| "schema" \| "search" \| "send" \| "shield" \| "state" \| "sun" \| "tokens" \| "transform" \| "trash" \| "tree" \| "undo" \| "updown" \| "wand" \| "while" }[]` | No | Required for `chips`. |
| `onAdd` | `() => void` | No | `chips` only. Shows the add button. |
| `onRemove` | `(id: string) => void` | No | `chips` only. Shows a remove button on each chip. |
| `targets` | `readonly { id: string; title: string }[]` | No | Required for `connections`; the steps that can be connected. |
| `actions` | `readonly InspectorAction[]` | No | `longtext` only. Icon actions beside the label. |

### InspectorAction

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Accessible name and tooltip. |
| `icon` | `"agent" \| "approval" \| "arrowdown" \| "arrowup" \| "attach" \| "back" \| "chart" \| "check" \| "chevron" \| "classify" \| "clock" \| "close" \| "code" \| "copy" \| "cursor" \| "end" \| "enter" \| "external" \| "file" \| "hand" \| "ifelse" \| "layout" \| "mcp" \| "moon" \| "more" \| "note" \| "pencil" \| "play" \| "plus" \| "redo" \| "schema" \| "search" \| "send" \| "shield" \| "state" \| "sun" \| "tokens" \| "transform" \| "trash" \| "tree" \| "undo" \| "updown" \| "wand" \| "while"` | Yes | Icon name from `@tensquads/ui/icons`. |
| `onPress` | `() => void` | Yes | Press handler. |

## Keyboard

Text and longtext use standard text editing, including IME composition. Tab moves between fields and actions. Select uses arrow keys and Enter to choose; connections keep the list open for multiple choices and Escape closes it. Switch toggles with Space. A remove button removes its chip; focus then goes to the next chip, the last chip, or the add button. Icon actions and footer buttons activate with Enter or Space. Focused icon actions show their tooltip.

Inspector is used without an OpenUI definition because it is interactive application chrome that edits host-owned workflow state (D30).

## Pattern: connections and footer actions

Wrap `Inspector` and pass a custom `footer` to show incoming and outgoing edges, a multi-select connect control per output port, and Duplicate/Delete actions. See the [workflow builder footer pattern](../../../../../templates/workflow-builder/README.md#palette-order-placement-rules-and-shortcuts) and its [complete implementation](../../../../../templates/workflow-builder/StepInspector.tsx). Use the template's [accessible naming rules](../../../../../templates/workflow-builder/README.md#accessibility) to keep connection options distinct after title edits.
