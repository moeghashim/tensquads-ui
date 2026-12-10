# RunWaterfall

Import `RunWaterfall` from `@tensquads/ui/react`. `RunWaterfall` displays long background jobs as a time-axis waterfall with a header, summary tiles, one lane per squadmate, nested steps that fold and unfold, dashed running bars up to a host-driven `now` playhead, and a step detail panel.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `title` | `string` | Names the job in the header and labels the waterfall grid. |
| `subtitle` | `string` | Optional summary line under the title. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Job state shown in the header badge and footer action. |
| `stats` | `readonly RunWaterfallStat[]` | Optional summary tiles. When omitted or empty, shows elapsed time, completed/total steps, outputs, and unique squadmates across all nested step depths. Elapsed time uses `now` in every job state, or the latest step endpoint when `now` is omitted. |
| `steps` | `readonly RunWaterfallStep[]` | Top-level steps with optional arbitrarily nested `children` and `detail`. |
| `scale` | `number` | Total span of the time axis in `unit`. |
| `unit` | `"minutes" \| "hours"` | Time axis unit. Defaults to `"minutes"`. |
| `ticks` | `readonly number[]` | Optional tick positions along the axis. |
| `now` | `number` | Host-supplied elapsed time in `unit`. Sets the derived elapsed tile and extends running durations to at least `now - start`. Durations can exceed `scale`; bar geometry is clipped to the axis. The playhead appears only while the job is working. |
| `pauseNote` | `string` | Optional warning note shown while paused. |
| `locale` | `"en" \| "ar"` | Formats labels, durations, and squadmate names. Defaults to `"en"`. |
| `selectedStepId` | `string \| null` | Controlled selected step ID. |
| `defaultSelectedStepId` | `string \| null` | Initial selected step ID when uncontrolled. |
| `onSelectedStepIdChange` | `(id, details) => void` | Fires before a selection or dismissal is committed. Call `details.cancel()` to veto the change. |
| `expandedStepIds` | `readonly string[]` | Controlled list of unfolded parent step IDs. |
| `defaultExpandedStepIds` | `readonly string[]` | Initial unfolded parent step IDs when uncontrolled. When omitted, unfolds parents at every depth unless their `defaultFolded` is `true`. |
| `onExpandedStepIdsChange` | `(ids, details) => void` | Fires before a parent step folds or unfolds. Call `details.cancel()` to veto the change. |
| `onAction` | `(action: RunWaterfallAction, payload?: { stepId?: string }) => void` | Handles `"pause"`, `"resume"`, `"retry"`, and `"retry-step"` actions. `payload` carries `{ stepId }` for `"retry-step"`. |
| `disabled` | `boolean` | Disables action buttons. |

```tsx
import { RunWaterfall } from "@tensquads/ui/react";

export function MarketResearchRun() {
	return (
		<RunWaterfall
			title="Research the Riyadh home-goods market"
			state="working"
			scale={25}
			now={17.5}
			steps={[
				{ id: "plan", agent: "petra", title: "Plan scope", start: 0, duration: 2.5, status: "done" },
				{ id: "draft", agent: "kyoto", title: "Draft launch plan", start: 14.5, duration: 3, status: "running" },
			]}
		/>
	);
}
```

## Data shapes

- **`RunWaterfallStep`**: `{ id: string; agent: AgentSlug; title: string; kind?: string; start: number; duration: number; durationLabel?: string; status: "running" | "paused" | "done" | "failed"; defaultFolded?: boolean; detail?: RunWaterfallStepDetail; children?: readonly RunWaterfallStep[] }`
- **`RunWaterfallStepDetail`**: `{ input?: string; error?: string; outputs?: readonly RunWaterfallOutput[]; retryable?: boolean }`
- **`RunWaterfallOutput`**: `{ kind: "source" | "draft" | "link" | "file"; label: string; url?: string; meta?: string }`
- **`RunWaterfallStat`**: `{ label: string; value: string }`

## Layout and responsive behaviour

Container queries (`@container ts-waterfall`) adapt the component to its container width rather than the viewport:

- Wide containers (`> 44rem`): two-column waterfall grid.
- Narrow panes (`> 25rem` and `<= 44rem`): compact grid.
- Phone widths (`<= 25rem`): stacked list of steps with proportional inline bars.

The step detail presentation uses the measured container width in pixels:

- Below 400 px: bottom sheet.
- From 400 px to below 704 px: side sheet from the inline end.
- At 704 px and above: inline inside the card.

The layout queries include their upper boundaries; the detail-mode comparisons exclude them. With a 16 px root font size, exactly 400 px therefore uses the stacked layout with a side sheet, and exactly 704 px uses the compact grid with inline details.

An active selection opens its detail automatically, including an initial selection. Resizing preserves the selection and changes the detail presentation to match the container.

A folded step's count includes all descendants, at every depth.

Lanes stay neutral (`--ts-gray-600`). Colour indicates state only: info for running, warning for paused, and danger for failed. In RTL, the time axis mirrors via logical properties so zero starts on the inline start.

## Keyboard and accessibility

- `ArrowUp` and `ArrowDown` move roving focus between visible steps. `Home` and `End` jump to the first and last step.
- `ArrowRight` unfolds a folded parent step (or moves to its first child). `ArrowLeft` folds an unfolded parent step (or moves to its parent). Both mirror in RTL.
- `Enter` or `Space` selects the focused step and opens its detail panel.
- `Escape` closes the detail panel, including when focus is inside it. Dismissal returns focus to the selected step row, its nearest visible ancestor when folded, or the first surviving row. Focus also recovers to a surviving row when a live step update removes the focused detail.
- Each row announces the step title, squadmate name, state, start time, and duration.

## Motion

Running bars animate growth along the inline axis and the live playhead pulses gently. Only the first running squadmate animates (D33). Under `prefers-reduced-motion` or `data-ts-motion-reduced`, bar growth and playhead animation stop while current values stay visible.

## OpenUI

Use `RunWaterfall(title, state, scale, steps, unit?, now?, subtitle?, stats?, ticks?, pauseNote?, defaultSelectedStepId?, locale?)` to stream a background job's progress. Omitted `locale` inherits the renderer's locale; the React component's default is listed in the props table.

The OpenUI schema limits `steps` to two levels (top-level steps and direct children) and rejects deeper nesting rather than stripping it. Direct children may omit `children` or set it to `[]`, and may include the optional boolean `defaultFolded`. Use the React `RunWaterfall` component directly when a job needs three or more levels.

Footer and step retry actions emit structured chat actions named `run-waterfall.pause`, `run-waterfall.resume`, `run-waterfall.retry`, and `run-waterfall.retry-step`. Actions are disabled during streaming and while the host handles an action. An accepted action keeps them locked (D23). Returning `false` or rejecting or throwing from the host handler unlocks them for another attempt.

Credits: Idea from UI Stacks' Trace waterfall (MIT; idea only, no code copied).
