# TaskQueue

`TaskQueue` displays squadmate tasks across three groups: running tasks with step progress and pause or cancel controls, a queue reordered by drag or keyboard, and finished tasks where failed or canceled work can retry.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `tasks` | `readonly TaskQueueItem[]` | Controlled list of tasks across all states. |
| `defaultTasks` | `readonly TaskQueueItem[]` | Initial tasks when uncontrolled. |
| `onTasksChange` | `(tasks, action, id) => void \| boolean \| Promise<void \| boolean>` | Return `false`, throw, or reject to veto before local state changes. Single callback for `"pause"`, `"resume"`, `"cancel"`, `"retry"`, and `"reorder"`. |
| `concurrency` | `number` | Maximum concurrent active tasks when promoting queued tasks after cancel or retry. Defaults to `2`. Promotions use the limit when the action starts. Concurrency changes during approval are ignored; send a distinct value after settlement to change the limit. |
| `finishedLimit` | `number` | Number of finished tasks shown before the `"Show N more"` button. Defaults to `3`. |
| `title` | `string` | Card heading. Defaults to `"Agent tasks"` in English and `"مهام الفريق"` in Arabic. |
| `locale` | `"en" \| "ar"` | Controls copy and localized digits (`en-US` or `ar-EG-u-nu-arab`). |
| `disabled` | `boolean` | Blocks Pause, Resume, Cancel, Retry, and keyboard or drag reorder. Controls stay focusable with `aria-disabled`. Defaults to `false`. |
| `emptyTitle` | `string` | Heading shown when there are no tasks. |
| `emptyDescription` | `string` | Description shown when there are no tasks. |

The queue uses an `@ui-sdk/core` primitive for task transitions, host acceptance, keyboard and drag reorder, and finished-list expansion. While approval is pending, the root is busy and controls stay focusable with `aria-disabled` and reject activation. In uncontrolled mode, acceptance commits the exact proposed array unless the task list was replaced during approval; veto or rejection leaves tasks unchanged. In controlled mode, the host applies accepted changes through `tasks`.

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

```tsx
import { TaskQueue } from "@tensquads/ui/react";

<TaskQueue
  concurrency={2}
  defaultTasks={[
    { id: "t1", agent: "zurich", title: "Reconcile Mada settlements", step: "Matching 112 payouts", state: "running", progress: 68 },
    { id: "t2", agent: "rio", title: "Generate studio product photos", meta: "Rio · 12 SKUs", state: "queued" },
  ]}
  onTasksChange={(tasks, action, id) => console.log(action, id, tasks.length)}
/>
```

Credits: TaskQueue adapts ideas from UI Stacks (MIT; idea only, no code copied).
