# Kbd

Import `Kbd`, `KbdGroup`, and their prop types from `@tensquads/ui/react`. Kbd renders a semantic `<kbd>` keycap that stays left-to-right and bidirectionally isolated (`<bdi dir="ltr">`) inside Arabic RTL text.

Kbd uses plain semantic elements because it is presentational and has no interaction behavior for UI SDK to provide.

Use `KbdGroup` to group a multi-key shortcut such as `⌘` + `K` in left-to-right order.

```tsx
import { Kbd, KbdGroup } from "@tensquads/ui/react";

export function ShortcutHint() {
	return (
		<KbdGroup>
			<Kbd>⌘</Kbd>
			<Kbd>K</Kbd>
		</KbdGroup>
	);
}
```

Kbd is a static indicator and uses no motion.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | — | Key label, such as `Esc`, `⌘` or `K`. |
| `dir` | `string` | No | `"ltr"` | Keeps the physical key order in RTL layouts. |

`Kbd` renders a `<kbd>` and `KbdGroup` a `<span>`. Both forward native HTML props. `KbdGroup` takes the same `children` and `dir`.

## OpenUI

Use `Kbd(keys, label?)` with an array of one or more key labels.
