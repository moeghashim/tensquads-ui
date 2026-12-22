# Timeline

Import `Timeline`, `TimelineItem`, `TimelineMarker`, `TimelineConnector`, `TimelineTitle`, `TimelineTime`, `TimelineDescription`, and `createTimelineController` from `@tensquads/ui/react`. Timeline wraps UI SDK's Timeline parts (`@ui-sdk/react/timeline`) to display ordered events with status tones, timestamps, and roving keyboard navigation. It also fits inside narrow containers such as a mobile bottom sheet without horizontal overflow.

```tsx
import {
	Timeline,
	TimelineConnector,
	TimelineDescription,
	TimelineItem,
	TimelineMarker,
	TimelineTime,
	TimelineTitle,
} from "@tensquads/ui/react";

export function OrderTimeline() {
	return (
		<Timeline aria-label="Order 1042">
			<TimelineItem value="paid" status="complete" tone="success">
				<TimelineMarker />
				<TimelineConnector />
				<TimelineTitle>Payment received</TimelineTitle>
				<TimelineTime dateTime="2026-12-22T09:12">09:12</TimelineTime>
				<TimelineDescription>Paid with Mada.</TimelineDescription>
			</TimelineItem>
			<TimelineItem value="packed" status="current" tone="info">
				<TimelineMarker />
				<TimelineTitle>Packing</TimelineTitle>
				<TimelineTime dateTime="2026-12-22T10:05">10:05</TimelineTime>
				<TimelineDescription>Two mugs and one board.</TimelineDescription>
			</TimelineItem>
		</Timeline>
	);
}
```

Tab enters the timeline at the current item (or the first item). Use `ArrowDown` and `ArrowUp` (or `ArrowRight` and `ArrowLeft` when horizontal, mirrored in RTL) to move between events, and `Home` or `End` to jump to the ends.

Items enter with `--ts-duration-enter`, `--ts-ease-enter`, and `--ts-stagger` per index. Under `prefers-reduced-motion`, movement is replaced with a fade and stagger is removed.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Timeline

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `aria-label` | `string` | No | — | Names the timeline list or feed. |
| `orientation` | `TimelineOrientation` | No | `"vertical"` | `"vertical"` or `"horizontal"`: layout and arrow key direction. |
| `loop` | `boolean` | No | — | Arrow keys wrap at the ends. |
| `feed` | `boolean` | No | — | Uses the WAI-ARIA feed pattern with PageDown and PageUp. |
| `busy` | `boolean` | No | — | Sets `aria-busy` while a feed loads; only with `feed`. |
| `controller` | `{ focus: (value?: string) => void }` | No | — | Moves focus from code; create it with `createTimelineController()`. |
| `defaultValue` | `string \| number \| readonly string[]` | No | — | Native HTML attribute that the type also includes. |
| `defaultChecked` | `boolean` | No | — | Native HTML attribute that the type also includes. |

### TimelineItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tone` | `"default" \| "success" \| "info" \| "warning" \| "danger"` | No | `"default"` | Colour of the marker. |
| `status` | `TimelineStatus` | No | — | `"complete"`, `"current"` or `"upcoming"`; the current item gets `aria-current="step"`. |
| `value` | `string` | No | — | Id of the item, used by the controller. |

`TimelineMarker`, `TimelineConnector`, `TimelineTitle`, `TimelineTime` and `TimelineDescription` read the state of their item and need no props of their own.

## OpenUI

Use `Timeline(label, items, orientation?)` where each item has `id`, `title`, and optional `time`, `dateTime`, `description`, `tone`, and `status`.

Credits: Activity timeline layout and staggered entry inspired by UI Stacks (MIT).
