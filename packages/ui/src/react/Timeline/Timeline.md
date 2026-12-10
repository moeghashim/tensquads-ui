# Timeline

Import `Timeline`, `TimelineItem`, `TimelineMarker`, `TimelineConnector`, `TimelineTitle`, `TimelineTime`, `TimelineDescription`, and `createTimelineController` from `@tensquads/ui/react`. Timeline wraps UI SDK's Timeline parts (`@ui-sdk/react/timeline`) to display ordered events with status tones, timestamps, and roving keyboard navigation. It also fits inside narrow containers such as a mobile bottom sheet without horizontal overflow.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `aria-label` | `string` | Names the timeline list or feed for assistive technology. |
| `orientation` | `"vertical" \| "horizontal"` | Controls layout and arrow-key direction. Defaults to `"vertical"`. |
| `loop` | `boolean` | Wraps arrow navigation at the ends. |
| `feed` | `boolean` | Switches to the WAI-ARIA feed pattern with `PageDown`/`PageUp` navigation. |
| `busy` | `boolean` | Sets `aria-busy` while a feed loads or changes events. Only applies when `feed` is set. |
| `controller` | Timeline controller | Moves focus programmatically via `createTimelineController()`. |
| `tone` (on `TimelineItem`) | `"default" \| "success" \| "info" \| "warning" \| "danger"` | Sets the marker colour token. Defaults to `"default"`. |
| `status` (on `TimelineItem`) | `"complete" \| "current" \| "upcoming"` | Marks process progress and sets `aria-current="step"` on the current item. |

Tab enters the timeline at the current item (or the first item). Use `ArrowDown` and `ArrowUp` (or `ArrowRight` and `ArrowLeft` when horizontal, mirrored in RTL) to move between events, and `Home` or `End` to jump to the ends.

Items enter with `--ts-duration-enter`, `--ts-ease-enter`, and `--ts-stagger` per index. Under `prefers-reduced-motion`, movement is replaced with a fade and stagger is removed.

## OpenUI

Use `Timeline(label, items, orientation?)` where each item has `id`, `title`, and optional `time`, `dateTime`, `description`, `tone`, and `status`.

Credits: Activity timeline layout and staggered entry inspired by UI Stacks (MIT).
