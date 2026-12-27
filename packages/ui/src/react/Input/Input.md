# Input

Import `Input` and `InputProps` from `@tensquads/ui/react`. Input wraps UI SDK's `Input` from `@ui-sdk/react/input`, preserving its native input, `data-slot`, `render`, value handling, and forwarded props. Use it in a `Field` or provide an `aria-label`.

```tsx
import { Input, InputClear, InputGroup } from "@tensquads/ui/react";

export function WebsiteField() {
	return (
		<InputGroup>
			<Input aria-label="Website" defaultValue="example.com" />
			<InputClear aria-label="Clear website">Clear</InputClear>
		</InputGroup>
	);
}
```

`variant` is `soft` (default) or `outline`. The value API accepts `defaultValue`, or `value` with `onValueChange(value, details)`. Native input props include `disabled`, `readOnly`, and `placeholder`.

Use `Input(label, placeholder?, value?, variant?, disabled?, readOnly?, name?)`. The OpenUI definition accepts a required accessible `label`, `placeholder`, `value`, `variant`, `disabled`, and `readOnly`, plus an optional `name` as its last positional prop. Inside [Form](../Form/Form.md), its name defaults to the accessible label and its current value is included in action events. Streaming and locked renderers disable edits. This definition does not accept event handlers or arbitrary React nodes.

The OpenUI definition draws the label above the input, inside and outside a form.

`InputGroup` and `InputClear`, with `InputGroupProps` and `InputClearProps`, wrap the remaining public input parts. Put `Input` and a named `InputClear` inside `InputGroup`. The clear button appears when text can be cleared. Pressing it clears the value, reports `clear-press`, and focuses the input. All parts preserve SDK slots, `render`, class callbacks, and native props.

OpenUI values update as the stream grows. The input remains editable after generation. Use React for group compositions; this OpenUI definition exposes only a single input.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `variant` | `"soft" \| "outline"` | No | `"soft"` | Visual style of the input. |
| `value` | `string` | No | — | Controlled value. |
| `defaultValue` | `string` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: string, details: ChangeDetails<InputValueChangeReason>) => void` | No | — | Called when the value changes. |
| `controller` | `InputController` | No | — | Reads and sets the value or focuses the input from code. |

`Input` also forwards native `input` props such as `disabled`, `readOnly` and `placeholder`, and the UI SDK `render` prop. `InputGroup` and `InputClear` forward their UI SDK part props and native HTML props.
