# ActivityFeed

`ActivityFeed` displays a host-driven list of live work steps (`queued`, `running`, `done`) with visible markers and state text, optional rolling counts, optional detail lines, and an optional `Squadmate` in the matching state. The host owns all state transitions and counts; the component has no internal timers. The feed is built on a `@ui-sdk/core` primitive.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `heading` | `string` | Required section heading shown at the inline start of the header row. Also used as the default `aria-label` of the `<section>`. |
| `steps` | `readonly ActivityFeedStep[]` | Ordered list of steps with `id`, `label`, `state` (`"queued" \| "running" \| "done"`), optional `count` (`number`), optional `countLabel` (`string`), and optional `detail` (`string`). |
| `squadmate` | `AgentSlug` | Optional agent slug shown beside the heading with `Squadmate` in the matching state: `"running"` while any step is running, `"done"` when the list is nonempty and every step is done, and `"waiting"` otherwise. |
| `subtitle` | `string` | Optional secondary line rendered under `heading` (for example `"Machu · Market researcher"`). |
| `animated` | `boolean` | Mascot motion on the feed's squadmate. Defaults to `true`: the squadmate moves while a step runs and plays once on entry to done. With `false` the squadmate keeps its state badge and accessible name but does not move in any state. Without `squadmate` it has no effect. |
| `locale` | `"en" \| "ar"` | Locale for state labels, `Squadmate` accessible name, live-region announcements, and `Intl` count formatting (`en-US` or `ar-EG-u-nu-arab`). Defaults to `"en"`. |

Keep each step's `id` unique and stable across updates. IDs track completion transitions as well as React list items. React accepts an empty `steps` list, which shows the queued overall state. Counts appear only for finite numbers. Standard section props, including `className` and an overriding `aria-label`, are forwarded.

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

### A still squadmate

Set `animated={false}` when another squadmate on the same screen is the performer. Only one squadmate moves at a time (D33). For example, the onboarding template shows Machu in the research feed, still, while Machu in the Build status "Now" card does the moving.

```tsx
<ActivityFeed
	heading="Live research feed"
	subtitle="Machu · Market researcher"
	squadmate="machu"
	animated={false}
	steps={[{ id: "reviews", label: "Reading customer reviews", state: "running", count: 840, countLabel: "reviews" }]}
/>;
```

The step markers, the rolling counts and the live region do not change with `animated`.

## Accessibility and live-region rules

- Every step renders both an icon marker and visible state text (`Queued` / `Running` / `Done` in English, gender-neutral `في الانتظار` / `قيد العمل` / `تم` in Arabic). State never relies on colour alone.
- `ActivityFeed` contains one polite live region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`). It announces an existing step when it changes from `"queued"` or `"running"` to `"done"`. Steps already done on mount or first added as done are silent. Multiple completions in one update share one announcement.
- Resetting or removing an announced step clears the retained announcement when there are no new completions in that update. A later completion can then announce again. Count-only updates are silent. See the repeated-completion regression in `ActivityFeed.test.tsx`.
- Counts use the same rolling digits and number formatting as `RollingNumber`, without announcing changes.
- Headline tiles placed beside a live `ActivityFeed` must not each be live regions. Use the [StatTile announcement opt-out](../StatTile/StatTile.md) so ticking headline numbers do not interrupt screen readers.

## Right to left and narrow viewports

`ActivityFeed` uses logical CSS properties (`inline-size`, `padding-inline`, `margin-inline-start`). In RTL (`dir="rtl"`), the header, step markers, body, and count column mirror automatically, and counts format with Arabic-Indic digits (`ar-EG-u-nu-arab`). Long labels and details wrap with `overflow-wrap: anywhere`, and at 390 px the count and state stack cleanly under the label with no horizontal overflow.

## Motion

The running step marker pulses on a 1.2 s busy cycle (`--ts-ease-move`, D33 busy range 0.5–1.6 s), and the optional `Squadmate` animates while running or on entry to done (D33, D56) unless `animated={false}`. Counts roll changed digits vertically through the D36 rolling-digits reel. Under `prefers-reduced-motion: reduce` and `[data-ts-motion-reduced]`, all animations stop and every state marker, label, and count remains readable.

## OpenUI

Use `ActivityFeed(heading, steps, squadmate?, subtitle?, animated?)` where each step has `{ id, label, state, count?, countLabel?, detail? }`. OpenUI requires a nonempty heading and at least one step with nonempty `id` and `label`. Optional fields accept `null` as absent, and counts must be finite. `animated` is last so streams without it keep their meaning; `null` or a missing value means `true`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

During streaming, invalid partial props retain the last valid snapshot. Before the first valid snapshot, the component renders nothing. Invalid props after streaming ends raise a validation error.
