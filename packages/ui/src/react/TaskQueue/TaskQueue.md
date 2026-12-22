# TaskQueue

`TaskQueue` displays squadmate tasks across three groups: running tasks with step progress and pause or cancel controls, a queue reordered by drag or keyboard, and finished tasks where failed or canceled work can retry.

```tsx
import { TaskQueue } from "@tensquads/ui/react";

export function PayoutQueue() {
	return (
		<TaskQueue
			concurrency={2}
			defaultTasks={[
				{ id: "t1", agent: "zurich", title: "Reconcile Mada settlements", step: "Matching 112 payouts", state: "running", progress: 68 },
				{ id: "t2", agent: "rio", title: "Generate studio product photos", meta: "Rio · 12 SKUs", state: "queued" },
			]}
			onTasksChange={(tasks, action, id) => console.log(action, id, tasks.length)}
		/>
	);
}
```

The queue uses an `@ui-sdk/core` primitive for task transitions, host acceptance, keyboard and drag reorder, and finished-list expansion. While approval is pending, the root is busy and controls stay focusable with `aria-disabled` and reject activation. In uncontrolled mode, acceptance commits the exact proposed array unless the task list was replaced during approval; veto or rejection leaves tasks unchanged. In controlled mode, the host applies accepted changes through `tasks`.

## Props

`TaskQueue` also forwards native `<section>` attributes and `className`, except `title` as a native attribute.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tasks` | `readonly TaskQueueItem[]` | No | — | Controlled list of tasks in all states. |
| `defaultTasks` | `readonly TaskQueueItem[]` | No | — | Initial tasks when uncontrolled. |
| `onTasksChange` | `(tasks: TaskQueueItem[], action: "pause" \| "resume" \| "cancel" \| "retry" \| "reorder", id: string) => void \| boolean \| Promise<void \| boolean>` | No | — | Called for pause, resume, cancel, retry and reorder; return `false`, throw or reject to veto before local state changes. |
| `concurrency` | `number` | No | `2` | Maximum active tasks when queued tasks are promoted after cancel or retry, read when the action starts; a change during approval is ignored. |
| `finishedLimit` | `number` | No | `3` | Finished tasks shown before the "Show N more" button. |
| `title` | `string` | No | — | Card heading. Default is "Agent tasks" or "مهام الفريق". |
| `locale` | `"en" \| "ar"` | No | `"en"` | Copy and digits (`en-US` or `ar-EG-u-nu-arab`). |
| `disabled` | `boolean` | No | `false` | Blocks all actions and reorder; controls stay focusable with `aria-disabled`. |
| `emptyTitle` | `string` | No | — | Heading when there are no tasks. |
| `emptyDescription` | `string` | No | — | Description when there are no tasks. |

`TaskQueueAction` is `"pause" | "resume" | "cancel" | "retry" | "reorder"`.

### TaskQueueItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable, unique id. |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | Yes | Squadmate on the task. |
| `title` | `string` | Yes | Task name. |
| `step` | `string` | No | Current step, for running and paused tasks. |
| `meta` | `string` | No | Detail line, for queued and finished tasks. |
| `state` | `"running" \| "paused" \| "queued" \| "done" \| "failed" \| "canceled"` | Yes | Group and controls of the task. |
| `progress` | `number \| null` | No | Percentage from 0 to 100; omit or `null` for indeterminate. |

## Task data

`TaskQueueItem` requires `id`, `agent` (an `AgentSlug`), `title`, and `state` (`"running"`, `"paused"`, `"queued"`, `"done"`, `"failed"`, or `"canceled"`). Use a stable, unique `id` for each task. Optional `step` appears on running and paused tasks; optional `meta` appears on queued and finished tasks. Optional `progress` is a percentage from 0 to 100; omit it or pass `null` for indeterminate progress.

Paused tasks stay in the running group and occupy a concurrency slot. Cancel and retry promote queued tasks in list order when slots are available, preserving each promoted task's progress, including missing or null values. Retry resets only the retried task's progress to zero and appends it to the queue. The component does not schedule work on mount or reduce running tasks when the limit falls; the host owns execution. The header counts only the individual running, queued, and done states, while group counts include paused, failed, and canceled tasks in their respective groups.

## Keyboard and accessibility

- Running and paused tasks use the library's [Progress](../Progress/Progress.md) with the task title as its accessible name. Indeterminate bars omit the percentage and `aria-valuenow`.
- Every Pause, Resume, Cancel and Retry button names its task so assistive technology and the UI SDK agent bridge can identify each control.
- Queued rows include a focusable grip button. Press `ArrowUp`, `ArrowDown`, `Home`, or `End` on the grip button to reorder without dragging; focus stays on the moved task's grip button.
- Focus stays on controls during approval. If an action removes the focused control, focus moves to a control for the same task, another queue control, or the root.
- A polite `role="status"` live region announces reorders and task actions.

## Motion

- Queue reordering animates moved rows with the shared layout helper (`--ts-duration-enter`, `--ts-ease-move`).
- Progress bars ease width changes (`--ts-duration-enter`, `--ts-ease-move`).
- Indeterminate bars use Progress's inline sweep, mirrored in RTL. Pausing stops the sweep and leaves a static bar.
- Pause and Resume swap icons with `ts-motion-swap` (`--ts-duration-press`, `--ts-ease-pop`).
- Under reduced motion, row reordering cross-fades, progress width updates directly, and indeterminate bars stay static.

## OpenUI

Use `TaskQueue(tasks, concurrency?, finishedLimit?, title?, emptyTitle?, emptyDescription?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Actions emit a `TaskQueueChange` chat action with `action`, `id`, `count`, the resulting `order` of task IDs, and the resulting `tasks`, including promotions. Local state changes after host acceptance. Incoming task updates replace the local result; unchanged input preserves accepted interactions.

While streaming or when the containing [ChatReply block is locked](../ChatReply/ChatReply.md), the renderer sets `disabled` as described above and blocks action dispatch.

Credits: TaskQueue adapts ideas from UI Stacks (MIT; idea only, no code copied).
