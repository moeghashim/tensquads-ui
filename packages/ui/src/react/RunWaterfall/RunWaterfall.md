# RunWaterfall

Import `RunWaterfall` from `@tensquads/ui/react`. `RunWaterfall` displays long background jobs as a time-axis waterfall with a header, summary tiles, one lane per squadmate, nested steps that fold and unfold, dashed running bars up to a host-driven `now` playhead, and a step detail panel.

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

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Job name in the header; labels the waterfall grid. |
| `subtitle` | `string` | No | — | Summary line under the title. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Yes | — | Job state (`"working" \| "paused" \| "done" \| "failed"`). |
| `stats` | `readonly RunWaterfallStat[]` | No | — | Summary tiles. Without them it shows elapsed time, step counts, outputs and squadmates. |
| `steps` | `readonly RunWaterfallStep[]` | Yes | — | Top-level steps, with nested `children` and `detail`. |
| `scale` | `number` | Yes | — | Total span of the time axis, in `unit`. |
| `unit` | `"minutes" \| "hours"` | No | `"minutes"` | Axis unit (`"minutes" \| "hours"`). |
| `ticks` | `readonly number[]` | No | — | Tick positions. |
| `now` | `number` | No | — | Elapsed time from the host. Extends running durations to at least `now - start`; the playhead shows only while working. |
| `pauseNote` | `string` | No | — | Warning note while paused. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Labels, durations and squadmate names. |
| `selectedStepId` | `string \| null` | No | — | Controlled selected step. |
| `defaultSelectedStepId` | `string \| null` | No | `null` | Initial selected step when uncontrolled. |
| `onSelectedStepIdChange` | `(stepId: string \| null, details: ChangeDetails) => void` | No | — | Fires before the commit; `details.cancel()` vetoes. |
| `expandedStepIds` | `readonly string[]` | No | — | Controlled unfolded parent steps. |
| `defaultExpandedStepIds` | `readonly string[]` | No | — | Initial unfolded parents; without it parents unfold unless `defaultFolded`. |
| `onExpandedStepIdsChange` | `(stepIds: string[], details: ChangeDetails) => void` | No | — | Fires before fold or unfold; `details.cancel()` vetoes. |
| `onAction` | `(action: "pause" \| "resume" \| "retry" \| "retry-step", payload?: { stepId?: string }) => void` | No | — | Handles `"pause"`, `"resume"`, `"retry"` and `"retry-step"`; `payload` has `stepId` for the last one. |
| `disabled` | `boolean` | No | `false` | Disables the action buttons. |

`ChangeDetails` is a UI SDK type. Native `section` props (except `title` and `children`) are also forwarded.

### RunWaterfallStep

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique step id. |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | Yes | Squadmate. See [Squadmate](../Squadmate/Squadmate.md). |
| `title` | `string` | Yes | Step title. |
| `kind` | `string` | No | Kind label. |
| `start` | `number` | Yes | Start time in `unit`. |
| `duration` | `number` | Yes | Duration in `unit`. |
| `durationLabel` | `string` | No | Text that replaces the formatted duration. |
| `status` | `"running" \| "paused" \| "done" \| "failed"` | Yes | `"running" \| "paused" \| "done" \| "failed"`. |
| `defaultFolded` | `boolean` | No | Starts a parent step folded. |
| `detail` | `RunWaterfallStepDetail` | No | Detail panel content. |
| `children` | `readonly RunWaterfallStep[]` | No | Nested steps. |

### RunWaterfallStepDetail

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `input` | `string` | No | Input text. |
| `error` | `string` | No | Error text. |
| `outputs` | `readonly RunWaterfallOutput[]` | No | Produced outputs. |
| `retryable` | `boolean` | No | Offers Retry for the step. |

### RunWaterfallOutput

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `kind` | `"source" \| "draft" \| "link" \| "file"` | Yes | `"source" \| "draft" \| "link" \| "file"`. |
| `label` | `string` | Yes | Output name. |
| `url` | `string` | No | Link target. |
| `meta` | `string` | No | Extra text. |

### RunWaterfallStat

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Tile label. |
| `value` | `string` | Yes | Tile value. |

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

Use `RunWaterfall(title, state, scale, steps, unit?, now?, subtitle?, stats?, ticks?, pauseNote?, defaultSelectedStepId?, locale?)` to stream a background job's progress. When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`.

The OpenUI schema limits `steps` to two levels (top-level steps and direct children) and rejects deeper nesting rather than stripping it. Direct children may omit `children` or set it to `[]`, and may include the optional boolean `defaultFolded`. Use the React `RunWaterfall` component directly when a job needs three or more levels.

Footer and step retry actions emit structured chat actions named `run-waterfall.pause`, `run-waterfall.resume`, `run-waterfall.retry`, and `run-waterfall.retry-step`. Actions are disabled during streaming and while the host handles an action. An accepted action keeps them locked (D23). Returning `false` or rejecting or throwing from the host handler unlocks them for another attempt.

Credits: Idea from UI Stacks' Trace waterfall (MIT; idea only, no code copied).
