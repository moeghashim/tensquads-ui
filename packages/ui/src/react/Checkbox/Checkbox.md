# Checkbox

Import `Checkbox`, `CheckboxGroup`, and `CheckboxIndicator` from `@tensquads/ui/react`. They wrap the UI SDK checkbox parts from `@ui-sdk/react/checkbox` and preserve their slots, `render` props, checked state, indeterminate state, callbacks, and forwarded props.

Use `defaultChecked` or controlled `checked` with `onCheckedChange(checked, details)`. Pass `"indeterminate"` for a partially selected state, or use `CheckboxGroup` with a `parent` checkbox. Give every checkbox a visible label or `aria-label`. Space toggles the checkbox; Enter submits its surrounding form.

```tsx
import { Checkbox, CheckboxIndicator } from "@tensquads/ui/react";

export function AutoAssign() {
	return (
		<label className="ts-checkbox-field">
			<Checkbox defaultChecked onCheckedChange={(checked) => console.log(checked)}>
				<CheckboxIndicator />
			</Checkbox>
			<span>Auto-assign to Pisa</span>
		</label>
	);
}
```

## Props

### Checkbox

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `checked` | `boolean \| "indeterminate"` | No | — | State (controlled). |
| `defaultChecked` | `boolean \| "indeterminate"` | No | `false` | State at first render. |
| `onCheckedChange` | `(checked: boolean \| "indeterminate", details: ChangeDetails<CheckboxCheckedChangeReason>) => void` | No | — | Called when the state changes. |
| `disabled` | `boolean` | No | `false` | Disables the box. |
| `value` | `string` | No | — | Value in a group and in form data. |
| `parent` | `boolean` | No | `false` | Makes this box select all of a group. |

The box also takes UI SDK `readOnly`, `required`, `name` and `form`.

### CheckboxGroup

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string[]` | No | — | Checked values (controlled). |
| `defaultValue` | `string[]` | No | — | Checked values at first render. |
| `onValueChange` | `(value: string[], details: ChangeDetails<CheckboxGroupValueChangeReason>) => void` | No | — | Called when the checked values change. |
| `allValues` | `string[]` | No | — | All values, for a `parent` box. |
| `disabled` | `boolean` | No | `false` | Disables every box. |

`CheckboxIndicator` needs no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

The box presses to scale `0.97` with `--ts-duration-press` and `--ts-ease-pop`. The checkmark draws its stroke once with `--ts-duration-basic` and `--ts-ease-enter`. Reduced motion replaces scale and stroke drawing with a fade.

## OpenUI

The OpenUI definition accepts `Checkbox(label, checked?, disabled?, name?)`. `checked` defaults to `false`; OpenUI does not accept the React indeterminate state. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
