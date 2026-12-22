# AgentRun

Import `AgentRun` from `@tensquads/ui/react`. `AgentRun` shows a squadmate's run inside a chat thread or work pane, with its steps, elapsed time, progress bar, state (`working`, `paused`, `done`, or `failed`), and optional actions.

`AgentRun` uses `@ui-sdk/core` `definePrimitive` on an `<article>` root (`aria-busy` while working) and composes `Squadmate`, `Badge`, `Progress`, and `Button`. Completed steps tick off with the D36 drawn-mark stroke recipe (`--ts-ease-enter`), the state badge transitions with `--ts-ease-pop`, and action buttons inherit press scale `0.97` (`--ts-duration-press`). Under `prefers-reduced-motion`, movement and stroke drawing fall back to fades and the active step indicator stops spinning.

```tsx
import { AgentRun } from "@tensquads/ui/react";

export function PackingRun() {
	return (
		<AgentRun
			agent="kyoto"
			title="Pack order #1044"
			state="working"
			elapsed="02:14"
			steps={[
				{ id: "payment", label: "Verify payment", status: "done" },
				{ id: "stock", label: "Confirm stock", status: "done" },
				{ id: "label", label: "Attach label", status: "active" },
			]}
			action={{ label: "Pause", name: "pause" }}
			secondaryAction={{ label: "View draft", name: "view" }}
			onAction={(event) => console.log(event.name)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `agent` | `AgentSlug` | Yes | — | Squadmate that runs the task. Shows at 24 px in the matching state. |
| `agentName` | `string` | No | — | Display name. Defaults to the localized squadmate name. |
| `title` | `string` | Yes | — | Short title of the run. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Yes | — | Controls the badge, squadmate pose, progress bar and default action styling. |
| `steps` | `readonly AgentRunStep[]` | Yes | — | Ordered steps. |
| `elapsed` | `string` | No | — | Formatted elapsed time in tabular numerals. |
| `statusLabel` | `string` | No | — | Badge text. Defaults to the localized `Working`, `Paused`, `Done` or `Failed`. |
| `progress` | `number \| null` | No | — | Progress from 0 to 100, or `null` for indeterminate. Defaults to the completed and active steps while `working`. |
| `progressLabel` | `string` | No | — | Text next to the progress bar. Defaults to localized step counts while `working`. |
| `note` | `ReactNode` | No | — | Note banner, such as a pause reason. |
| `error` | `ReactNode` | No | — | Error alert. |
| `action` | `AgentRunAction` | No | — | Primary action. `solid` when `done`, `soft` in other states. |
| `secondaryAction` | `AgentRunAction` | No | — | `ghost` action, such as View draft. |
| `onAction` | `(event: AgentRunActionEvent) => void` | No | — | Called after the `onClick` of the action. The host applies state changes. |
| `disabled` | `boolean` | No | `false` | Disables all action buttons. |
| `compact` | `boolean` | No | `false` | Layout for a narrow container, such as a side pane. |
| `animated` | `boolean` | No | `false` | Squadmate motion (PLAN.md D33). |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default labels and step-count numerals. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`. Other `<article>` props are forwarded.

### AgentRunStep

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | No | Key of the step. Defaults to `label`. |
| `label` | `string` | Yes | Step text. |
| `status` | `"done" \| "active" \| "paused" \| "failed" \| "pending"` | Yes | Step status. |

### AgentRunAction

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Button text. |
| `name` | `string` | No | Name in the action event. Defaults to `label`. |
| `onClick` | `() => void` | No | Called on press. |
| `disabled` | `boolean` | No | Disables this button. |
| `icon` | `"pause" \| "play" \| "ship" \| "retry" \| "none"` | No | Button icon. The primary action defaults by state; the secondary action defaults to `none`. |

### AgentRunActionEvent

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `name` | `string` | Yes | `name` of the action, else its label. |
| `label` | `string` | Yes | Label of the action. |
| `state` | `"working" \| "paused" \| "done" \| "failed"` | Yes | Run state at the press. |
| `title` | `string` | Yes | Run title. |

## OpenUI

Use `AgentRun(agent, title, state, steps, elapsed?, action?, secondaryAction?, note?, error?, progress?, progressLabel?, statusLabel?, compact?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). OpenUI requires at least one step. Actions accept `label`, optional `name`, and optional `icon`; React callbacks and per-action `disabled` are not serialized. Action presses emit an OpenUI action event with `type` set to the action name (or label), `params: { agent, title, state, action }`, `humanFriendlyMessage` set to the label, `formName: "AgentRun"`, and empty `formState`. Wire the renderer to `useChat.act` as described in the [Chat contract](../Chat/Chat.md) to create an action turn. Action buttons are disabled while streaming.

Credits: Compact agent run card and step checklist layout inspired by UI Stacks (MIT).

## Finish step

Open `/components/AgentRun?example=finish-step` to try **Finish a step**. Kyoto has verified payment and confirmed stock. Select Attach label. The last step and the run finish. A polite message confirms completion. Reset restores the two completed steps.

Set `state` to `"working"` and the last step to `"active"`. In the action handler, set both to `"done"` and disable the action. In OpenUI, handle the `attach` action in the host.
