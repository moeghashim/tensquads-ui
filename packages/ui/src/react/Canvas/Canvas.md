# Canvas

`Canvas` renders a workflow graph in a pannable and zoomable surface. The host owns the graph. Node positions use logical coordinates, so `x` measures from inline start in both directions.

Import `Canvas`, `CanvasProps`, `CanvasSelection`, `CanvasViewport`, `CanvasConnection`, `CanvasHandle`, and `CanvasNodeState` from `@tensquads/ui/react`. Pass `graph` and a required accessible `label`. Canvas fills its container; give the container a height. Set `grid={false}` to hide the default dot grid. Use `children` for overlays such as a toolbar; overlay controls do not trigger canvas gestures.

`locale` defaults to `"en"` and selects generated accessible labels and announcements. Supply translated node titles, metadata, and branches in `graph`. Direction defaults to LTR for English and RTL for Arabic; pass `dir="ltr"` or `dir="rtl"` to override it. Canvas uses this direction rather than inheriting the document direction.

The viewport starts at `{ x: 0, y: 0, zoom: 1 }`. Pass `viewport` and `onViewportChange` to control it. When `viewport` is omitted, Canvas manages it internally, with an optional `defaultViewport` initial value. Zoom is limited to 50–200%. Drag the empty surface or use the wheel to pan. Hold Ctrl or ⌘ while scrolling to zoom at the pointer. With focus in the canvas, press `+`, `-`, or `0` to zoom.

`mode` defaults to `"select"`. In `mode="pan"`, dragging nodes or edges also pans, and pointer selection, movement, and connection are disabled. Keyboard selection remains available.

Click a node or edge to select it. Hold Shift to toggle an item in the selection. Click empty space to clear it. Pass `selection` and `onSelectionChange` to control selection; omit `selection` to let Canvas manage it. `CanvasSelection` contains node and edge ID arrays.

Pass `onNodeMove` to make nodes movable. Canvas reports one logical integer position per moved node and waits for the host to pass the updated graph back. If the pressed node is selected, the selected node group moves together. Without `onNodeMove`, nodes stay fixed. In select mode, drag a node; Escape cancels the current drag. Dragging a selected group keeps its selection and calls `onNodeMove` once per node with the same `details.event`, so a host can make it one undo step.

Pass `onConnect` to let users draw an edge from an output port to a node body or input port. Canvas reports `{ from, fromPort?, to }` with UI SDK change details and waits for the host to add the edge to `graph`. `fromPort` is present only for nodes with branches. Self-connections, connections into Start or out of End, and duplicate connections from the same output to the same target are refused. Escape cancels the connection and keeps the current selection. Without `onConnect`, output ports behave like part of the node. Use [Inspector connections fields](../Inspector/Inspector.md) for the keyboard path; Canvas itself has no keyboard connection control.

Pass `onDelete` to handle Delete or Backspace on a focused node or the canvas root. Canvas reports the current node and edge selection; the host removes selected items and edges attached to removed nodes. When the focused node is removed, focus goes to the node that takes its place, or to the canvas when no node is left.

A title that occurs once names its node option. Repeated titles receive ` (n)` in graph order, using Arabic-Indic digits in Arabic and skipping names already used by another node's title. The suffix is visually hidden; the visible title does not change.

The Canvas agent bridge exposes `select(nodes, edges?)`, `move(node, x, y)`, and `connect(from, to, fromPort?)` on `workflow-canvas`. Its snapshot state includes `nodes` (ID, unique title, kind, and coordinates) and `connections` (ID, source title, target title, and optional `fromPort`), in addition to `viewport`, `selected`, and `positions`. Snapshot `nodes[].title`, connection titles, and bridge labels use the unique names. Node arguments accept a node ID or a whole-word title, regardless of case and accents. A unique name such as `End (2)` resolves to one node. A shared title such as `End` is refused with an error naming the matching nodes and IDs. Selection ignores unknown IDs. Movement rounds logical positions and works in pan mode. Movement and connection return `false` when the host has no matching callback, their input is invalid, or the host cancels the change. When these actions return `false` without changing state, `agent.act()` fails with `ok: false` and a “changed nothing” error. An unchanged `select` can succeed with `result: false`. Check the resulting graph as well as `ok` for host-controlled changes. When `onDelete` is provided, Canvas also registers a `workflow-canvas-remove` action group with `remove()`, which deletes the current selection after a person approves. Select the steps and connections first with `select(nodes, edges)`. The `data-agent-confirm` sentence names the selected steps and counts the selected connections. `remove()` takes no arguments; passing any argument is refused. If selection changes during approval, removal either uses the approved selection or fails. `select`, `move`, and `connect` run without confirmation. The bridge reports change details with the source `agent` to host callbacks.

