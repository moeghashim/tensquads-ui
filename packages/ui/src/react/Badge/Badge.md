# Badge

Import `Badge` and the `BadgeProps` type from `@tensquads/ui/react`. Badge is a plain, non-interactive `<span>` because UI SDK does not ship a Badge component or behavior for this label. It has no hand-authored ARIA role and is not focusable. Each tone keeps at least 4.5:1 text contrast on a selected DataTable row.

`tone` accepts `default`, `success`, `warning`, `danger`, `info`, or `caution` (default `default`). `caution` uses the caution tokens for a state that needs a look but is not yet a warning. Outside selected DataTable rows, the default tone uses the primary soft surface with secondary text. Status tones use the matching semantic surface. Outside selected rows, their text uses the status text token in light themes and the surface-text token in dark themes so the 12px labels keep readable contrast. Dark warning uses `orange-300` and dark danger uses `red-300` for readable contrast on their status surfaces. Keep a state name in the visible text; color alone does not convey the state.

On selected DataTable rows, the default tone uses the surface background and a hairline shadow, with unchanged text color. The info tone uses `info-surface-text` in light themes and `info-text` in dark themes. Dark success, warning, and danger use `green-300`, `orange-200`, and `red-200` text. These overrides preserve contrast when translucent badge surfaces blend with the selection fill.

All other props follow the native span API. Badge does not open a menu. Use `Badge(label, tone?)`. The OpenUI definition accepts a visible `label` and `tone` because OpenUI props are serializable.

```tsx
import { Badge } from "@tensquads/ui/react";

export function OrderStatus() {
	return <Badge tone="success">Paid</Badge>;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tone` | `"default" \| "success" \| "warning" \| "danger" \| "info" \| "caution"` | No | `"default"` | Colour of the label. Keep a state name in the text. |

Other native `<span>` props are forwarded.
