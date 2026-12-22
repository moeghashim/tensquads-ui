# HoverCard

Import `HoverCard`, its parts, `createHoverCardController`, and the matching prop types from `@tensquads/ui/react`. HoverCard wraps UI SDK's `@ui-sdk/react/hover-card` parts: `HoverCard`, `HoverCardTrigger`, `HoverCardContent`, and `HoverCardArrow`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props.

Use HoverCard for a read-only preview of a link when the user hovers or focuses it. The trigger renders an anchor (`<a>`) and keeps normal link navigation. Anything shown in the card should also be reachable from the destination page because touch users follow the link directly. Use `delay` and `closeDelay` to tune open and close timing, and `open` and `onOpenChange` for controlled state. `HoverCardContent` defaults `sideOffset` to `8`.

```tsx
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@tensquads/ui/react";

export function SquadmatePreview() {
	return (
		<HoverCard>
			<HoverCardTrigger href="#pisa">Pisa</HoverCardTrigger>
			<HoverCardContent>
				<strong>Pisa</strong>
				<p>Handles order capture, carrier labels and return checks.</p>
			</HoverCardContent>
		</HoverCard>
	);
}
```

Use `HoverCard(triggerLabel, href, title, description)`. The OpenUI definition accepts serializable `triggerLabel`, `href`, `title`, and `description` props. The OpenUI view loads its HoverCard parts after mounting in the browser and renders no server content.

The trigger uses `primary-soft`, `primary-soft-hover`, and `radius-full`. The card uses `surface-elevated`, `border-subtle`, `radius-xl`, `shadow-overlay`, and `shadow-hairline`. Enter motion scales from `0.96` to `1` and fades in via `data-starting-style` over `--ts-duration-enter` and `--ts-ease-enter`. Exit motion uses `data-ending-style` over `--ts-duration-exit` and `--ts-ease-exit`. Reduced motion replaces scaling with a fade. Layout uses logical properties.

Credits: motion recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Controlled open state. |
| `defaultOpen` | `boolean` | No | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<HoverCardOpenChangeReason>) => void` | No | — | Called when the card asks to open or close. |
| `disabled` | `boolean` | No | `false` | Stops the card from opening. |
| `delay` | `number` | No | — | Milliseconds of hover or focus before the card opens. |
| `closeDelay` | `number` | No | — | Milliseconds before the card closes after the pointer leaves. |
| `controller` | `PopupController` | No | — | Controller from `createHoverCardController()`. |

`HoverCard` also forwards the other UI SDK root props. `ChangeDetails` and `PopupController` are UI SDK types.

### HoverCardContent

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sideOffset` | `number` | No | `8` | Gap between trigger and card, in pixels. |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | No | — | Side of the trigger on which the card opens (`"top" \| "bottom" \| "start" \| "end"` and physical sides). |
| `align` | `"start" \| "center" \| "end"` | No | — | Alignment along that side (`"start" \| "center" \| "end"`). |
| `keepMounted` | `boolean` | No | `false` | Keeps the card in the page while closed. |

`HoverCardTrigger` and `HoverCardArrow` forward the UI SDK part props and native HTML props. `HoverCardTrigger` renders an anchor and takes `href`.