Use `ref` with `CanvasHandle` and call `getNodeSizes()` to read measured node sizes for `tidyLayout`. `pointAt(clientX, clientY)` returns the rounded logical graph position under a client point, or `null` outside the Canvas, on an overlay, or when another element is topmost there. Before a node is measured, its edge uses the shared width estimate (`DEFAULT_NODE_WIDTH`, `180` graph units).

```tsx
import { Canvas, type CanvasSelection } from "@tensquads/ui/react";
import type { WorkflowGraph } from "@tensquads/ui/schemas";
import { useState } from "react";

const initial: WorkflowGraph = {
	nodes: [
		{ id: "start", kind: "start", title: "Start", position: { x: 40, y: 80 } },
		{ id: "triage", kind: "agent", title: "Triage request", meta: "Support agent", position: { x: 280, y: 80 } },
		{ id: "end", kind: "end", title: "End", position: { x: 520, y: 80 } },
	],
	edges: [
		{ id: "start-triage", from: "start", to: "triage" },
		{ id: "triage-end", from: "triage", to: "end" },
	],
};

export function SupportFlow() {
	const [graph, setGraph] = useState(initial);
	const [selection, setSelection] = useState<CanvasSelection>({ nodes: [], edges: [] });

	return (
		<div style={{ blockSize: "20rem" }}>
			<Canvas
				graph={graph}
				label="Support workflow"
				selection={selection}
				onSelectionChange={setSelection}
				onNodeMove={(id, position) =>
					setGraph((current) => ({
						...current,
						nodes: current.nodes.map((node) => (node.id === id ? { ...node, position } : node)),
					}))
				}
			/>
		</div>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `graph` | `WorkflowGraph` | Yes | — | Nodes and edges. The type is on the [Node page](../Node/Node.md). |
| `label` | `string` | Yes | — | Accessible name of the canvas. |
| `viewport` | `CanvasViewport` | No | — | Pan and zoom (controlled). |
| `defaultViewport` | `CanvasViewport` | No | `{ x: 0, y: 0, zoom: 1 }` | Pan and zoom at first render. |
| `onViewportChange` | `(viewport: CanvasViewport, details: ChangeDetails) => void` | No | — | Called on pan and zoom. |
| `selection` | `CanvasSelection` | No | — | Selected IDs (controlled). |
| `onSelectionChange` | `(selection: CanvasSelection, details: ChangeDetails) => void` | No | — | Called when the selection changes. |
| `onNodeMove` | `(id: string, position: { x: number; y: number }, details: ChangeDetails) => void` | No | — | Makes nodes movable. The host updates the graph. |
| `onConnect` | `(connection: CanvasConnection, details: ChangeDetails) => void` | No | — | Lets users draw edges. The host adds the edge. |
| `onDelete` | `(selection: CanvasSelection, details: ChangeDetails) => void` | No | — | Handles Delete and Backspace. The host removes the items. |
| `grid` | `boolean` | No | `true` | Dot grid. |
| `mode` | `"select" \| "pan"` | No | `"select"` | In `pan`, dragging pans and pointer selection, movement and connection are off. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Generated labels and announcements. |
| `dir` | `"ltr" \| "rtl"` | No | — | Canvas direction. Defaults from `locale`. |
| `highlightPath` | `boolean` | No | — | Highlights the paths of the selected nodes. |
| `edgeActivity` | `Record<string, number>` | No | — | Calls per minute by edge ID; positive values show travelling dots. |
| `nodeStates` | `Record<string, CanvasNodeState>` | No | — | State by node ID: `idle`, `running`, `done`, `needs-you` or `failed`. |
| `paused` | `boolean` | No | — | Stops the flow motion. |
| `children` | `ReactNode` | No | — | Overlays, such as a toolbar. |
| `ref` | `Ref<CanvasHandle>` | No | — | Handle for measuring. |

`ChangeDetails` comes from `@ui-sdk/core`. Other `<div>` props are forwarded.

### CanvasViewport

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `x` | `number` | Yes | Pan from the inline start. |
| `y` | `number` | Yes | Pan from the top. |
| `zoom` | `number` | Yes | Zoom factor, limited to 0.5 to 2. |

### CanvasSelection

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `nodes` | `string[]` | Yes | Selected node IDs. |
| `edges` | `string[]` | Yes | Selected edge IDs. |

### CanvasConnection

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `from` | `string` | Yes | Source node ID. |
| `fromPort` | `number` | No | Output port, only for nodes with branches. |
| `to` | `string` | Yes | Target node ID. |

### CanvasHandle

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `getNodeSizes` | `() => Record<string, NodeSize>` | Yes | Measured node sizes for `tidyLayout`. |
| `pointAt` | `(clientX: number, clientY: number) => { x: number; y: number } \| null` | Yes | Graph position under a client point, or `null`. |

## Motion

Layout changes move nodes with `--ts-spring-gentle`. Camera changes use `--ts-spring-smooth`. Direct dragging and panning track the pointer. A target port pulses with `--ts-spring-bouncy` when a connection reaches it. Reduced motion skips travel and the port pulse.

### Flow motion

Pass the optional flow props to show live execution on the workflow canvas. When these props are omitted, Canvas output does not change.

- `highlightPath`: pass `true` to highlight the selected nodes' full paths (everything upstream and everything they call) in the info token colour while dimming unrelated steps and edges. Unrelated nodes use neutral surfaces and borders, with lower opacity only on decorative icons and ports. Their titles, metadata and branch labels retain full opacity and AA text contrast. With no selected nodes, nothing is highlighted or dimmed.
- `edgeActivity`: a record mapping edge IDs to calls per minute from the host. Positive, finite values show travelling dots along the edge path in the flow direction (mirrored in RTL): below 10 calls/min shows 1 dot (3 s cycle), 10–29 shows 2 dots (2.4 s), and 30 or more shows 3 dots (1.8 s). Dots follow the edge while its nodes are dragged.
- `nodeStates`: a record mapping node IDs to `"idle" | "running" | "done" | "needs-you" | "failed"`. Nodes with `"needs-you"` stay undimmed and show a warning ring while unpaused. A visible `Needs you` (`بانتظارك` in Arabic) badge is part of the node option's accessible name. Other state values are exposed through `data-state` without additional state visuals.
- `paused`: set to `true` to place dots at static positions and show neutral dashed edges and neutral node rings. Path highlighting and dimming clear while paused; selection and Needs you badges remain.

Under `prefers-reduced-motion: reduce`, travelling dots stop at static positions along their edges and path transitions switch immediately.

## Keyboard

The nodes are options in a multi-select listbox, the role for a group of items people move through and select. Each option is named by its card and described by its outgoing connections. Tab enters on the first selected node, or the first node, and leaves the group on the next Tab. Arrow keys move focus to the nearest node in that screen direction; Home and End move to the first and last node. Enter or Space selects the focused node, and Shift+Enter or Shift+Space toggles it. Escape clears the selection. Focused nodes outside the viewport are brought into view.

With `onNodeMove` in select mode, Shift+arrow moves the focused node or its selected group by 20 graph units in the arrow's screen direction. Zoom scales the visible distance. Focus stays on the node.

Canvas is used without an OpenUI definition because it is interactive application chrome, not streamed content.

## Credits

Live flow motion takes inspiration from [UI Stacks](https://github.com/nazmijavier/uistacks) (MIT; Agent map idea only, no code copied).
