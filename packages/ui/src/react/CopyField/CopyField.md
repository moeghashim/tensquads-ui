# CopyField

A read-only monospace field with an integrated `CopyButton` for endpoints, signing secrets, and identifiers. The value defaults to left to right in both locales.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `string` | Read-only value displayed in the input and copied by the button. |
| `label` | `string` | Optional visible label associated with the read-only input. Supply `aria-label` when omitted. |
| `description` | `string` | Optional helper text rendered below the field. |
| `inputDir` | `"ltr" \| "rtl" \| "auto"` | Text direction for the read-only input. Defaults to `"ltr"`. |
| `iconOnly` | `boolean` | Renders the integrated `CopyButton` without a text label. Defaults to `false`. |
| `disabled` | `boolean` | Disables both the input and the copy button. |
| `locale` | `"en" \| "ar"` | Controls default copy button labels. Defaults to `"en"`. |
| `labels` | `CopyButtonLabels` | Overrides `copy`, `copied`, and `failed` labels on the integrated `CopyButton`. |
| `timeoutMs` | `number` | Milliseconds before the copy button resets to idle. |
| `onCopy` | `(value: string) => void` | Called when copying succeeds. |
| `onCopyError` | `(error: unknown) => void` | Called when clipboard access fails. |

## Keyboard and motion

Built on `Input` (`@ui-sdk/react/input`) and `CopyButton`. Focusing the read-only input selects its full text for manual copying and highlights the container with the 2px `--ts-ring` focus ring. Tab moves to the `CopyButton`, which uses the D36 press and icon swap recipes.

```tsx
import { CopyField } from "@tensquads/ui/react";

<CopyField
  label="Webhook URL"
  value="https://api.tensquads.com/v1/webhooks/orders"
/>
```

## OpenUI

Use `CopyField(label, value, description?, copyLabel?, copiedLabel?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the read-only copyable endpoint field idea from UI Stacks (MIT), rebuilt on UI SDK `Input`, `Button`, and Agent-UI tokens.
