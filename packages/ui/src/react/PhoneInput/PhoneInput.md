# PhoneInput

A Saudi mobile phone input with a fixed `+966` prefix (`defaultCountry="SA"`) that stays left to right inside RTL text.

```tsx
import { Field, FieldLabel, PhoneInput } from "@tensquads/ui/react";

export function MobileField() {
	return (
		<Field name="mobile">
			<FieldLabel>Mobile number</FieldLabel>
			<PhoneInput defaultValue="55 412 8890" />
		</Field>
	);
}
```

Built on `@ui-sdk/react/input` (`InputGroup` and `Input`). The input normalizes Arabic-Indic and extended Arabic-Indic digits to Latin digits. It removes a `966` prefix before a mobile number starting with `5`, or a leading `0` from a ten-digit number starting with `05`. Valid numbers use `XX XXX XXXX` formatting. Excess national digits remain visible and make the number invalid. The root sets `dir="ltr"` so the `+966` badge and digits always read left to right in Arabic screens.

The exported `formatSaudiPhone(raw)` helper applies this normalization and grouping. `isValidSaudiMobile(raw)` checks for nine national digits starting with `5`. `toSaudiE164(raw)` returns the valid number with `+966`, or `null` for empty or invalid input; callback `details.e164` uses the same rule. These helpers never truncate excess digits. Set `invalid` to display a validation error; reported validity does not set that prop automatically.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Controlled national mobile number, such as `"55 412 8890"`. |
| `defaultValue` | `string` | No | `""` | Initial number when uncontrolled. |
| `onValueChange` | `(value: string, details: PhoneInputChangeDetails) => void` | No | — | Called with the formatted value. `details.cancel()` stops the update and validity notice. |
| `onValidityChange` | `(valid: boolean) => void` | No | — | Called when validity changes. Empty is valid; other values need nine digits starting with `5`. |
| `defaultCountry` | `"SA"` | No | `"SA"` | Only `"SA"` (`+966`); there is no country picker. |
| `invalid` | `boolean` | No | `false` | Marks the control invalid with `aria-invalid` and invalid styling. |
| `placeholder` | `string` | No | `"55 000 0000"` | Placeholder text. |
| `disabled` | `boolean` | No | `false` | Disables editing and form submission. |
| `readOnly` | `boolean` | No | `false` | Stays focusable and submitted; edits are blocked. |

The other UI SDK Input props and native `input` props are also forwarded, except `type`.

### PhoneInputChangeDetails

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `e164` | `string \| null` | Yes | `+966` number, or `null` when empty or invalid. |
| `digits` | `string` | Yes | National digits. |
| `valid` | `boolean` | Yes | Whether the value is valid. |
| `reason` | `string` | Yes | Change reason. |
| `source` | `string` | Yes | Change source. |
| `cancel` | `() => void` | Yes | Stops the update. |

## Keyboard and focus

Standard native `<input type="tel">` keyboard editing and selection apply. Pressing the `+966` prefix focuses the input. Focus shows a 2 px `--ts-ring` outline with 2 px offset.

## OpenUI

Use `PhoneInput(label, value?, placeholder?, defaultCountry?, disabled?, readOnly?, name?)`. The OpenUI definition accepts a required accessible `label`, optional `value`, `placeholder`, `defaultCountry` (`"SA"`), `disabled`, `readOnly`, and optional `name`. See [Form](../Form/Form.md) for submission values and streaming or locked states.

The OpenUI definition draws the label above the input, inside and outside a form.

## Credits

Takes the structured phone input idea from UI Stacks (MIT), rebuilt on UI SDK `Input` and Agent-UI tokens.
