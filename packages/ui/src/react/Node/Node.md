# Node

`Node` displays one workflow step. Pass its `kind`, `title`, optional `meta`, optional `branches`, and optional `state` (`"idle" | "running" | "done" | "needs-you" | "failed"`). Set `selected` to show the selected ring. The component draws its input and output ports. A `start` node has no input, an `end` node has no output, and a branch node has one output for each branch row. Use `Node` with `branches` for BranchNode; there is no separate `BranchNode` export.

Node is without an OpenUI definition because it is application chrome. Import `Node` and `NodeProps` from `@tensquads/ui/react`. It forwards div props and has no positioning, selection events, dragging, or keyboard behavior of its own. The host supplies placement and interaction. Notes hide `meta`. Meta and branch text use `text-secondary`, because the spec's `text-tertiary` fails AA contrast. Ports are decorative and hidden from assistive technology; the host provides accessible connection information and controls. Direction follows the document, with inputs at inline start and outputs at inline end.

```tsx
import { Node } from "@tensquads/ui/react";

export function AvailabilityStep() {
	return (
		<Node
			kind="if-else"
			title="Check availability"
			meta="Two conditions"
			branches={["In stock", "Preorder", "Else"]}
			selected
		/>
	);
}
```

`state` sets `data-state`. The `needs-you` state shows a warning ring that takes precedence over the selected ring. Other states add no state visuals. For the status badge and accessible state label, use [Canvas flow motion](../Canvas/Canvas.md#flow-motion).

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `kind` | `"agent" \| "classify" \| "if-else" \| "while" \| "user-approval" \| "start" \| "end" \| "note" \| "file-search" \| "guardrails" \| "mcp" \| "transform" \| "set-state"` | Yes | — | Step kind (`"agent" \| "classify" \| "end" \| "file-search" \| "guardrails" \| "if-else" \| "mcp" \| "note" \| "set-state" \| "start" \| "transform" \| "user-approval" \| "while"`). |
| `title` | `string` | Yes | — | Step title. |
| `meta` | `string` | No | — | Second line; hidden on notes. |
| `branches` | `string[]` | No | — | One output port for each branch row. |
| `selected` | `boolean` | No | `false` | Shows the selected ring. |
| `state` | `"idle" \| "running" \| "done" \| "needs-you" \| "failed"` | No | — | `"idle" \| "running" \| "done" \| "needs-you" \| "failed"`; sets `data-state`. |

Native `div` props are also forwarded.

## Workflow data

Map host data to the display contract before rendering or laying it out. Import `WorkflowGraphSchema` and the inferred `WorkflowGraph`, `WorkflowNode`, and `WorkflowEdge` types from `@tensquads/ui/schemas`. Validate external data with `WorkflowGraphSchema.parse(input)` or `safeParse(input)`. Each `WorkflowNode` requires `id` (non-empty string), `kind` (one of the 13 kinds), `title` (string), and `position: { x, y }` (finite numbers), with optional `meta` (string) and `branches` (at least two strings, allowed only on `classify`, `if-else`, and `guardrails`). Each `WorkflowEdge` requires `id`, `from`, and `to` (non-empty strings) with optional non-negative integer `fromPort`, referencing existing nodes without duplicate IDs. The same entry exports `WorkflowNodeKindSchema`, `WorkflowNodeKind`, `WorkflowNodeFamily`, `WORKFLOW_KIND_FAMILY`, and `WORKFLOW_KIND_ICON` for kind validation and presentation mappings.

## Layout and connectors

Import `tidyLayout` and the `NodeSize` type from `@tensquads/ui/react`. Call `tidyLayout(graph, sizes?)` with a validated graph and optional measured sizes keyed by node id. It returns positions keyed by node id without changing the graph. Apply those positions in the host as one undo step:

```ts
import { tidyLayout } from "@tensquads/ui/react";
import type { WorkflowGraph } from "@tensquads/ui/schemas";

function arrange(graph: WorkflowGraph): WorkflowGraph {
  const positions = tidyLayout(graph);
  return {
    ...graph,
    nodes: graph.nodes.map((node) => ({ ...node, position: positions[node.id]! })),
  };
}
```

The layout orders columns by predecessors, ignores loop-closing edges for column assignment, and orders each column by its parents and branch ports. It centres columns on a shared horizontal axis, snaps positions to a 20-unit grid with an 80-unit column gap and 40-unit node gap, and puts unconnected nodes in a row below the flow. Missing sizes use `DEFAULT_NODE_WIDTH` (`180`) and `nodeHeight(node)`; pass measured widths and heights for content-sized cards.

Coordinates are logical: `x` increases toward inline end. The host mirrors placement and connectors in RTL; `tidyLayout` takes no direction argument. `portPosition(node, "in", measuredWidth)` and `portPosition(node, { out: branchIndex }, measuredWidth)` return port centres in these graph coordinates. Request only ports the node renders. `edgePath(x1, y1, x2, y2)` returns an SVG cubic path between endpoints with horizontal tangents.

`@tensquads/ui/react` also exports these workflow helpers, the `GraphBounds` and `FlowPath` types, and the `NODE_METRICS` constants:

- `kindLabel(kind: WorkflowNodeKind, locale: "en" | "ar"): string` — returns the localized label for a workflow node kind.
- `DEFAULT_NODE_WIDTH: number` (`180`) — default node width estimate in graph units before a node is measured.
- `nodeHeight(node: WorkflowNode): number` — returns the estimated node height in graph units from its branches and `NODE_METRICS`.
- `graphBounds(nodes: readonly GraphBounds[]): GraphBounds | null` — returns the bounding box `{ x, y, width, height }` covering all node rectangles, or `null` when `nodes` is empty.
- `resolveFlowPath(graph: WorkflowGraph, highlightPath: boolean | undefined, selectedNodeIds: readonly string[]): FlowPath | null` — returns `{ nodes: Set<string>, edges: Set<string> }` containing the selected node IDs and their upstream and downstream node and edge IDs. Returns `null` when highlighting is disabled or no selected ID exists in the graph.
