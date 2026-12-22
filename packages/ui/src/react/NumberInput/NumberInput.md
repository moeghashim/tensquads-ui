# NumberInput

Import `NumberInput` and its parts (`NumberInputGroup`, `NumberInputControl`, `NumberInputDecrement`, `NumberInputIncrement`, `NumberInputScrubArea`, `NumberInputScrubAreaCursor`, `createNumberInputController`) from `@tensquads/ui/react`. They wrap `@ui-sdk/react/number-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

The group matches `Input` height and soft fill, uses tabular numerals, and places decrement and increment steppers at the inline end. ArrowUp and ArrowDown step the value, Shift and PageUp/PageDown apply `largeStep`, Home and End jump to `min` and `max`, and Enter or blur commits and formats the value.

```tsx
import {
	Field,
	FieldLabel,
	NumberInput,
	NumberInputControl,
	NumberInputDecrement,
	NumberInputGroup,
	NumberInputIncrement,
} from "@tensquads/ui/react";

export function RefundCap() {
	return (
		<Field name="refundCap">
			<FieldLabel>Daily auto-refund cap (SAR)</FieldLabel>
			<NumberInput defaultValue={500} min={50} max={5000} step={50}>
				<NumberInputGroup>
					<NumberInputControl />
					<NumberInputDecrement aria-label="Decrease" />
					<NumberInputIncrement aria-label="Increase" />
				</NumberInputGroup>
			</NumberInput>
		</Field>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number \| null` | No | — | Controlled value. |
| `defaultValue` | `number \| null` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: number \| null, details: ChangeDetails<NumberInputValueChangeReason>) => void` | No | — | Called when the value changes. |
| `min` | `number` | No | — | Lower bound. |
| `max` | `number` | No | — | Upper bound. |
| `step` | `number` | No | `1` | Arrow-key and stepper increment. |
| `largeStep` | `number` | No | — | Shift and PageUp/PageDown increment (ten steps by default). |
| `disabled` | `boolean` | No | `false` | Disables the field. |

The other UI SDK root props and native HTML props are also forwarded. `NumberInputDecrement` and `NumberInputIncrement` take `disabled` and draw minus and plus icons without `children`. The other parts forward their UI SDK part props.

## Motion

Stepper buttons press to scale `0.97` with `--ts-duration-press` and `--ts-ease-pop`. Reduced motion replaces scale with a colour/opacity press transition.

## OpenUI

The OpenUI definition accepts `NumberInput(label, value?, min?, max?, step?, disabled?, readOnly?, name?)`. If `min` and `max` are both set, `min` must not exceed `max`, and any supplied `value` must lie within bounds. Formatted digits read `OpenUILocaleContext` (defaulting to `"en"`). Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
