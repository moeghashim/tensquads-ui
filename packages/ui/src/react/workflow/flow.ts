import type { WorkflowGraph } from "../../schemas/workflow.js";

export type CanvasNodeState = "idle" | "running" | "done" | "needs-you" | "failed";

export type FlowPath = {
	nodes: Set<string>;
	edges: Set<string>;
};

export function traceWorkflowPath(graph: WorkflowGraph, seedNodeIds: readonly string[]): FlowPath {
	const nodeSet = new Set(graph.nodes.map((node) => node.id));
	const seeds = seedNodeIds.filter((id) => nodeSet.has(id));
	if (!seeds.length) return { nodes: new Set(), edges: new Set() };

	const incoming = new Map<string, typeof graph.edges>();
	const outgoing = new Map<string, typeof graph.edges>();
	for (const edge of graph.edges) {
		if (!nodeSet.has(edge.from) || !nodeSet.has(edge.to)) continue;
		const outList = outgoing.get(edge.from);
		if (outList) outList.push(edge);
		else outgoing.set(edge.from, [edge]);
		const inList = incoming.get(edge.to);
		if (inList) inList.push(edge);
		else incoming.set(edge.to, [edge]);
	}

	const highlightedNodes = new Set<string>(seeds);
	const highlightedEdges = new Set<string>();

	const upQueue = [...seeds];
	const upVisited = new Set<string>(seeds);
	while (upQueue.length) {
		const id = upQueue.shift();
		if (!id) continue;
		for (const edge of incoming.get(id) ?? []) {
			highlightedEdges.add(edge.id);
			highlightedNodes.add(edge.from);
			if (!upVisited.has(edge.from)) {
				upVisited.add(edge.from);
				upQueue.push(edge.from);
			}
		}
	}

	const downQueue = [...seeds];
	const downVisited = new Set<string>(seeds);
	while (downQueue.length) {
		const id = downQueue.shift();
		if (!id) continue;
		for (const edge of outgoing.get(id) ?? []) {
			highlightedEdges.add(edge.id);
			highlightedNodes.add(edge.to);
			if (!downVisited.has(edge.to)) {
				downVisited.add(edge.to);
				downQueue.push(edge.to);
			}
		}
	}

	return { nodes: highlightedNodes, edges: highlightedEdges };
}

export function resolveFlowPath(
	graph: WorkflowGraph,
	highlightPath: boolean | readonly string[] | undefined,
	selectedNodeIds: readonly string[],
): FlowPath | null {
	if (!highlightPath) return null;
	if (highlightPath === true) {
		const traced = traceWorkflowPath(graph, selectedNodeIds);
		return traced.nodes.size > 0 ? traced : null;
	}
	const valid = new Set(graph.nodes.map((node) => node.id));
	const nodes = new Set(highlightPath.filter((id) => valid.has(id)));
	if (!nodes.size) return null;
	const edges = new Set(
		graph.edges.filter((edge) => nodes.has(edge.from) && nodes.has(edge.to)).map((edge) => edge.id),
	);
	return { nodes, edges };
}

export function flowDotCount(callsPerMinute: number | undefined): number {
	if (callsPerMinute === undefined || !Number.isFinite(callsPerMinute) || callsPerMinute <= 0) return 0;
	if (callsPerMinute < 10) return 1;
	if (callsPerMinute < 30) return 2;
	return 3;
}

export function flowDotDurationSeconds(callsPerMinute: number): number {
	if (callsPerMinute >= 30) return 1.8;
	if (callsPerMinute >= 10) return 2.4;
	return 3;
}

export function flowDotStaticOffset(index: number, count: number): number {
	return Math.round(((index + 1) / (count + 1)) * 100);
}
