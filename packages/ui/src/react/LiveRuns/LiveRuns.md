# LiveRuns

`LiveRuns` displays squadmate runs happening now, newest first, with All, Mine and Needs you filters, rolling timers, and an Open action for runs awaiting a person's approval.

```tsx
import { LiveRuns } from "@tensquads/ui/react";

export function RunsNow() {
	return (
		<LiveRuns
			now={Date.now()}
			runs={[
				{ id: "r1", agent: "zurich", title: "Reconcile Mada settlements", state: "needs", mine: true },
				{ id: "r2", agent: "giza", title: "Sync stock across 3 warehouses", state: "running", durationSeconds: 42 },
			]}
			onOpen={(run) => console.log("Open approval for", run.id)}
		/>
	);
}
```

The filter state uses an `@ui-sdk/core` primitive.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `runs` | `readonly LiveRun[]` | Yes | — | Runs to show. Runs with `startedAt` sort newest first, then undated runs in input order. |
| `now` | `string \| number` | No | — | Current timestamp for elapsed timers: Unix milliseconds or a `Date.parse` string. The component creates no timers. |
| `filter` | `"all" \| "mine" \| "needs"` | No | — | Controlled active filter (`"all" \| "mine" \| "needs"`). |
| `defaultFilter` | `"all" \| "mine" \| "needs"` | No | `"all"` | Initial filter when uncontrolled. |
| `onFilterChange` | `(filter: "all" \| "mine" \| "needs") => void` | No | — | Called when the user selects a filter. |
| `onOpen` | `(run: LiveRun) => void` | No | — | Called on Open for a run in `"needs"` state. |
| `disabled` | `boolean` | No | `false` | Blocks Open. Buttons stay focusable with `aria-disabled`; filters still work. |
| `title` | `string` | No | — | Card heading. It is "Live runs" in English and "العمليات الحية" in Arabic. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Copy and digits (`en-US` or `ar-EG-u-nu-arab`). |
| `emptyTitle` | `string` | No | — | Heading when no run matches the filter. |
| `emptyDescription` | `string` | No | — | Text when no run matches the filter. |

`LiveRunState` is `"running" | "needs" | "done" | "failed"`. Native `section` props (except `title`) are also forwarded.

### LiveRun

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable unique id. |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | Yes | Squadmate. See [Squadmate](../Squadmate/Squadmate.md). |
| `title` | `string` | Yes | Run title. |
| `state` | `"running" \| "needs" \| "done" \| "failed"` | Yes | Run state. |
| `meta` | `string` | No | Secondary text. |
| `reference` | `string` | No | Secondary reference text. |
| `startedAt` | `string \| number` | No | Start time, same format as `now`. |
| `endedAt` | `string \| number` | No | End time. |
| `durationSeconds` | `number` | No | Duration when timestamps do not give one. |
| `mine` | `boolean` | No | Puts the run in the Mine filter. |

## Run data

`LiveRun` requires `id`, `agent` (an `AgentSlug`), `title`, and `state` (`"running"`, `"needs"`, `"done"`, or `"failed"`). Use a stable, unique `id` for each run. Optional `meta` and `reference` add secondary text. Set `mine: true` to include a run in the Mine filter; Needs you includes runs in `"needs"` state.

Optional `startedAt` and `endedAt` use the same timestamp format as `now`. Running timers use `now - startedAt` when both timestamps are valid, otherwise they use optional `durationSeconds`. Completed durations use `durationSeconds` or the difference between `startedAt` and `endedAt`; advancing `now` does not change them. Without duration data, the timer is omitted. The host handles `onOpen` by opening the run's approval or confirmation UI.

## Keyboard and accessibility

- The filter bar uses `SegmentedControl` (`role="radiogroup"`) with roving focus. Use Arrow keys to move between All, Mine and Needs you.
- Each Open button names its run (`Open: <title>`) so assistive technology and the UI SDK agent bridge can distinguish controls.
- A polite `role="status"` live region announces new runs and status changes, and never announces timer ticks.

## Motion

- New runs slide in (`--ts-duration-enter`, `--ts-ease-enter`) while existing rows reorder with the shared layout helper (`--ts-ease-move`).
- Running timers roll changed digits with `RollingDigits` (`--ts-stagger`, `--ts-ease-move`).
- Runs that transition to `"done"` draw their check mark once (`--ts-ease-enter`).
- The filter bar slides its active indicator (`--ts-duration-enter`, `--ts-ease-move`).
- Under reduced motion, movement, rolling and stroke drawing become fades.

## OpenUI

If the initial filter matches no runs, the adapter hides the empty view while the program streams or if the renderer detects a fault. A filter the reader selects can still show an empty result.

Use `LiveRuns(runs, now?, defaultFilter?, title?, emptyTitle?, emptyDescription?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Selecting Open emits an `OpenRun` chat action with `{ runId, title }`.

While streaming or when the containing [ChatReply block is locked](../ChatReply/ChatReply.md), the renderer sets `disabled` as described above and blocks action dispatch.

Credits: LiveRuns adapts ideas from UI Stacks (MIT; idea only, no code copied).
