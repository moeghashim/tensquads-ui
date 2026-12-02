import { describe, expect, it } from "vitest";
import type { WorkflowGraph } from "../../schemas/workflow.js";
import { flowDotCount, flowDotStaticOffset, resolveFlowPath, traceWorkflowPath } from "./flow.js";

const branchingGraph: WorkflowGraph = {
	nodes: [
		{ id: "start", kind: "start", title: "Start", position: { x: 0, y: 100 } },
		{
			id: "classify",
			kind: "classify",
			title: "Classify",
			position: { x: 200, y: 100 },
			branches: ["Refund", "FAQ", "Approval"],
		},
		{ id: "refund", kind: "agent", title: "Refund", position: { x: 400, y: 0 } },
		{ id: "faq", kind: "agent", title: "FAQ", position: { x: 400, y: 100 } },
		{ id: "approval", kind: "user-approval", title: "Approval", position: { x: 400, y: 200 } },
		{ id: "end", kind: "end", title: "End", position: { x: 600, y: 100 } },
	],
	edges: [
		{ id: "e-sc", from: "start", to: "classify" },
		{ id: "e-cr", from: "classify", fromPort: 0, to: "refund" },
		{ id: "e-cf", from: "classify", fromPort: 1, to: "faq" },
		{ id: "e-ca", from: "classify", fromPort: 2, to: "approval" },
		{ id: "e-re", from: "refund", to: "end" },
		{ id: "e-fe", from: "faq", to: "end" },
		{ id: "e-ae", from: "approval", to: "end" },
	],
};

describe("workflow flow helpers", () => {
	it("traces upstream and downstream nodes and edges from a selected node", () => {
		const path = traceWorkflowPath(branchingGraph, ["refund"]);
		expect([...path.nodes].sort()).toEqual(["classify", "end", "refund", "start"]);
		expect([...path.edges].sort()).toEqual(["e-cr", "e-re", "e-sc"]);
	});

	it("handles cycles without looping infinitely", () => {
		const cyclic: WorkflowGraph = {
			nodes: [
				{ id: "a", kind: "agent", title: "A", position: { x: 0, y: 0 } },
				{ id: "b", kind: "agent", title: "B", position: { x: 200, y: 0 } },
				{ id: "c", kind: "agent", title: "C", position: { x: 400, y: 0 } },
			],
			edges: [
				{ id: "ab", from: "a", to: "b" },
				{ id: "ba", from: "b", to: "a" },
				{ id: "bc", from: "b", to: "c" },
			],
		};
		const path = traceWorkflowPath(cyclic, ["a"]);
		expect([...path.nodes].sort()).toEqual(["a", "b", "c"]);
		expect([...path.edges].sort()).toEqual(["ab", "ba", "bc"]);
	});

	it("resolves selection paths and returns null when disabled or empty", () => {
		expect(resolveFlowPath(branchingGraph, undefined, ["refund"])).toBeNull();
		expect(resolveFlowPath(branchingGraph, false, ["refund"])).toBeNull();
		expect(resolveFlowPath(branchingGraph, true, [])).toBeNull();
		expect(resolveFlowPath(branchingGraph, true, ["missing"])).toBeNull();
		const path = resolveFlowPath(branchingGraph, true, ["refund"]);
		expect([...(path?.nodes ?? [])].sort()).toEqual(["classify", "end", "refund", "start"]);
		expect([...(path?.edges ?? [])].sort()).toEqual(["e-cr", "e-re", "e-sc"]);
	});

	it("maps calls per minute to dot counts and static offsets", () => {
		expect(flowDotCount(undefined)).toBe(0);
		expect(flowDotCount(0)).toBe(0);
		expect(flowDotCount(-5)).toBe(0);
		expect(flowDotCount(Number.NaN)).toBe(0);
		expect(flowDotCount(4)).toBe(1);
		expect(flowDotCount(15)).toBe(2);
		expect(flowDotCount(42)).toBe(3);
		expect(flowDotStaticOffset(0, 1)).toBe(50);
		expect([flowDotStaticOffset(0, 2), flowDotStaticOffset(1, 2)]).toEqual([33, 67]);
	});
});
