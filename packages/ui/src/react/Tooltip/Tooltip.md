# Tooltip

Import `Tooltip`, its parts, and their prop types from `@tensquads/ui/react`. It wraps the UI SDK Tooltip from `@ui-sdk/react/tooltip` and keeps its root, trigger, content, arrow, and shortcut parts, `data-slot` values, `render` props, placement, open and delay options, and forwarded props.

Use `Tooltip` with `TooltipTrigger` and `TooltipContent`. `TooltipArrow` and `TooltipShortcut` are optional. UI SDK opens the hint on hover and keyboard focus and closes it on Escape. By default, it describes a named trigger with `aria-describedby` and names an unnamed trigger with the tooltip text. Set `type="label"` or `type="description"` to override this choice. Keep an icon-only button's own `aria-label` when the tooltip provides extra help. For touch-only help buttons, set `toggleable`.

```tsx
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@tensquads/ui/react";

export function ExportHint() {
	return (
		<Tooltip>
			<TooltipTrigger render={<Button variant="ghost" />}>Export</TooltipTrigger>
			<TooltipContent side="top">Downloads the orders as CSV</TooltipContent>
		</Tooltip>
	);
}
```

`TooltipContent` accepts `side` and `align` values documented by UI SDK. `start` and `end` sides follow the reading direction, while `data-side` reports the physical side after placement and collision handling. The root accepts `open`, `defaultOpen`, `delay`, `closeDelay`, `disabled`, `toggleable`, `closeOnPress`, `type`, and shortcut props as documented by UI SDK.

Use `Tooltip(label, hint, side?)`. The OpenUI definition accepts an accessible trigger `label`, short `hint`, and `side`. Fixtures render a named icon-only button with a tooltip because a tooltip has no meaningful standalone output without a trigger.

Motion recipe: Enter and exit on `TooltipContent` (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces movement with a fade. Motion recipes adapt ideas from UI Stacks.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Tooltip

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Controlled open state. |
| `defaultOpen` | `boolean` | No | — | Initial open state. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<TooltipOpenChangeReason>) => void` | No | — | Called when it opens or closes. |
| `delay` | `number` | No | — | Delay before opening, in milliseconds. |
| `closeDelay` | `number` | No | — | Delay before closing, in milliseconds. |
| `disabled` | `boolean` | No | — | Turns the hint off. |
| `toggleable` | `boolean` | No | — | A press opens and closes it, for touch help buttons. |
| `closeOnPress` | `boolean` | No | — | Closes on trigger press. |
| `shortcut` | `string` | No | — | Keyboard shortcut that the hint shows. |

### TooltipContent

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | No | — | Side of the trigger; `start` and `end` follow reading direction. |
| `align` | `"start" \| "center" \| "end"` | No | — | Alignment along that side. |
| `sideOffset` | `number` | No | — | Gap from the trigger. |
| `alignOffset` | `number` | No | — | Shift along the alignment. |
| `collisionPadding` | `number` | No | — | Space kept from the screen edges. |
| `arrowPadding` | `number` | No | — | Space between arrow and popup corners. |
| `anchor` | `Anchor \| string \| null` | No | — | Element to position against. |
| `container` | `Element \| DocumentFragment \| null` | No | — | Element that receives the popup. |

`TooltipTrigger`, `TooltipArrow` and `TooltipShortcut` have no own props.
