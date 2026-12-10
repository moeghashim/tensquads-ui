# CopyButton

A button that copies a string to the clipboard, swaps its icon from Copy to Copied without shifting layout width, and announces success or failure politely.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `string` | Text written to `navigator.clipboard.writeText`. |
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost" \| "danger"` | Visual button style. Defaults to `"ghost"`. |
| `size` | `"sm" \| "md" \| "lg"` | Control height. Defaults to `"sm"`. |
| `iconOnly` | `boolean` | Renders only the icon with a localized `aria-label`. Defaults to `false`. |
| `locale` | `"en" \| "ar"` | Sets default labels (`Copy` / `Copied` / `Copy failed` or Arabic equivalents). Defaults to `"en"`. |
| `labels` | `CopyButtonLabels` | Overrides `copy`, `copied`, and `failed` labels. |
| `timeoutMs` | `number` | Milliseconds before the button resets to idle. Defaults to `1600`. Zero or a negative value disables automatic reset. |
| `onCopy` | `(value: string) => void` | Called after clipboard write succeeds. |
| `onCopyError` | `(error: unknown) => void` | Called when clipboard access fails or is unavailable. |

When clipboard access fails, `CopyButton` sets `data-copy-error`, shows the failure state, and announces `labels.failed` in a polite status region.

## Keyboard and motion

Built on `Button` (`@ui-sdk/react/button`). Press Enter or Space to copy. Uses the D36 press recipe (`--ts-duration-press`) and icon swap recipe (scale `0.5` to `1` with fade) while keeping a fixed minimum inline size (`6rem` when labeled). Reduced motion fades without scaling.

```tsx
import { CopyButton } from "@tensquads/ui/react";

<CopyButton value="https://api.tensquads.com/v1/webhooks/orders" />
```

## OpenUI

Use `CopyButton(value, label?, copiedLabel?, iconOnly?, variant?, size?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the fixed-width copy confirmation idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
