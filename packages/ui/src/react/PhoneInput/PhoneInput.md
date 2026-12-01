# PhoneInput

A Saudi mobile phone input with a fixed `+966` prefix (`defaultCountry="SA"`) that stays left to right inside RTL text.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `string` | Controlled national mobile number (for example `"55 412 8890"`). |
| `defaultValue` | `string` | Initial national mobile number when uncontrolled. |
| `onValueChange` | `(value: string, details: PhoneInputChangeDetails) => void` | Called with the formatted value plus `e164`, `digits`, and `valid`. |
| `onValidityChange` | `(valid: boolean) => void` | Called when Saudi mobile length validity changes. |
| `defaultCountry` | `"SA"` | Fixed to `"SA"` (`+966`) in v0.6; no country picker. |
| `invalid` | `boolean` | Marks the control invalid with `aria-invalid` and invalid border styling. |
| `placeholder` | `string` | Placeholder text. Defaults to `"55 000 0000"`. |
| `disabled` | `boolean` | Disables editing and form submission. |
| `readOnly` | `boolean` | Keeps focusable and submitted while preventing edits. |

Built on `@ui-sdk/react/input` (`InputGroup` and `Input`). The input normalizes Arabic-Indic digits to Latin digits, strips a pasted `+966` or leading `0`, formats into `XX XXX XXXX`, and validates 9-digit Saudi mobile numbers starting with `5`. The root sets `dir="ltr"` so the `+966` badge and digits always read left to right in Arabic screens.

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

The OpenUI definition accepts a required accessible `label`, optional `value`, `placeholder`, `defaultCountry` (`"SA"`), `disabled`, `readOnly`, and optional `name`. Inside [Form](../Form/Form.md), it submits its current value by name. Streaming and locked renderers disable edits.

## Credits

Takes the structured phone input idea from UI Stacks (MIT), rebuilt on UI SDK `Input` and Agent-UI tokens.
