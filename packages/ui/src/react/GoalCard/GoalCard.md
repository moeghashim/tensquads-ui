# GoalCard

`GoalCard` displays one goal a squadmate is working toward. It combines a progress ring (`role="meter"`), sub-goals with easing progress bars and drawn checks, an optional next step with Run now and Skip actions, and blockers that fold away once resolved.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `agent` | `AgentSlug \| string` | Squadmate slug (renders `Squadmate` and its localized name) or a custom agent name. |
| `mark` | `ReactNode` | Optional custom mark that replaces the default `Squadmate` artwork. |
| `goal` | `string` | Goal title. |
| `due` | `string` | Optional due date text shown beside the agent name. |
| `subGoals` | `readonly GoalCardSubGoal[]` | Sub-goals with `id`, `label`, and `progress` (`0` to `1`). Progress determines state: `0` is `"todo"`, `1` is `"done"`, and values between `0` and `1` are `"active"`. Overall progress displays the rounded average of all sub-goals. The goal is complete only when there is at least one sub-goal and every sub-goal is done; rounding to 100% does not complete it. |
| `nextStep` | `GoalCardNextStep \| string \| null` | Optional next action step, as a string or an object with `label` and optional `id`. When omitted or null and the goal is complete, the card renders a completion footer. |
| `blockers` | `readonly GoalCardBlocker[]` | Active blockers with `id`, `title`, optional `detail`, and optional `actionLabel`. |
| `completedText` | `string` | Optional message for the completion footer described under `nextStep`. |
| `locale` | `"en" \| "ar"` | Locale for default labels, numerals, and Squadmate name. Defaults to `"en"`. |
| `labels` | `Partial<GoalCardLabels>` | Overrides for default text labels. |
| `disabled` | `boolean` | Disables interactive buttons. |
| `onRunNow` | `(step) => void \| boolean \| Promise<void \| boolean>` | Handler for Run now. The button renders only when this handler is set and stays pending while the returned promise is unsettled. |
| `onSkip` | `(step) => void \| boolean \| Promise<void \| boolean>` | Handler for Skip. The button renders only when this handler is set. |
| `onResolve` | `(blocker) => void \| boolean \| Promise<void \| boolean>` | Handler for a blocker's resolve button. The button renders only when this handler is set. Once the promise settles without returning `false` or rejecting, the blocker folds away. |

```tsx
import { GoalCard } from "@tensquads/ui/react";

<GoalCard
	agent="zurich"
	due="Nov 30"
	goal="Close November Mada settlements"
	subGoals={[
		{ id: "s1", label: "Match 4 Mada payout batches", progress: 1 },
		{ id: "s2", label: "Verify Aramex COD deposits", progress: 1 },
		{ id: "s3", label: "Reconcile fee variance on batch MADA-1128", progress: 0.45 },
		{ id: "s4", label: "Export VAT summary for Moe", progress: 0 },
	]}
	nextStep="Post journal adjustment for SAR 1,420.00"
	blockers={[
		{
			id: "b1",
			title: "Waiting on Moe to approve variance",
			detail: "Approval #APR-208 exceeds Zurich's auto-post limit.",
		},
	]}
	onRunNow={async () => {}}
	onSkip={() => {}}
	onResolve={async () => {}}
/>;
```

## Accessibility and RTL

The progress ring wraps UI SDK `Meter` (`role="meter"`) with localized value text such as `"61% done, 2 of 4 sub-goals"`. Active sub-goal bars wrap UI SDK `Progress` (`role="progressbar"`). The ring stroke uses primary ink while in progress and switches to `--ts-success-solid` when the goal is complete, as defined under `subGoals`. All spacing and alignment use logical CSS properties and mirror automatically in RTL.

## OpenUI

Use `GoalCard(agent, goal, subGoals, due?, nextStep?, blockers?, completedText?, allowRun?, allowSkip?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts `agent`, `goal`, `subGoals`, and optional `due`, `nextStep`, `blockers`, `completedText`, `allowRun`, and `allowSkip`. It requires at least one sub-goal and accepts only a nonempty string for `nextStep`.

Actions follow PLAN.md D23 and emit `GoalCardRunNow`, `GoalCardSkip`, and `GoalCardResolveBlocker` through `ActionHandlerContext`. Supply `TensquadsRenderer.onAction`, or `ChatReply.onAction` when rendering a mixed reply, to show action controls. Without a host handler, Run now, Skip, and blocker resolve controls are absent. With a handler, `allowRun` and `allowSkip` default to `true`; set either to `false` to hide its next-step action.

Controls are disabled while streaming or when the containing [ChatReply block is locked](../ChatReply/ChatReply.md). Starting any action locks all Run now, Skip, and blocker resolve controls while the host handler settles. Return the host acceptance result: any result other than `false`, including `undefined`, accepts and keeps this OpenUI card instance locked until it unmounts. Returning `false`, throwing, or rejecting releases the action lock so the user can retry. Blocker resolution follows the `onResolve` contract above.

## Motion

Motion recipes: Stroke dashoffset ease (`--ts-duration-enter`, `--ts-ease-move`) on the progress ring, Drawn marks (`--ts-duration-enter`, `--ts-ease-enter`) when a sub-goal transitions to done, easing bar (`--ts-duration-enter`, `--ts-ease-move`) on active sub-goal progress, and Enter and exit fold (`--ts-duration-exit`, `--ts-ease-exit`) when a blocker resolves. Under reduced motion, the ring and bars update directly, checks fade in already drawn, and resolved blockers fade out without height collapse.

Credits: Inspired by UI Stacks (MIT; idea only, no code copied).
