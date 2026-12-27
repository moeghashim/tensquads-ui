# CurrencyInput

A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic.

Built on `@ui-sdk/react/number-input`. Pair it with `Field` and `FieldLabel`, or provide an `aria-label`. The currency unit (`SAR` in English, `ر.س.` in Arabic) sits at the inline start, and the input parses typed text back to a JavaScript number.

```tsx
import { CurrencyInput, Field, FieldLabel } from "@tensquads/ui/react";

export function CreditLimit() {
	return (
		<Field name="creditLimit">
			<FieldLabel>Credit limit</FieldLabel>
			<CurrencyInput defaultValue={1250.5} currency="SAR" locale="en" />
		</Field>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number \| null` | No | — | Amount in major units (controlled). `null` is empty. |
| `defaultValue` | `number \| null` | No | — | Amount at first render. |
| `onValueChange` | `(value: number \| null, details: ChangeDetails<NumberInputValueChangeReason>) => void` | No | — | Called when the parsed amount changes. |
| `onValueCommit` | `(value: number \| null, details: CommitDetails<NumberInputValueChangeReason>) => void` | No | — | Called on Enter, blur or after stepping. |
| `currency` | `string` | No | `"SAR"` | ISO 4217 code. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Digits and currency unit. |
| `min` | `number` | No | — | Lower bound on commit. |
| `max` | `number` | No | — | Upper bound on commit. |
| `step` | `number` | No | — | Arrow key step. Defaults to the smallest unit (`0.01` for SAR). |
| `format` | `Intl.NumberFormatOptions` | No | — | Number format. Defaults to the currency's fraction digits. |
| `placeholder` | `string` | No | — | Placeholder text. |
| `invalid` | `boolean` | No | `false` | Marks the control invalid with `aria-invalid` and invalid border styling. |
| `disabled` | `boolean` | No | `false` | Disables editing and submission. |
| `readOnly` | `boolean` | No | `false` | Keeps the value focusable and submitted. |
| `name` | `string` | No | — | Submits the plain number in form data. |
| `id` | `string` | No | — | ID of the input. |
| `aria-label` | `string` | No | — | Name of the input. |
| `aria-labelledby` | `string` | No | — | ID of the labelling element. |
| `aria-describedby` | `string` | No | — | ID of the description. |
| `inputProps` | `Omit<ComponentProps<typeof UiNumberInputControl>, "className">` | No | — | Extra props of the input element. |

The root also forwards other UI SDK NumberInput props, except `children`.

## Keyboard and focus

Use ArrowUp and ArrowDown to step by `step`, Shift with arrows or Page Up and Page Down to step by `largeStep`, and Home or End to jump to `min` or `max`. Enter or blur commits and formats the amount. Focus shows a 2 px `--ts-ring` outline with 2 px offset.

## OpenUI

Use `CurrencyInput(label, currency?, value?, placeholder?, min?, max?, disabled?, readOnly?, name?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts a required accessible `label`, optional `currency` (defaults to `"SAR"`), `value`, `placeholder`, `min`, `max`, `disabled`, `readOnly`, and optional `name`. See [Form](../Form/Form.md) for submission values and streaming or locked states.

The OpenUI definition draws the label above the input, inside and outside a form.

## Credits

Takes the locale-aware currency input idea from UI Stacks (MIT), rebuilt on UI SDK `NumberInput` and Agent-UI tokens.
