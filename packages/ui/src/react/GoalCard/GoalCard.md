# GoalCard

`GoalCard` displays one goal a squadmate is working toward. It combines a progress ring (`role="meter"`), sub-goals with easing progress bars and drawn checks, an optional next step with Run now and Skip actions, and blockers that fold away once resolved.

```tsx
import { GoalCard } from "@tensquads/ui/react";

export function SettlementGoal() {
	return (
		<GoalCard
			agent="zurich"
			due="Nov 30"
			goal="Close November Mada settlements"
			subGoals={[
				{ id: "s1", label: "Match 4 Mada payout batches", progress: 1 },
				{ id: "s2", label: "Verify Aramex COD deposits", progress: 1 },
				{ id: "s3", label: "Reconcile fee variance on batch MADA-1128", progress: 0.45 },
				{ id: "s4", label: "Export VAT summary", progress: 0 },
			]}
			nextStep="Post journal adjustment for SAR 1,420.00"
			blockers={[
				{ id: "b1", title: "Waiting for variance approval", detail: "Approval #APR-208 exceeds the auto-post limit." },
			]}
			onRunNow={async () => {}}
			onSkip={() => {}}
			onResolve={async () => {}}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice" \| string` | Yes | — | Squadmate slug (shows `Squadmate` and its localized name) or a custom agent name. |
| `mark` | `ReactNode` | No | — | Custom mark that replaces the default `Squadmate` artwork. |
| `goal` | `string` | Yes | — | Goal title. |
| `due` | `string` | No | — | Due date text beside the agent name. |
| `subGoals` | `readonly GoalCardSubGoal[]` | Yes | — | Sub-goals. Overall progress is their rounded average; the goal is complete only when there is at least one and all are done. |
| `nextStep` | `GoalCardNextStep \| string \| null` | No | — | Next action step. Without it, a complete goal shows a completion footer. |
| `blockers` | `readonly GoalCardBlocker[]` | No | `[]` | Active blockers. |
| `completedText` | `string` | No | — | Message in the completion footer. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Locale for default labels, numerals and Squadmate name. |
| `labels` | `Partial<GoalCardLabels>` | No | — | Overrides default text labels. |
| `disabled` | `boolean` | No | `false` | Disables the buttons. |
| `onRunNow` | `(step: GoalCardNextStep) => void \| boolean \| Promise<void \| boolean>` | No | — | Run now handler. The button shows only when set and stays pending while the promise is unsettled. |
| `onSkip` | `(step: GoalCardNextStep) => void \| boolean \| Promise<void \| boolean>` | No | — | Skip handler. The button shows only when set. |
| `onResolve` | `(blocker: GoalCardBlocker) => void \| boolean \| Promise<void \| boolean>` | No | — | Blocker resolve handler. The blocker folds away when the result is not `false` and does not reject. |
| `className` | `string` | No | — | Class name on the card root. |

`AgentSlug` is the squadmate union on the [Squadmate](../Squadmate/Squadmate.md) page.

### GoalCardSubGoal

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Sub-goal text. |
| `progress` | `number` | Yes | 0 to 1. `0` is todo, `1` is done, and values between are active. |

### GoalCardNextStep

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | No | Id that the handlers receive. |
| `label` | `string` | Yes | Step text. |

### GoalCardBlocker

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `title` | `string` | Yes | Blocker title. |
| `detail` | `string` | No | Extra text. |
| `actionLabel` | `string` | No | Label of the resolve button. |

### GoalCardLabels

Pass any subset of these labels.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `duePrefix` | `string` | Yes | Text before the due date. |
| `onTrack` | `string` | Yes | On-track status. |
| `done` | `string` | Yes | Done status. |
| `blockerCount` | `(count: number) => string` | Yes | Blocker count text. |
| `subGoalsDone` | `(done: number, total: number) => string` | Yes | Sub-goal count text. |
| `progressValueText` | `(percent: number, done: number, total: number) => string` | Yes | Value text of the progress ring. |
| `progressLabel` | `string` | Yes | Name of the progress ring. |
| `nextStep` | `string` | Yes | Next step heading. |
| `runNow` | `string` | Yes | Run now button. |
| `skip` | `string` | Yes | Skip button. |
| `resolve` | `string` | Yes | Default resolve button. |
| `completedSummary` | `(total: number) => string` | Yes | Completion footer text. |

## Accessibility and RTL

The progress ring wraps UI SDK `Meter` (`role="meter"`) with localized value text such as `"61% done, 2 of 4 sub-goals"`. Active sub-goal bars wrap UI SDK `Progress` (`role="progressbar"`). The ring stroke uses primary ink while in progress and switches to `--ts-success-solid` when the goal is complete, as defined under `subGoals`. All spacing and alignment use logical CSS properties and mirror automatically in RTL.

## OpenUI

Use `GoalCard(agent, goal, subGoals, due?, nextStep?, blockers?, completedText?, allowRun?, allowSkip?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts `agent`, `goal`, `subGoals`, and optional `due`, `nextStep`, `blockers`, `completedText`, `allowRun`, and `allowSkip`. It requires at least one sub-goal and accepts only a nonempty string for `nextStep`.

Actions follow PLAN.md D23 and emit `GoalCardRunNow`, `GoalCardSkip`, and `GoalCardResolveBlocker` through `ActionHandlerContext`. Supply `TensquadsRenderer.onAction`, or `ChatReply.onAction` when rendering a mixed reply, to show action controls. Without a host handler, Run now, Skip, and blocker resolve controls are absent. With a handler, `allowRun` and `allowSkip` default to `true`; set either to `false` to hide its next-step action.

Controls are disabled while streaming or when the containing [ChatReply block is locked](../ChatReply/ChatReply.md). Starting any action locks all Run now, Skip, and blocker resolve controls while the host handler settles. Return the host acceptance result: any result other than `false`, including `undefined`, accepts and keeps this OpenUI card instance locked until it unmounts. Returning `false`, throwing, or rejecting releases the action lock so the user can retry. Blocker resolution follows the `onResolve` contract above.

## Motion

Motion recipes: Stroke dashoffset ease (`--ts-duration-enter`, `--ts-ease-move`) on the progress ring, Drawn marks (`--ts-duration-enter`, `--ts-ease-enter`) when a sub-goal transitions to done, easing bar (`--ts-duration-enter`, `--ts-ease-move`) on active sub-goal progress, and Enter and exit fold (`--ts-duration-exit`, `--ts-ease-exit`) when a blocker resolves. Under reduced motion, the ring and bars update directly, checks fade in already drawn, and resolved blockers fade out without height collapse.

Credits: Inspired by UI Stacks (MIT; idea only, no code copied).
