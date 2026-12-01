# InlineEdit

Turns plain text into a single-line text input in place with Save and Cancel controls, validation, and keyboard commit or cancel.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `string` | Controlled text value. |
| `defaultValue` | `string` | Initial text value when uncontrolled. Defaults to `""`. |
| `onValueChange` | `(value: string) => void` | Called when a valid edit is committed. |
| `onCancel` | `() => void` | Called when editing is canceled via Escape or the Cancel button. |
| `editing` | `boolean` | Controlled editing state. |
| `defaultEditing` | `boolean` | Initial editing state when uncontrolled. Defaults to `false`. |
| `onEditingChange` | `(editing: boolean) => void` | Called when editing starts or ends. |
| `label` | `string` | Optional visible label rendered above the control and used to name the trigger and input. |
| `placeholder` | `string` | Placeholder shown in the input and when the reading value is empty. |
| `validate` | `(draft: string) => string \| null \| undefined` | Returns an error message to block commit and mark the input invalid. |
| `error` | `string` | External error displayed below the control. Sets the input's invalid state but does not block commit; use `validate` to block commit. |
| `disabled` | `boolean` | Renders the value in a disabled button and prevents editing. |
| `locale` | `"en" \| "ar"` | Controls default Save, Cancel, and edit hint labels. Defaults to `"en"`. |
| `labels` | `InlineEditLabels` | Overrides `editHint`, `save`, `cancel`, and `empty` labels. |

## Keyboard and motion

Editing state and behavior use `definePrimitive` from `@ui-sdk/core` and `createParts` from `@ui-sdk/react/primitive`. The editor composes `Button` (`@ui-sdk/react/button`) and `Input` (`@ui-sdk/react/input`). The primitive exposes `start`, `setDraft`, `commit`, and `cancel` actions to UI SDK's agent bridge.

Press Enter or Space on the reading view to open the input in place. Press Enter to validate and commit, or Escape to discard changes and restore the current value without page jump. During IME composition, Enter and Escape do not commit or cancel the edit. Focus moves to the input when editing starts, including initial and host-controlled entry. After Save or Cancel, focus returns to the reading button when the editor closes. Buttons use the D36 press recipe (`--ts-duration-press`) and the focus ring uses `--ts-ring` (2px, 2px offset).

Each entry into editing starts a draft from the current value and clears local validation errors. Value updates during an active edit preserve the draft. With controlled `value` or `editing`, update the corresponding prop in response to its change callback.

```tsx
import { InlineEdit } from "@tensquads/ui/react";

<InlineEdit
  label="Packing note"
  defaultValue="Wrap stoneware mugs individually and include gift receipt."
  validate={(next) => (next.trim() ? null : "Note cannot be empty.")}
  onValueChange={(next) => console.log(next)}
/>
```

## OpenUI

InlineEdit is without an OpenUI definition because in-place editing mutates host-owned record fields with local validation and commit callbacks, not streamed agent content. Use Form and Field for editable agent-streamed inputs.

## Credits

Takes the in-place text editor pattern from UI Stacks (MIT), rebuilt on UI SDK core primitives, `Button`, `Input`, and Agent-UI tokens.
