# Inspector

`Inspector` is a panel for editing the selected workflow node. It does not position itself. The host floats it at the inline end of the canvas, aligned at the top with the Palette.

Follow the [builder layout rules](../../../../../DESIGN.md#46-builder) for panel gutters and offsets.

Import `Inspector`, `InspectorProps`, `InspectorField`, and `InspectorAction` from `@tensquads/ui/react`. Set `title`, `description`, and `fields`. Fields support text, select, switch, longtext, chips, and connections. Each field has a stable `id` and a host-provided `label`. Select, text, longtext, switch, and connections are controlled by the host. Select callbacks receive the next string; connections callbacks receive the selected target ids. Text and longtext accept an optional placeholder. Longtext fields can include labeled icon actions with `id`, `icon`, and `onPress`. Chips may provide `onAdd` and `onRemove`. With `onRemove`, each chip has its own remove button; the chip itself is not a button. Item ids must be unique.

Connections use a multiple Select as the keyboard path for connecting nodes. A node with branches has one connections field for each branch. The host offers only targets that can be connected: no self-connection, Start nodes, or connections from End nodes. The host maps changes to its edges. `onValueChange` receives every connected id in the order of `targets`; connected ids that are not in `targets` stay at the end.

Use `onDuplicate` and `onDelete` to show the corresponding head actions. The Delete button carries `data-agent-confirm` naming `title` in the selected locale so the UI SDK agent bridge requires a person's confirmation before deleting a step. `locale` selects the built-in labels in English or Arabic; it does not translate field labels. The default footer shows More when `onMore` is supplied and Evaluate when `onEvaluate` is supplied. It is hidden when neither callback is supplied. `footer` replaces that footer. Set `footer={null}` to hide it.

## Keyboard

Text and longtext use standard text editing, including IME composition. Tab moves between fields and actions. Select uses arrow keys and Enter to choose; connections keep the list open for multiple choices and Escape closes it. Switch toggles with Space. A remove button removes its chip; focus then goes to the next chip, the last chip, or the add button. Icon actions and footer buttons activate with Enter or Space. Focused icon actions show their tooltip.

Inspector is used without an OpenUI definition because it is interactive application chrome that edits host-owned workflow state (D30).

## Pattern: connections and footer actions

To show incoming and outgoing edges (`From` and `To` rows), a multi-select connect control per output port, and Duplicate/Delete actions in the panel footer without changing the `Inspector` API, wrap `Inspector` and pass a custom `footer`. The example takes a host-provided `nameOf` function so connection options remain distinct after title edits. For the localized implementation and naming helper, see the [workflow builder template](../../../../../templates/workflow-builder/README.md#accessibility) and its `StepInspector.tsx` file:

```tsx
import { Icon } from "@tensquads/ui/icons";
import { Button, Inspector, type InspectorField, kindLabel } from "@tensquads/ui/react";
import { WORKFLOW_KIND_ICON, type WorkflowGraph, type WorkflowNode } from "@tensquads/ui/schemas";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger } from "@ui-sdk/react/select";

export function NodeInspector({
	node,
	graph,
	nameOf,
	fields,
	onConnections,
	onDuplicate,
	onDelete,
}: {
	node: WorkflowNode;
	graph: WorkflowGraph;
	nameOf: (node: WorkflowNode) => string;
	fields: InspectorField[];
	onConnections: (port: number | undefined, targets: string[]) => void;
	onDuplicate: () => void;
	onDelete: () => void;
}) {
	const byId = new Map(graph.nodes.map((step) => [step.id, step]));
	const links = graph.edges.flatMap((edge) => {
		const from = byId.get(edge.from);
		const to = byId.get(edge.to);
		if (!from || !to || (from.id !== node.id && to.id !== node.id)) return [];
		const direction = from.id === node.id ? "To" : "From";
		const peer = from.id === node.id ? to : from;
		const label = from.branches?.[edge.fromPort ?? 0] ?? "output";
		return [{ id: edge.id, text: `${direction} ${nameOf(peer)}`, label }];
	});
	const targets = graph.nodes
		.filter((step) => step.id !== node.id && step.kind !== "start")
		.map((step) => ({ value: step.id, label: nameOf(step) }));
	const ports =
		node.kind === "end"
			? []
			: (node.branches?.map((label, port) => ({ label, port })) ?? [{ label: "", port: undefined }]);

	return (
		<div className="builder-step-inspector">
			<span className="builder-inspector-icon" data-kind={node.kind}>
				<Icon name={WORKFLOW_KIND_ICON[node.kind]} />
			</span>
			<Inspector
				title={nameOf(node)}
				description={`${kindLabel(node.kind, "en")} · selected`}
				fields={fields}
				footer={
					<>
						<section className="builder-connections" aria-label="Connections">
							<h3>Connections</h3>
							{links.length > 0 && (
								<ul>
									{links.map((link) => (
										<li key={link.id}>
											<span>{link.text}</span>
											<span>{link.label}</span>
										</li>
									))}
								</ul>
							)}
							{ports.map(({ label, port }) => {
								const prompt = label ? `+ Connect to a step · ${label}` : "+ Connect to a step";
								return (
									<Select
										key={port ?? "output"}
										multiple
										items={targets}
										value={graph.edges
											.filter((edge) => edge.from === node.id && edge.fromPort === port)
											.map((edge) => edge.to)}
										disabled={targets.length === 0}
										onValueChange={(ids) => onConnections(port, ids)}
									>
										<SelectTrigger
											aria-label={prompt}
											className="ts-button ts-button--ghost ts-button--sm builder-connect-trigger"
										>
											<span>{prompt}</span>
											<Icon name="chevron" size={14} />
										</SelectTrigger>
										<SelectContent className="ts-inspector__select-content">
											{targets.map((target) => (
												<SelectItem key={target.value} value={target.value}>
													{target.label}
													<SelectItemIndicator>
														<Icon name="check" size={14} />
													</SelectItemIndicator>
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								);
							})}
						</section>
						<div className="builder-inspector-actions">
							<Button size="sm" variant="soft" onClick={onDuplicate}>
								Duplicate step <kbd>⌘D</kbd>
							</Button>
							<Button
								className="builder-delete"
								size="sm"
								variant="danger"
								onClick={onDelete}
								data-agent-confirm={`Delete the step “${nameOf(node)}” and its connections?`}
							>
								Delete step <kbd>⌫</kbd>
							</Button>
						</div>
					</>
				}
			/>
		</div>
	);
}
```
