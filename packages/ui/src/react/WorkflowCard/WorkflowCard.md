# WorkflowCard

`WorkflowCard` summarizes a workflow with a fitted graph thumbnail, status, and three stats. The thumbnail mirrors in RTL and is hidden from assistive technology.

```tsx
import { WorkflowCard } from "@tensquads/ui/react";

export function RefundWorkflow() {
	return (
		<WorkflowCard
			name="Refund triage"
			status="live"
			meta="Edited today"
			stats={[
				{ label: "Runs (7 days)", value: "128" },
				{ label: "Grader pass rate", value: "96%" },
				{ label: "Last run", value: "12 min ago" },
			]}
			graph={{
				nodes: [
					{ id: "start", kind: "start", title: "Refund request", position: { x: 0, y: 0 } },
					{ id: "agent", kind: "agent", title: "Check the order", position: { x: 260, y: 0 } },
					{ id: "end", kind: "end", title: "Reply to customer", position: { x: 520, y: 0 } },
				],
				edges: [
					{ id: "start-agent", from: "start", to: "agent" },
					{ id: "agent-end", from: "agent", to: "end" },
				],
			}}
			onAction={(action) => console.log(action)}
		/>
	);
}
```

Pass a `name`, `status` (`"draft"` or `"live"`), `meta`, and a `WorkflowGraph` as `graph`. Provide three `stats` with a `label` and a string `value` each. Use this order for the stats.

1. Runs in the last seven days
2. Grader pass rate
3. Last run

Give the card an `href` to make its surface a link. Its separate actions button opens a keyboard-accessible menu. Pass `onAction` to handle `"open"`, `"duplicate"`, `"publish"` or `"unpublish"`, and `"delete"`. Without a handler, Open follows the link and the other actions are disabled. Unpublish (when `status="live"`) and Delete carry `data-agent-confirm` naming the workflow `name` in both locales so the UI SDK agent bridge requires a person's confirmation. Set `locale="ar"` for Arabic status and menu labels. Localize the workflow name, meta and stats in the host.

Use `WorkflowCard(name, status, meta, stats, graph)`. OpenUI accepts `name`, `status`, `meta`, `stats`, and `graph`. Streamed cards display the summary without a link or menu. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Props

`WorkflowCard` takes only these props.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | — | Workflow name. |
| `status` | `"draft" \| "live"` | Yes | — | Publication state. |
| `meta` | `string` | Yes | — | Line under the name. |
| `stats` | `readonly [WorkflowCardStat, WorkflowCardStat, WorkflowCardStat]` | Yes | — | Runs in seven days, grader pass rate and last run. |
| `graph` | `WorkflowGraph` | Yes | — | Graph of the thumbnail. See [Node](../Node/Node.md#workflow-data). |
| `href` | `string` | No | — | Makes the card surface a link. |
| `onAction` | `(action: "open" \| "duplicate" \| "publish" \| "unpublish" \| "delete") => void` | No | — | Handles the menu; without it only Open works, through `href`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of status and menu labels. |

`WorkflowCardAction` is `"open" | "duplicate" | "publish" | "unpublish" | "delete"`.

### WorkflowCardStat

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Name of the stat. |
| `value` | `string` | Yes | Formatted value. |
