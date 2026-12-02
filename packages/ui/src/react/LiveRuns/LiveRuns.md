# LiveRuns

`LiveRuns` displays squadmate runs happening now, newest first, with All, Mine and Needs you filters, rolling timers, and an Open action for runs awaiting a person's approval.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `runs` | `readonly LiveRun[]` | Runs to display. Runs with `startedAt` sort newest first, followed by undated runs in input order. |
| `now` | `string \| number` | Current timestamp supplied by the host for live elapsed timers. The component creates no timers. |
| `filter` | `"all" \| "mine" \| "needs"` | Controlled active filter. |
| `defaultFilter` | `"all" \| "mine" \| "needs"` | Initial filter when uncontrolled. Defaults to `"all"`. |
| `onFilterChange` | `(filter) => void` | Called when the user selects a filter. |
| `onOpen` | `(run) => void` | Called when the user activates Open on a run in `"needs"` state. |
| `title` | `string` | Card heading. Defaults to `"Live runs"` in English and `"العمليات الحية"` in Arabic. |
| `locale` | `"en" \| "ar"` | Controls copy and localized digits (`en-US` or `ar-EG-u-nu-arab`). |
| `emptyTitle` | `string` | Heading shown when no runs match the active filter. |
| `emptyDescription` | `string` | Description shown when no runs match the active filter. |

The filter state uses an `@ui-sdk/core` primitive. Completed durations use `durationSeconds` or the difference between `startedAt` and `endedAt`; advancing `now` does not change them.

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

Use `LiveRuns(runs, now, defaultFilter, title, emptyTitle, emptyDescription)`. Selecting Open emits an `OpenRun` chat action with `{ runId, title }`.

```tsx
import { LiveRuns } from "@tensquads/ui/react";

<LiveRuns
  now={Date.now()}
  runs={[
    { id: "r1", agent: "zurich", title: "Reconcile Mada settlements", state: "needs", mine: true },
    { id: "r2", agent: "giza", title: "Sync stock across 3 warehouses", state: "running", durationSeconds: 42, mine: true },
  ]}
  onOpen={(run) => console.log("Open approval for", run.id)}
/>
```

Credits: LiveRuns adapts ideas from UI Stacks (MIT; idea only, no code copied).
