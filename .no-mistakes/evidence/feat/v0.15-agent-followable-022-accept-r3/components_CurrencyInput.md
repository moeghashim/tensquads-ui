# CurrencyInput

A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `number \| null` | Controlled numeric amount in major currency units (for example `1250.5` is `1,250.50 SAR`), or `null` when empty. |
| `defaultValue` | `number \| null` | Initial numeric amount when uncontrolled. |
| `onValueChange` | `(value: number \| null, details) => void` | Called when the parsed amount changes. |
| `onValueCommit` | `(value: number \| null, details) => void` | Called when typing commits on Enter or blur, or after stepping. |
| `currency` | `string` | ISO 4217 currency code. Defaults to `"SAR"`. |
| `locale` | `"en" \| "ar"` | Formats with `en-US` or `ar-EG-u-nu-arab` digits and currency unit. Defaults to `"en"`. |
| `min` | `number` | Lower bound applied on commit. |
| `max` | `number` | Upper bound applied on commit. |
| `step` | `number` | Step increment for arrow keys. Defaults to the currency's smallest unit (`0.01` for SAR). |
| `format` | `Intl.NumberFormatOptions` | Defaults to decimal formatting with the currency's fraction digits. An explicit minimum or maximum adjusts the unspecified bound to keep the range valid. |
| `invalid` | `boolean` | Marks the control invalid with `aria-invalid` and invalid border styling. |
| `disabled` | `boolean` | Disables editing and form submission. |
| `readOnly` | `boolean` | Keeps focusable and submitted while preventing edits. |
| `name` | `string` | Submits the plain unformatted number in form data. |

Built on `@ui-sdk/react/number-input`. Pair it with `Field` and `FieldLabel`, or provide an `aria-label`. The currency unit (`SAR` in English, `ر.س.` in Arabic) sits at the inline start, and the input parses typed text back to a JavaScript number.

## Keyboard and focus

Use ArrowUp and ArrowDown to step by `step`, Shift with arrows or Page Up and Page Down to step by `largeStep`, and Home or End to jump to `min` or `max`. Enter or blur commits and formats the amount. Focus shows a 2 px `--ts-ring` outline with 2 px offset.

```tsx
import { CurrencyInput, Field, FieldLabel } from "@tensquads/ui/react";

<Field name="creditLimit">
  <FieldLabel>Credit limit</FieldLabel>
  <CurrencyInput defaultValue={1250.5} currency="SAR" locale="en" />
</Field>
```

## OpenUI

Use `CurrencyInput(label, currency?, value?, placeholder?, min?, max?, disabled?, readOnly?, name?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts a required accessible `label`, optional `currency` (defaults to `"SAR"`), `value`, `placeholder`, `min`, `max`, `disabled`, `readOnly`, and optional `name`. See [Form](/components/Form.md) for submission values and streaming or locked states.

## Credits

Takes the locale-aware currency input idea from UI Stacks (MIT), rebuilt on UI SDK `NumberInput` and Agent-UI tokens.
