# PhoneInput

A Saudi mobile phone input with a fixed `+966` prefix (`defaultCountry="SA"`) that stays left to right inside RTL text.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `string` | Controlled national mobile number (for example `"55 412 8890"`). |
| `defaultValue` | `string` | Initial national mobile number when uncontrolled. |
| `onValueChange` | `(value: string, details: PhoneInputChangeDetails) => void` | Called with the formatted value plus `e164`, `digits`, `valid`, `reason`, `source`, and `cancel()`. Cancellation prevents the internal value update and validity notification. |
| `onValidityChange` | `(valid: boolean) => void` | Called when an accepted edit changes validity. Empty input is valid; a nonempty value must contain nine national digits starting with `5`. |
| `defaultCountry` | `"SA"` | Fixed to `"SA"` (`+966`) in v0.6; no country picker. |
| `invalid` | `boolean` | Marks the control invalid with `aria-invalid` and invalid border styling. |
| `placeholder` | `string` | Placeholder text. Defaults to `"55 000 0000"`. |
| `disabled` | `boolean` | Disables editing and form submission. |
| `readOnly` | `boolean` | Keeps focusable and submitted while preventing edits. |

Built on `@ui-sdk/react/input` (`InputGroup` and `Input`). The input normalizes Arabic-Indic and extended Arabic-Indic digits to Latin digits. It removes a `966` prefix before a mobile number starting with `5`, or a leading `0` from a ten-digit number starting with `05`. Valid numbers use `XX XXX XXXX` formatting. Excess national digits remain visible and make the number invalid. The root sets `dir="ltr"` so the `+966` badge and digits always read left to right in Arabic screens.

The exported `formatSaudiPhone(raw)` helper applies this normalization and grouping. `isValidSaudiMobile(raw)` checks for nine national digits starting with `5`. `toSaudiE164(raw)` returns the valid number with `+966`, or `null` for empty or invalid input; callback `details.e164` uses the same rule. These helpers never truncate excess digits. Set `invalid` to display a validation error; reported validity does not set that prop automatically.

## Keyboard and focus

Standard native `<input type="tel">` keyboard editing and selection apply. Pressing the `+966` prefix focuses the input. Focus shows a 2 px `--ts-ring` outline with 2 px offset.

```tsx
import { Field, FieldLabel, PhoneInput } from "@tensquads/ui/react";

<Field name="mobile">
  <FieldLabel>Mobile number</FieldLabel>
  <PhoneInput defaultValue="55 412 8890" />
</Field>
```

## OpenUI

Use `PhoneInput(label, value?, placeholder?, defaultCountry?, disabled?, readOnly?, name?)`. The OpenUI definition accepts a required accessible `label`, optional `value`, `placeholder`, `defaultCountry` (`"SA"`), `disabled`, `readOnly`, and optional `name`. See [Form](../Form/Form.md) for submission values and streaming or locked states.

## Credits

Takes the structured phone input idea from UI Stacks (MIT), rebuilt on UI SDK `Input` and Agent-UI tokens.
