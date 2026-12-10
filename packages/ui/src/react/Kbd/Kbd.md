# Kbd

Import `Kbd`, `KbdGroup`, and their prop types from `@tensquads/ui/react`. Kbd renders a semantic `<kbd>` keycap that stays left-to-right and bidirectionally isolated (`<bdi dir="ltr">`) inside Arabic RTL text.

Kbd uses plain semantic elements because it is presentational and has no interaction behavior for UI SDK to provide.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `children` | `ReactNode` | Key label, such as `Esc`, `⌘`, or `K`. |
| `dir` | `string` | Defaults to `"ltr"` so shortcuts keep their physical key order in RTL layouts. |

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

## OpenUI

Use `Kbd(keys, label?)` with an array of one or more key labels.
