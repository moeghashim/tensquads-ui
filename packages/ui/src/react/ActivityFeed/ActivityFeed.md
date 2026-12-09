# ActivityFeed

`ActivityFeed` displays a host-driven list of live work steps (`queued`, `running`, `done`) with visible markers and state text, optional rolling counts, optional detail lines, and an optional `Squadmate` in the matching state. The host owns all state transitions and counts; the component has no internal timers.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `heading` | `string` | Required section heading shown at the inline start of the header row. Also used as the default `aria-label` of the `<section>`. |
| `steps` | `readonly ActivityFeedStep[]` | Ordered list of steps with `id`, `label`, `state` (`"queued" \| "running" \| "done"`), optional `count` (`number`), optional `countLabel` (`string`), and optional `detail` (`string`). |
| `squadmate` | `AgentSlug` | Optional agent slug shown beside the heading with `Squadmate` in the matching state: `"running"` while any step is running, `"done"` when every step is done, and `"waiting"` otherwise. |
| `subtitle` | `string` | Optional secondary line rendered under `heading` (for example `"Machu · Market researcher"`). |
| `locale` | `"en" \| "ar"` | Locale for state labels, `Squadmate` accessible name, live-region announcements, and `Intl` count formatting (`en-US` or `ar-EG-u-nu-arab`). Defaults to `"en"`. |

```tsx
import { ActivityFeed } from "@tensquads/ui/react";

<ActivityFeed
	heading="Live research feed"
	subtitle="Machu · Market researcher"
	squadmate="machu"
	steps={[
		{
			id: "map",
			label: "Mapping nearby competitors",
			state: "done",
			count: 6,
			countLabel: "places",
			detail: "Olaya · 2 km radius",
		},
		{
			id: "reviews",
			label: "Reading customer reviews",
			state: "running",
			count: 840,
			countLabel: "reviews",
			detail: "Delivery apps & maps",
		},
		{
			id: "hours",
			label: "Checking opening hours",
			state: "queued",
			count: 96,
			countLabel: "windows",
			detail: "Late-night gap check",
		},
	]}
/>;
```

## When to use

- Use `ActivityFeed` when a background task or research run updates step states and counts over time.
- Use `AgentRun` for a compact run card inside a chat turn with elapsed time and action buttons.
- Use `Timeline` for a static history of dated past events.

## Accessibility and live-region rules

- Every step renders both an icon marker and visible state text (`Queued` / `Running` / `Done` in English, gender-neutral `في الانتظار` / `قيد العمل` / `تم` in Arabic). State never relies on colour alone.
- `ActivityFeed` contains one polite live region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`). It announces a step only when that step transitions to `"done"`.
- Count changes do not trigger live-region announcements. Counts roll visually using the rolling-digits primitive with `live="off"` and `Intl.NumberFormat`.
- Headline tiles (`StatTile`) placed beside a live `ActivityFeed` must not each be live regions. Keep live announcements in the single `ActivityFeed` status region so ticking headline numbers do not interrupt screen readers.

## Right to left and narrow viewports

`ActivityFeed` uses logical CSS properties (`inline-size`, `padding-inline`, `margin-inline-start`). In RTL (`dir="rtl"`), the header, step markers, body, and count column mirror automatically, and counts format with Arabic-Indic digits (`ar-EG-u-nu-arab`). Long labels and details wrap with `overflow-wrap: anywhere`, and at 390 px the count and state stack cleanly under the label with no horizontal overflow.

## Motion

The running step marker pulses on a 1.2 s busy cycle (`--ts-ease-move`, D33 busy range 0.5–1.6 s), and the optional `Squadmate` animates while running or on entry to done (D33, D56). Counts roll changed digits vertically through the D36 rolling-digits reel. Under `prefers-reduced-motion: reduce` and `[data-ts-motion-reduced]`, all animations stop and every state marker, label, and count remains readable.

## OpenUI

Use `ActivityFeed(heading, steps, squadmate?, subtitle?)` where each step has `{ id, label, state, count?, countLabel?, detail? }`. During streaming, partial invalid props retain the last parsed snapshot so the feed updates smoothly without flickering as states progress.
