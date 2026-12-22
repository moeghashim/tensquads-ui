# AccessBar

Import `AccessBar` and the types `AccessBarProps` and `AccessBarMode` from `@tensquads/ui/react`. It is a bar for a person who uses another person's account. It shows whose store is open, the mode, the time left and the actions. It draws a frame around the workspace, which is its `children`.

**The bar only shows the mode. It does not enforce it.** The host's server must refuse every write while the mode is view only, and must record each change under the name of the person who made it. Disable or hide write controls in the workspace too.

```tsx
import { AccessBar, type AccessBarMode, Card } from "@tensquads/ui/react";
import { useState } from "react";

export function ViewAsOwner({ endsAt, onLeave }: { endsAt: number; onLeave: () => void }) {
	const [mode, setMode] = useState<AccessBarMode>("view");

	return (
		<AccessBar
			store="Harbor Grill"
			owner="Daniel Reyes"
			mode={mode}
			endsAt={endsAt}
			onRequestChanges={() => setMode("edit")}
			onLeave={onLeave}
			onExpire={onLeave}
		>
			<Card title="Needs your approval">Refund order 2198</Card>
		</AccessBar>
	);
}
```

In a real app, `onRequestChanges` asks for a reason first, and sets `mode` to `"edit"` only after the server allows it.

## Behavior

- View mode uses the primary solid colour with inverse text. Edit mode uses the warning colour with dark text and says "Changes are on". Colour is never the only sign.
- "Allow changes" shows in view mode only.
- The bar stays at the top of the view while the page scrolls. It wraps on a phone. It takes its own space, so it covers no content. Do not put another sticky bar at the top of the workspace: the access bar is over it.
- The countdown starts after mount, so the server render and the first client render agree. Before mount it shows `–:––`.
- A change of `mode` is announced once. The countdown is not announced each second. It is announced at five minutes and at one minute.
- `onExpire` runs once when the time ends. A new `endsAt` starts a new count. The bar does not close itself: the host ends the visit.
- "Allow changes" and "Leave" are for the person only. A page agent does not see them (`data-agent-hidden`), and each carries `data-agent-confirm`.
- `store` and `owner` can be in either direction. The bar isolates each name.

## OpenUI

AccessBar has no OpenUI definition. A model must never draw a permission bar: it states who has access and what they can do, so only host code may render it.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `store` | `string` | Yes | — | Name of the store that is open. |
| `owner` | `string` | Yes | — | Name of its owner. |
| `mode` | `"view" \| "edit"` | Yes | — | View only, or changes are on. |
| `endsAt` | `Date \| number` | Yes | — | End of the visit. A number is in milliseconds. |
| `onRequestChanges` | `() => void` | Yes | — | The person pressed "Allow changes". |
| `onLeave` | `() => void` | Yes | — | The person pressed "Leave". |
| `onExpire` | `() => void` | No | — | The time ended. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Words, digits and direction. |
| `children` | `ReactNode` | No | — | The workspace inside the frame. |
