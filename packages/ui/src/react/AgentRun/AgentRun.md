# AgentRun

Import `AgentRun` from `@tensquads/ui/react`. `AgentRun` shows a squadmate's run inside a chat thread or work pane, with its steps, elapsed time, progress bar, state (`working`, `paused`, `done`, or `failed`), and optional actions.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `agent` | `AgentSlug` | Squadmate character running the task. Renders a 24 px `Squadmate` matched to the run state. |
| `agentName` | `string` | Optional display name override. Defaults to the localized squadmate name. |
| `title` | `string` | Short title for the run. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Controls the state badge, squadmate pose, progress bar visibility, and default action styling. |
| `steps` | `readonly AgentRunStep[]` | Ordered steps with optional `id`, required `label`, and required `status` (`"done" \| "active" \| "paused" \| "failed" \| "pending"`). |
| `elapsed` | `string` | Optional formatted elapsed duration shown in tabular monospace numerals. |
| `statusLabel` | `string` | Optional badge text override. Defaults to localized labels (`Working`, `Paused`, `Done`, `Failed`). |
| `progress` | `number \| null` | Optional explicit progress value (0–100) or `null` for indeterminate. Defaults to completed and active steps while `working`. |
| `progressLabel` | `string` | Optional summary next to the `Progress` bar. Defaults to localized step counts while `working`. |
| `note` | `ReactNode` | Optional note banner shown whenever supplied, such as a pause reason. |
| `error` | `ReactNode` | Optional error alert shown whenever supplied. |
| `action` | `AgentRunAction` | Primary action (`label: string`, optional `name?: string`, `onClick?: () => void`, `disabled?: boolean`, `icon?: "pause" \| "play" \| "ship" \| "retry" \| "none"`). Uses the `solid` variant when `done` and `soft` in other states. |
| `secondaryAction` | `AgentRunAction` | Optional `ghost` secondary action (same `AgentRunAction` shape) such as `View draft`. |
| `onAction` | `(event: AgentRunActionEvent) => void` | Called after the action's `onClick` with `{ name, label, state, title }`. `name` defaults to the action label. The host applies any state changes. |
| `disabled` | `boolean` | Disables all action buttons, such as after an action turn locks. |
| `compact` | `boolean` | Marks the card for narrower containers such as a side pane or mobile tab. |
| `animated` | `boolean` | Enables mascot motion on the run's squadmate (PLAN.md D33). Defaults to `false`. |
| `locale` | `"en" \| "ar"` | Sets default labels and step-count numerals. Defaults to `"en"`. |

`AgentRun` uses `@ui-sdk/core` `definePrimitive` on an `<article>` root (`aria-busy` while working) and composes `Squadmate`, `Badge`, `Progress`, and `Button`. Completed steps tick off with the D36 drawn-mark stroke recipe (`--ts-ease-enter`), the state badge transitions with `--ts-ease-pop`, and action buttons inherit press scale `0.97` (`--ts-duration-press`). Under `prefers-reduced-motion`, movement and stroke drawing fall back to fades and the active step indicator stops spinning.

## OpenUI

Use `AgentRun(agent, title, state, steps, elapsed?, action?, secondaryAction?, note?, error?, progress?, progressLabel?, statusLabel?, compact?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). OpenUI requires at least one step. Actions accept `label`, optional `name`, and optional `icon`; React callbacks and per-action `disabled` are not serialized. Action presses emit an OpenUI action event with `type` set to the action name (or label), `params: { agent, title, state, action }`, `humanFriendlyMessage` set to the label, `formName: "AgentRun"`, and empty `formState`. Wire the renderer to `useChat.act` as described in the [Chat contract](../Chat/Chat.md) to create an action turn. Action buttons are disabled while streaming.

Credits: Compact agent run card and step checklist layout inspired by UI Stacks (MIT).

## Finish step

Open `/components/AgentRun?example=finish-step` to try **Finish a step**. Kyoto has verified payment and confirmed stock. Select Attach label. The last step and the run finish. A polite message confirms completion. Reset restores the two completed steps.

Set `state` to `"working"` and the last step to `"active"`. In the action handler, set both to `"done"` and disable the action. In OpenUI, handle the `attach` action in the host.
