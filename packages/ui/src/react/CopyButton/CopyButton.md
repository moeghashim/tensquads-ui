# CopyButton

A button that copies a string to the clipboard, swaps its icon from Copy to Copied without shifting layout width, and announces success or failure politely.

When clipboard access fails, `CopyButton` sets `data-copy-error`, shows the failure state, and announces `labels.failed` in a polite status region.

```tsx
import { CopyButton } from "@tensquads/ui/react";

export function CopyEndpoint() {
	return <CopyButton value="https://example.com/v1/webhooks/orders" />;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Text written to the clipboard. |
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost" \| "danger"` | No | `"ghost"` | Visual style. |
| `size` | `"sm" \| "md" \| "lg"` | No | `"sm"` | Control height. |
| `iconOnly` | `boolean` | No | `false` | Icon only, with a localized `aria-label`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default labels. |
| `labels` | `CopyButtonLabels` | No | — | Overrides labels. |
| `timeoutMs` | `number` | No | `1600` | Reset time. Zero or less disables the reset. |
| `onCopy` | `(value: string) => void` | No | — | Called after the write. |
| `onCopyError` | `(error: unknown) => void` | No | — | Called when the clipboard fails. |
| `pill` | `boolean` | No | `false` | Fully rounded corners. |
| `disabled` | `boolean` | No | `false` | Disables the button. |

Other [Button](../Button/Button.md) props are forwarded, except `children`.

### CopyButtonLabels

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `copy` | `string` | No | Idle text. Defaults to `Copy` or `نسخ`. |
| `copied` | `string` | No | Success text. |
| `failed` | `string` | No | Failure text. |

## Keyboard and motion

Built on `Button` (`@ui-sdk/react/button`). Press Enter or Space to copy. Uses the D36 press recipe (`--ts-duration-press`) and icon swap recipe (scale `0.5` to `1` with fade) while keeping a fixed minimum inline size (`6rem` when labeled). Reduced motion fades without scaling.

## OpenUI

Use `CopyButton(value, label?, copiedLabel?, iconOnly?, variant?, size?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the fixed-width copy confirmation idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
