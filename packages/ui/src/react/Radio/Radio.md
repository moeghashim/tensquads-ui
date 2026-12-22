# Radio

Import `RadioGroup`, `Radio`, and `RadioIndicator` from `@tensquads/ui/react`. They wrap the UI SDK radio parts from `@ui-sdk/react/radio` and preserve their slots, `render` props, value state, callbacks, and forwarded props.

Use `defaultValue` or controlled `value` with `onValueChange(value, details)` on `RadioGroup`. Give the group a visible label through `FieldLabel`, `aria-label`, or `aria-labelledby`. Tab enters the group on the checked radio or the first enabled radio. Arrow keys move and select options, skipping disabled items. Space checks the focused radio; Enter submits its form.

```tsx
import { Radio, RadioGroup, RadioIndicator } from "@tensquads/ui/react";

export function FulfillmentChoice() {
	return (
		<RadioGroup aria-label="Fulfillment channel" defaultValue="courier">
			<label className="ts-radio-option">
				<Radio value="courier">
					<RadioIndicator />
				</Radio>
				<span>Same-day Riyadh courier</span>
			</label>
			<label className="ts-radio-option">
				<Radio value="pickup">
					<RadioIndicator />
				</Radio>
				<span>Store pickup</span>
			</label>
		</RadioGroup>
	);
}
```

## Props

### RadioGroup

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string \| null` | No | — | Controlled chosen value. |
| `defaultValue` | `string \| null` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: string \| null, details: ChangeDetails<RadioGroupValueChangeReason>) => void` | No | — | Called when the choice changes. |
| `disabled` | `boolean` | No | `false` | Disables the group. |

### Radio

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Value of this choice. |
| `disabled` | `boolean` | No | `false` | Disables this choice. |

`RadioGroup` takes a type parameter for the value. All parts forward the other UI SDK part props and native HTML props.

## Motion

The inner dot pops from scale `0.5` to `1` with `--ts-duration-basic` and `--ts-ease-pop`. Pressing the radio scales to `0.97` with `--ts-duration-press`. Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `Radio(label, options, value?, disabled?, name?)`. Supply 2–6 distinct, non-empty option strings. If supplied, `value` must match an option. Omit it to select the first option. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
