# MiniMap

`MiniMap` shows the shape of a workflow that is larger than the visible Canvas. The map shows family-tinted node rectangles and a mask for the current viewport.

```tsx
import { Canvas, MiniMap } from "@tensquads/ui/react";
import { useState } from "react";

export function LargeWorkflow() {
	const [selection, setSelection] = useState<{ nodes: string[]; edges: string[] }>({ nodes: [], edges: [] });
	return (
		<div style={{ blockSize: "20rem", maxInlineSize: "30rem" }}>
			<Canvas
				label="Support workflow"
				graph={{
					nodes: [
						{ id: "start", kind: "start", title: "Start", position: { x: 0, y: 0 } },
						{ id: "triage", kind: "agent", title: "Triage", position: { x: 260, y: 0 } },
						{ id: "end", kind: "end", title: "End", position: { x: 520, y: 0 } },
					],
					edges: [
						{ id: "e1", from: "start", to: "triage" },
						{ id: "e2", from: "triage", to: "end" },
					],
				}}
				selection={selection}
				onSelectionChange={setSelection}
			>
				<MiniMap placement="start" />
			</Canvas>
		</div>
	);
}
```

Render it as a child of `Canvas`. Use `placement="start"` to put it at the bottom inline start. It defaults to `"end"`. Both corners follow the Canvas direction. Empty graphs and graphs whose dimensions fit at the current zoom hide the map.

Click a point in the map to center the Canvas there, or drag the viewport mask to pan. Tab to the Minimap region and use the arrow keys to pan by 10 percent of the visible width or height. Canvas reports these changes through its usual `onViewportChange` callback.

MiniMap is without an OpenUI definition because it controls an application-owned Canvas.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `placement` | `"end" \| "start"` | No | `"end"` | Bottom corner where the map sits; it follows the Canvas direction. |
