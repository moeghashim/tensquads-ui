# InlineEdit

Turns plain text into a single-line text input in place with Save and Cancel controls, validation, and keyboard commit or cancel.

```tsx
import { InlineEdit } from "@tensquads/ui/react";

export function PackingNote() {
	return (
		<InlineEdit
			label="Packing note"
			defaultValue="Wrap stoneware mugs individually and include a gift receipt."
			validate={(next) => (next.trim() ? null : "Note cannot be empty.")}
			onValueChange={(next) => console.log(next)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Controlled text value. |
| `defaultValue` | `string` | No | `""` | Initial text value when uncontrolled. |
| `onValueChange` | `(value: string) => void` | No | — | Called when a valid edit is committed. |
| `onCancel` | `() => void` | No | — | Called when editing is canceled with Escape or the Cancel button. |
| `editing` | `boolean` | No | — | Controlled editing state. |
| `defaultEditing` | `boolean` | No | `false` | Initial editing state when uncontrolled. |
| `onEditingChange` | `(editing: boolean) => void` | No | — | Called when editing starts or ends. |
| `label` | `string` | No | — | Visible label above the control; names the trigger and input. |
| `placeholder` | `string` | No | — | Shown in the input and when the reading value is empty. |
| `validate` | `(draft: string) => string \| null \| undefined` | No | — | Returns an error message to block commit and mark the input invalid. |
| `error` | `string` | No | — | External error below the control. Sets the invalid state but does not block commit. |
| `disabled` | `boolean` | No | `false` | Renders the value in a disabled button. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default Save, Cancel and edit hint labels. |
| `labels` | `InlineEditLabels` | No | — | Overrides default labels. |

Native `div` props (except `defaultValue` and `onChange`) are also forwarded.

### InlineEditLabels

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `editHint` | `string` | No | Hint of the reading button. |
| `save` | `string` | No | Save button. |
| `cancel` | `string` | No | Cancel button. |
| `empty` | `string` | No | Text for an empty value. |

## Keyboard and motion

Editing state and behavior use `definePrimitive` from `@ui-sdk/core` and `createParts` from `@ui-sdk/react/primitive`. The editor composes `Button` (`@ui-sdk/react/button`) and `Input` (`@ui-sdk/react/input`). The primitive exposes `start`, `setDraft`, `commit`, and `cancel` actions to UI SDK's agent bridge.

Press Enter or Space on the reading view to open the input in place. Press Enter to validate and commit, or Escape to discard changes and restore the current value without page jump. During IME composition, Enter and Escape do not commit or cancel the edit. Focus moves to the input when editing starts, including initial and host-controlled entry. After Save or Cancel, focus returns to the reading button when the editor closes. Buttons use the D36 press recipe (`--ts-duration-press`) and the focus ring uses `--ts-ring` (2px, 2px offset).

Each entry into editing starts a draft from the current value and clears local validation errors. Value updates during an active edit preserve the draft. With controlled `value` or `editing`, update the corresponding prop in response to its change callback.

## OpenUI

InlineEdit is without an OpenUI definition because in-place editing mutates host-owned record fields with local validation and commit callbacks, not streamed agent content. Use Form and Field for editable agent-streamed inputs.

## Credits

Takes the in-place text editor pattern from UI Stacks (MIT), rebuilt on UI SDK core primitives, `Button`, `Input`, and Agent-UI tokens.
