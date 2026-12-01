# RunWaterfall

Import `RunWaterfall` from `@tensquads/ui/react`. `RunWaterfall` displays long background jobs as a time-axis waterfall with a header, summary tiles, one lane per squadmate, nested steps that fold and unfold, dashed running bars up to a host-driven `now` playhead, and a step detail panel.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `title` | `string` | Names the job in the header and labels the waterfall grid. |
| `subtitle` | `string` | Optional summary line under the title. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Job state shown in the header badge and footer action. |
| `stats` | `readonly RunWaterfallStat[]` | Optional summary tiles. Derived from steps when omitted. |
| `steps` | `readonly RunWaterfallStep[]` | Top-level steps with optional nested `children` and `detail`. |
| `scale` | `number` | Total span of the time axis in `unit`. |
| `unit` | `"minutes" \| "hours"` | Time axis unit. Defaults to `"minutes"`. |
| `ticks` | `readonly number[]` | Optional tick positions along the axis. |
| `now` | `number` | Current elapsed position supplied by the host for the live playhead and growing running bars. |
| `pauseNote` | `string` | Optional warning note shown while paused. |
| `locale` | `"en" \| "ar"` | Formats labels, durations, and squadmate names. Defaults to `"en"`. |
| `selectedStepId` | `string \| null` | Controlled selected step ID. |
| `defaultSelectedStepId` | `string \| null` | Initial selected step ID when uncontrolled. |
| `onSelectedStepIdChange` | `(id, details) => void` | Fires when a step is selected or the detail panel closes. |
| `expandedStepIds` | `readonly string[]` | Controlled list of unfolded parent step IDs. |
| `defaultExpandedStepIds` | `readonly string[]` | Initial unfolded parent step IDs when uncontrolled. |
| `onExpandedStepIdsChange` | `(ids, details) => void` | Fires when a parent step folds or unfolds. |
| `onAction` | `(action, payload?) => void` | Handles `pause`, `resume`, `retry`, and `retry-step` actions. |
| `disabled` | `boolean` | Disables action buttons. |
| `detailPresentation` | `"auto" \| "inline" \| "side-sheet" \| "bottom-sheet"` | Controls where the step detail opens. Defaults to `"auto"` from the container width. |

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

## Layout and responsive behaviour

Container queries (`@container ts-waterfall`) adapt the component to its container width rather than the viewport:

- Wide containers (`>= 44rem`): two-column waterfall grid with the step detail inline inside the card.
- Narrow panes (`25rem` to `44rem`): compact grid with the step detail in a side sheet from the inline end.
- Phone widths (`< 25rem`): stacked list of steps with proportional inline bars and the step detail in a bottom sheet.

Lanes stay neutral (`--ts-gray-600`). Colour indicates state only: info for running, warning for paused, and danger for failed. In RTL, the time axis mirrors via logical properties so zero starts on the inline start.

## Keyboard and accessibility

- `ArrowUp` and `ArrowDown` move roving focus between visible steps. `Home` and `End` jump to the first and last step.
- `ArrowRight` unfolds a folded parent step (or moves to its first child). `ArrowLeft` folds an unfolded parent step (or moves to its parent). Both mirror in RTL.
- `Enter` or `Space` selects the focused step and opens its detail panel.
- `Escape` closes the detail panel and returns focus to the step row.
- Each row announces the step title, squadmate name, state, start time, and duration.

## Motion

Running bars animate growth along the inline axis and the live playhead pulses gently. Only the first running squadmate animates (D33). Under `prefers-reduced-motion` or `data-ts-motion-reduced`, bar growth and playhead animation stop while current values stay visible.

## OpenUI

Use `RunWaterfall(title, state, scale, steps, unit, now, subtitle, stats, ticks, pauseNote, defaultSelectedStepId, locale)` to stream a background job's progress. Footer and step retry actions emit structured chat actions and lock after use (D23).

Credits: Idea from UI Stacks' Trace waterfall (MIT; idea only, no code copied).
