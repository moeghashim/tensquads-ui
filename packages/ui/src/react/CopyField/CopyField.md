# CopyField

A read-only monospace field with an integrated `CopyButton` for endpoints, signing secrets, and identifiers. The value defaults to left to right in both locales.

```tsx
import { CopyField } from "@tensquads/ui/react";

export function WebhookUrl() {
	return <CopyField label="Webhook URL" value="https://example.com/v1/webhooks/orders" />;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Read-only value, also copied. |
| `label` | `string` | No | — | Visible label. Give `aria-label` without it. |
| `description` | `string` | No | — | Help text under the field. |
| `inputDir` | `"ltr" \| "rtl" \| "auto"` | No | `"ltr"` | Text direction of the input. |
| `iconOnly` | `boolean` | No | `false` | Copy button without text. |
| `disabled` | `boolean` | No | `false` | Disables input and button. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default button labels. |
| `labels` | `CopyButtonLabels` | No | — | See [CopyButtonLabels](../CopyButton/CopyButton.md). |
| `timeoutMs` | `number` | No | `1600` | Reset time of the copy button. |
| `onCopy` | `(value: string) => void` | No | — | Called after copy. |
| `onCopyError` | `(error: unknown) => void` | No | — | Called when the clipboard fails. |

Other `<div>` props, except `defaultValue`, are forwarded.

## Keyboard and motion

Built on `Input` (`@ui-sdk/react/input`) and `CopyButton`. Focusing the read-only input selects its full text for manual copying and highlights the container with the 2px `--ts-ring` focus ring. Tab moves to the `CopyButton`, which uses the D36 press and icon swap recipes.

## OpenUI

Use `CopyField(label, value, description?, copyLabel?, copiedLabel?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the read-only copyable endpoint field idea from UI Stacks (MIT), rebuilt on UI SDK `Input`, `Button`, and Agent-UI tokens.
