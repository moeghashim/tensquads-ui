"use client";

import {
	type ChangeDetails,
	type ConnectDraft,
	createChange,
	createConnect,
	createController,
	createFocusRecovery,
	createMove,
	createRovingFocus,
	createSelection,
	createViewport,
	css,
	definePrimitive,
	direct,
	dispatch,
	live,
	type MoveDraft,
	type MovePoint,
	spatialMove,
} from "@ui-sdk/core";
import { createParts, type PartProps } from "@ui-sdk/react/primitive";
import type { ReactNode, Ref } from "react";
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { WorkflowGraph } from "../../schemas/workflow.js";
import { Badge } from "../Badge/Badge.js";
import { Node } from "../Node/Node.js";
import { CanvasContext, type CanvasPan } from "../workflow/canvas-context.js";
import { canConnect } from "../workflow/connect.js";
import {
	type CanvasNodeState,
	flowDotCount,
	flowDotDurationSeconds,
	flowDotStaticOffset,
	resolveFlowPath,
} from "../workflow/flow.js";
import { edgePath, portPosition } from "../workflow/geometry.js";
import { connectionsLabel, hiddenKind, kindLabel } from "../workflow/labels.js";
import { DEFAULT_NODE_WIDTH, type NodeSize } from "../workflow/tidy.js";
import { type CanvasViewport, toLogical, toPhysical } from "../workflow/viewport.js";

export type { CanvasNodeState } from "../workflow/flow.js";
export type { CanvasViewport } from "../workflow/viewport.js";
export type CanvasSelection = { nodes: string[]; edges: string[] };
export type CanvasConnection = { from: string; fromPort?: number; to: string };
export type CanvasHandle = {
	getNodeSizes(): Record<string, NodeSize>;
	pointAt(clientX: number, clientY: number): { x: number; y: number } | null;
};
export type CanvasProps = Omit<
	PartProps<"div">,
	"children" | "dir" | "defaultViewport" | "viewport" | "onViewportChange" | "ref"
> & {
	graph: WorkflowGraph;
	label: string;
	viewport?: CanvasViewport;
	defaultViewport?: CanvasViewport;
	onViewportChange?: (viewport: CanvasViewport, details: ChangeDetails) => void;
	selection?: CanvasSelection;
	onSelectionChange?: (selection: CanvasSelection, details: ChangeDetails) => void;
	onNodeMove?: (id: string, position: { x: number; y: number }, details: ChangeDetails) => void;
	onConnect?: (connection: CanvasConnection, details: ChangeDetails) => void;
	onDelete?: (selection: CanvasSelection, details: ChangeDetails) => void;
	grid?: boolean;
	mode?: "select" | "pan";
	locale?: "en" | "ar";
	dir?: "ltr" | "rtl";
	highlightPath?: boolean;
	edgeActivity?: Record<string, number>;
	nodeStates?: Record<string, CanvasNodeState>;
	paused?: boolean;
	children?: ReactNode;
	ref?: Ref<CanvasHandle>;
};

type CanvasSnapshotNode = { id: string; title: string; kind: string; x: number; y: number };
type CanvasSnapshotConnection = { id: string; from: string; to: string; fromPort?: number };
type CanvasState = {
	viewport: CanvasViewport;
	selected: string[];
	focused: string | null;
	positions: Record<string, MovePoint>;
	nodes: CanvasSnapshotNode[];
	connections: CanvasSnapshotConnection[];
	moving: MoveDraft | null;
	connecting: ConnectDraft | null;
};
type CanvasController = {
	pointAt(clientX: number, clientY: number): { x: number; y: number } | null;
	pan: CanvasPan;
};
type CanvasOptions = {
	controller?: ReturnType<typeof createController<CanvasController>>;
	viewport?: CanvasViewport;
	defaultViewport?: CanvasViewport;
	onViewportChange?: CanvasProps["onViewportChange"];
	selected?: string[];
	onSelectedChange?: (selection: string[], details: ChangeDetails) => void;
	positions?: Record<string, MovePoint>;
	onPositionsChange?: (positions: Record<string, MovePoint>, details: ChangeDetails) => void;
	nodes?: CanvasSnapshotNode[];
	connections?: CanvasSnapshotConnection[];
	titles?: Record<string, string>;
	movable?: boolean;
	mode?: string;
	locale?: "en" | "ar";
	direction?: "ltr" | "rtl";
	graph?: WorkflowGraph;
	onConnect?: CanvasProps["onConnect"];
	onDelete?: CanvasProps["onDelete"];
};

const canvas = definePrimitive({
	name: "workflow-canvas",
	options: {
		controller: "value",
		viewport: "value",
		defaultViewport: "value",
		onViewportChange: "callback",
		selected: "value",
		onSelectedChange: "callback",
		positions: "value",
		onPositionsChange: "callback",
		nodes: "value",
		connections: "value",
		titles: "value",
		movable: "boolean",
		mode: "string",
		locale: "string",
		direction: "string",
		onConnect: "callback",
		onDelete: "callback",
		graph: "value",
	},
	controlled: ["viewport", "selected", "positions", "nodes", "connections"],
	live: ["viewport", "moving", "connecting", "positions"],
	state: (options: CanvasOptions): CanvasState => ({
		viewport: options.viewport ?? options.defaultViewport ?? { x: 0, y: 0, zoom: 1 },
		selected: options.selected ?? [],
		positions: options.positions ?? {},
		nodes: options.nodes ?? [],
		connections: options.connections ?? [],
		moving: null,
		connecting: null,
		focused: null,
	}),
	sync: (options: CanvasOptions) => ({
		...(options.viewport === undefined ? {} : { viewport: options.viewport }),
		...(options.selected === undefined ? {} : { selected: options.selected }),
		...(options.positions === undefined ? {} : { positions: options.positions }),
		...(options.nodes === undefined ? {} : { nodes: options.nodes }),
		...(options.connections === undefined ? {} : { connections: options.connections }),
	}),
	api: (context) => {
		const change = createChange(context);
		let fromPort: number | undefined;
		let fromWidth = DEFAULT_NODE_WIDTH;
		let pointerPoint = { x: 0, y: 0 };
		const nodeOf = (id: string) => context.options().graph?.nodes.find((node) => node.id === id);
		// Measure in screen pixels so zoom and RTL don't change the capture radius.
		// A direct hit on the topmost card takes precedence over nearby ports.
		const targetUnderPointer = (from: string) => {
			const graph = context.options().graph;
			if (!graph) return null;
			const { x, y } = pointerPoint;
			let nearest: string | null = null;
			let radius = 24;
			for (const { id } of [...graph.nodes].reverse()) {
				const element = context.element("node", id);
				if (!element) continue;
				const box = element.getBoundingClientRect();
				if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
					return canConnect(graph, from, fromPort, id) ? id : null;
				const port = element.querySelector('[data-port="in"]')?.getBoundingClientRect();
				if (!port?.width || !port.height) continue;
				const distance = Math.hypot(x - port.left - port.width / 2, y - port.top - port.height / 2);
				if (distance < radius && canConnect(graph, from, fromPort, id)) {
					radius = distance;
					nearest = id;
				}
			}
			return nearest;
		};
		const connectStore = {
			...context.store,
			set: (patch: Partial<CanvasState>, delivered?: boolean) => {
				const draft = patch.connecting;
				context.store.set(
					draft && !draft.keyboard && context.store.get().connecting
						? { ...patch, connecting: { ...draft, to: targetUnderPointer(draft.from) } }
						: patch,
					delivered,
				);
			},
		};
		const connecting = createConnect(
			{ store: connectStore, onDestroy: context.onDestroy, parts: context.parts },
			{
				slot: "node",
				draft: "connecting",
				canConnect: (from, to) => {
					const graph = context.options().graph;
					return !!graph && canConnect(graph, from, fromPort, to);
				},
				point: (x, y) => {
					pointerPoint = { x, y };
					return toGraph(x, y);
				},
				radius: () => 0,
				label: (id) => context.options().titles?.[id] ?? id,
				message: (message, label) =>
					message.type === "connect"
						? context.options().locale === "ar"
							? `تم ربط ${label(message.from)} بـ ${label(message.to)}.`
							: `Connected ${label(message.from)} to ${label(message.to)}.`
						: message.type === "start"
							? context.options().locale === "ar"
								? `جارٍ الربط من ${label(message.from)}.`
								: `Connecting from ${label(message.from)}.`
							: message.type === "target"
								? context.options().locale === "ar"
									? `إلى ${label(message.to)}.`
									: `To ${label(message.to)}.`
								: context.options().locale === "ar"
									? "تم الإلغاء."
									: "Canceled.",
				connect: (from, to, details) => {
					const value: CanvasConnection = { from, ...(fromPort === undefined ? {} : { fromPort }), to };
					// dispatch reports an action with standard UI SDK details; this callback has no state key.
					return !dispatch(context, "onConnect", value, details);
				},
			},
		);
		const selection = createSelection(context, {
			key: "selected",
			multiple: () => true,
			set: (value, details) => change("selected", value, details),
			order: () => [],
		});
		// Positions are logical; createMove moves them physically. In RTL the two mirror each other. `+ 0` drops -0.
		const mirror = (positions: Record<string, MovePoint>) =>
			rtl()
				? Object.fromEntries(Object.entries(positions).map(([id, { x, y }]) => [id, { x: -x + 0, y }]))
				: positions;
		const groupFor = (id: string) => {
			const { selected } = context.store.get();
			return selected.includes(`node:${id}`)
				? selected.filter((key) => key.startsWith("node:")).map((key) => key.slice(5))
				: [id];
		};
		const physicalStore = {
			...context.store,
			get: () => {
				const state = context.store.get();
				return { ...state, positions: mirror(state.positions) };
			},
		};
		// Controlled props may arrive after the SDK clears its live drag draft.
		// Keep the committed gesture instant, including the final inset update.
		let directPositions: CanvasState["positions"] | undefined;
		let directViewport: CanvasViewport | undefined;
		const moving = createMove(
			{ store: physicalStore, onDestroy: context.onDestroy },
			{
				key: "positions",
				draft: "moving",
				set: (positions, details) => {
					directPositions = mirror(positions);
					return change("positions", directPositions, details);
				},
				step: () => 1,
				scale: () => context.store.get().viewport.zoom,
				disabled: () => !context.options().movable || context.options().mode === "pan",
				group: groupFor,
				label: (id) => context.options().titles?.[id] ?? id,
				message: ({ keys, label, at }) => {
					if (keys.length > 1) {
						return context.options().locale === "ar"
							? `العقد المنقولة: ${keys.length}.`
							: `${keys.length} nodes moved.`;
					}
					const x = rtl() ? -at.x + 0 : at.x;
					return context.options().locale === "ar"
						? `موضع ${label} الآن ${x}، ${at.y}.`
						: `${label} moved to ${x}, ${at.y}.`;
				},
			},
		);
		const roving = createRovingFocus(context, {
			slot: "node",
			key: "focused",
			preferred: (item) => context.store.get().selected.includes(`node:${item.key}`),
			claims: (state, item) =>
				state.selected.some((key) => key.startsWith("node:")) ? state.selected.includes(`node:${item.key}`) : true,
			move: spatialMove(),
		});
		let pointerDown: { x: number; y: number } | null = null;
		let pressHandled = false;
		const rtl = () => context.options().direction === "rtl";
		const width = () => context.element("root")?.getBoundingClientRect().width ?? 0;
		// The state is logical in both directions. createViewport measures from the left, so it gets a physical view of it.
		const store = {
			...context.store,
			get: () => {
				const state = context.store.get();
				return { ...state, viewport: toPhysical(state.viewport, width(), rtl()) };
			},
		};
		const viewport = createViewport(
			{ store, onDestroy: context.onDestroy },
			{
				key: "viewport",
				surface: () => context.element("root"),
				minZoom: () => 0.5,
				maxZoom: () => 2,
				message: (zoom) =>
					context.options().locale === "ar"
						? `التكبير ${Math.round(zoom * 100)}%`
						: `Zoom ${Math.round(zoom * 100)}%`,
				set: (value, details) => {
					const next = toLogical(value, width(), rtl());
					directViewport = details.reason === "imperative" || details.reason === "zoom-key" ? undefined : next;
					return change("viewport", next, details);
				},
			},
		);
		const toGraph = (clientX: number, clientY: number) => {
			const point = viewport.toCanvas(clientX, clientY);
			return { x: rtl() ? -point.x + 0 : point.x, y: point.y };
		};
		const pointAt = (clientX: number, clientY: number) => {
			const root = context.element("root");
			const hit = root?.ownerDocument.elementFromPoint(clientX, clientY);
			if (!root || !hit || !root.contains(hit) || hit.closest("[data-canvas-overlay]")) return null;
			const { x, y } = toGraph(clientX, clientY);
			return { x: Math.round(x) + 0, y: Math.round(y) + 0 };
		};
		// What an agent can call. Its arguments come from a model, so each one is checked. Every change goes through the
		// same callback as a person's, which can cancel it.
		const resolveNodeId = (ref: string) => {
			const graph = context.options().graph;
			if (!graph) return null;
			const resolved = resolveCanvasNode(ref, graph, context.options().titles);
			if (resolved.status === "ambiguous") throw new Error(ambiguousNodeError(ref, resolved.matches));
			return resolved.status === "ok" ? resolved.id : null;
		};
		const select = (nodes: string[], edges: string[] = []) => {
			const graph = context.options().graph;
			if (!graph || !Array.isArray(nodes) || !Array.isArray(edges)) return false;
			const resolvedNodes: string[] = [];
			for (const ref of nodes) {
				const id = resolveNodeId(ref);
				if (id) resolvedNodes.push(id);
			}
			return change("selected", fromCanvasSelection(inGraph({ nodes: resolvedNodes, edges }, graph)), {
				reason: "imperative",
			});
		};
		const move = (ref: string, x: number, y: number) => {
			const id = resolveNodeId(ref);
			if (!context.options().movable || !id || !nodeOf(id) || !Number.isFinite(x) || !Number.isFinite(y))
				return false;
			const position = { x: Math.round(x) + 0, y: Math.round(y) + 0 };
			return change("positions", { ...context.store.get().positions, [id]: position }, { reason: "imperative" });
		};
		const connect = (fromRef: string, toRef: string, port?: number) => {
			const graph = context.options().graph;
			const from = resolveNodeId(fromRef);
			const to = resolveNodeId(toRef);
			if (!from || !to) return false;
			const branches = nodeOf(from)?.branches;
			const portFits = branches
				? port !== undefined && Number.isInteger(port) && port >= 0 && port < branches.length
				: port === undefined;
			if (!graph || !context.options().onConnect || !portFits || !canConnect(graph, from, port, to)) return false;
			const value: CanvasConnection = { from, ...(port === undefined ? {} : { fromPort: port }), to };
			return !dispatch(context, "onConnect", value, { reason: "imperative" });
		};
		const deleteSelection = (event: KeyboardEvent) => {
			const { graph, onDelete } = context.options();
			const { selected, moving: dragged, connecting: drawn } = context.store.get();
			if (!graph || !onDelete || !selected.length || dragged || drawn) return;
			if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
			event.preventDefault();
			dispatch(context, "onDelete", toCanvasSelection(selected, graph), { reason: "delete-key", event });
		};
		// A removed node that held focus passes it to the node that takes its place, or to the canvas.
		const recovery = createFocusRecovery<{ index: number }>({
			fallback: ({ props }) => {
				const items = roving.items();
				return (items[props.index] ?? items.at(-1))?.el ?? context.element("root");
			},
		});
		return {
			directCamera: (view: CanvasViewport) =>
				directViewport?.x === view.x && directViewport.y === view.y && directViewport.zoom === view.zoom,
			directLayout: ({ moving, positions }: CanvasState) =>
				Boolean(
					moving ||
						(directPositions &&
							Object.entries(positions).every(([id, point]) => {
								const target = directPositions?.[id];
								return target?.x === point.x && target.y === point.y;
							})),
				),
			pointAt,
			// Where the node goes, not where it is on screen: a camera or a node still in motion would pan too far.
			placeOf: (el: HTMLElement) => {
				const x = Number.parseFloat(el.style.insetInlineStart) || 0;
				const y = Number.parseFloat(el.style.insetBlockStart) || 0;
				const left = rtl() ? -x - el.offsetWidth : x;
				return { left, top: y, right: left + el.offsetWidth, bottom: y + el.offsetHeight };
			},
			pan: (value: CanvasViewport, reason: "drag" | "imperative", event: Event) => {
				viewport.setViewport(toPhysical(value, width(), rtl()), { reason, event });
			},
			select,
			move,
			connect,
			deleteSelection,
			recovery,
			moving,
			connecting,
			connectable: () => !!context.options().onConnect,
			connectionPath: (draft: ConnectDraft | null) => {
				const from = draft && nodeOf(draft.from);
				if (!from) return undefined;
				const to = draft.to === null ? undefined : nodeOf(draft.to);
				const start = portPosition(from, { out: fromPort ?? 0 }, fromWidth);
				const end = to ? portPosition(to, "in", DEFAULT_NODE_WIDTH) : draft;
				// The free end pulls both handles outward as the wire stretches.
				// Once captured, match the resting edge exactly.
				if (to) return edgePath(start.x, start.y, end.x, end.y);
				const reach = Math.min(180, Math.hypot(end.x - start.x, end.y - start.y) * 0.45);
				return `M${start.x},${start.y} C${start.x + reach},${start.y} ${end.x - reach},${end.y} ${end.x},${end.y}`;
			},
			moveEnabled: () => !!context.options().movable && context.options().mode !== "pan",
			isMoving: () => context.store.get().moving !== null,
			groupFor,
			viewport,
			roving,
			rtl,
			selection,
			isPan: () => context.options().mode === "pan",
			pointerDown: (value: { x: number; y: number } | null) => (pointerDown = value),
			nodePointerDown: (event: PointerEvent, key: string, el: HTMLElement) => {
				pressHandled = false;
				if (event.button !== 0) return;
				const output =
					event.target instanceof Element ? event.target.closest<HTMLElement>('[data-port="out"]') : null;
				if (output && context.options().onConnect && context.options().mode !== "pan") {
					// The click that ends this gesture selects nothing.
					pressHandled = true;
					fromPort = nodeOf(key)?.branches ? Number(output.dataset.portIndex ?? 0) : undefined;
					fromWidth = el.offsetWidth;
					connecting.pointerdown(event, key, el);
					return;
				}
				if (!context.store.get().selected.includes(`node:${key}`)) {
					pressHandled = true;
					selectItem(selection, `node:${key}`, event);
				}
				moving.pointerdown(event, key, el);
			},
			nodePress: (key: string, event?: Event) => {
				const down = pointerDown;
				const handled = pressHandled;
				pointerDown = null;
				pressHandled = false;
				if (context.options().mode === "pan") return;
				// A click from assistive technology has no press before it, so nothing has selected the node yet.
				if (event instanceof MouseEvent && event.detail > 0) {
					if (handled || (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 3)) return;
				}
				selectItem(selection, `node:${key}`, event);
			},
			get pointerPosition() {
				return pointerDown;
			},
			clearSelection: (event: Event, reason = "clear-press") => {
				if (!context.store.get().selected.length) return false;
				change("selected", [], { reason, event });
				return true;
			},
			hasSelection: () => context.store.get().selected.length > 0,
			press: (key: string, event?: Event) => {
				if (context.options().mode !== "pan") selectItem(selection, key, event);
			},
			keyboardPress: (key: string, event: Event) => selectItem(selection, key, event),
		};
	},
	slots: (slot) => ({
		root: slot<{ label: string; nodeCount: number }>({
			props: { label: "string", nodeCount: "number" },
			role: "region",
			// Panning writes the style to the element. It renders nothing, and the server markup has it too.
			direct: direct(["style", "data-direct-camera", "data-direct-layout"]),
			attrs: (state, { props, api }) => ({
				"data-direct-camera": api.directCamera(state.viewport) ? "" : undefined,
				"data-direct-layout": api.directLayout(state) ? "" : undefined,
				dir: api.rtl() ? "rtl" : "ltr",
				"aria-label": props.label,
				tabindex: props.nodeCount === 0 ? "0" : "-1",
				"data-mode": api.isPan() ? "pan" : "select",
				"data-movable": api.moveEnabled() ? "true" : "false",
				"data-connectable": api.connectable() ? "true" : undefined,
				style: css({
					"background-position": `${api.rtl() ? "right" : "left"} ${state.viewport.x}px top ${state.viewport.y}px`,
					"background-size": `${20 * state.viewport.zoom}px ${20 * state.viewport.zoom}px`,
				}),
			}),
			bind: (el, part) => {
				const wheel = (event: WheelEvent) => {
					if (isIgnored(event.target, el)) return;
					part.api.viewport.wheel(event);
				};
				el.addEventListener("wheel", wheel, { passive: false });
				return () => el.removeEventListener("wheel", wheel);
			},
			on: {
				pointerdown: (event, { el, api }) => {
					if (!el || isIgnored(event.target, el)) return;
					api.pointerDown({ x: event.clientX, y: event.clientY });
					const ground =
						event.target === el ||
						(event.target instanceof Element &&
							event.target.matches('[data-slot="workflow-canvas-world"], [data-canvas-edge-layer]'));
					const node =
						event.target instanceof Element ? event.target.closest<HTMLElement>("[data-node-id]") : null;
					if (ground || api.isPan()) api.viewport.pointerdown(event);
					else if (node?.dataset.nodeId) api.nodePointerDown(event, node.dataset.nodeId, node);
				},
				click: (event, { el, api }) => {
					if (!el || isIgnored(event.target, el)) return;
					const down = api.pointerPosition;
					api.pointerDown(null);
					if (api.isPan()) return;
					const target = event.target;
					if (!(target instanceof Element)) return;
					if (target.closest('[data-slot="workflow-canvas-node"], [data-slot="workflow-node"]')) return;
					if (target.closest("[data-edge-id]")) {
						if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 3) return;
						const edgeId = target.closest<SVGGElement>("[data-edge-id]")?.dataset.edgeId;
						if (edgeId) api.press(`edge:${edgeId}`, event);
						return;
					}
					if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 3) return;
					if (event.shiftKey) return;
					api.clearSelection(event);
				},
				keydown: (event, { api, el }) => {
					if (!el || event.defaultPrevented || isIgnored(event.target, el)) return;
					if (event.key === "Delete" || event.key === "Backspace") {
						api.deleteSelection(event);
						return;
					}
					if (event.key === "Escape") {
						if (api.isMoving()) return;
						if (api.hasSelection()) {
							event.preventDefault();
							api.clearSelection(event, "escape-key");
						}
						return;
					}
					api.viewport.keydown(event);
				},
			},
		}),
		overlay: slot({ state: ({ viewport }) => ({ viewport }) }),
		world: slot<{ label: string }>({
			props: { label: "string" },
			role: "listbox",
			keys: { none: "Each node handles these keys." },
			// In RTL the world starts at the right edge, so its place needs no measured width.
			direct: direct(["style"]),
			attrs: (state, { api, props }) => {
				const { x, y, zoom } = state.viewport;
				const rtl = api.rtl();
				return {
					"aria-label": props.label,
					"aria-multiselectable": "true",
					style: css({
						left: rtl ? "100%" : "0",
						transform: `translate(${rtl ? -x : x}px, ${y}px) scale(${zoom})`,
						"transform-origin": "0 0",
					}),
				};
			},
		}),
		node: slot<{ value: string; index: number; description: string | undefined }>({
			props: { value: "string", index: "number", description: "string" },
			role: "option",
			direct: direct(["style", "data-dragging"]),
			live: live((state, { api, key }) => ({ "data-connect": api.connecting.role(state, key) })),
			focus: "roving",
			press: ({ api, key }, event) => api.nodePress(key, event),
			keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"],
			bind: (el, part) => {
				const leaveGroup = part.api.roving.bind(el, part);
				const stopRecovery = part.api.recovery.bind(el, part);
				return () => {
					stopRecovery();
					leaveGroup();
				};
			},
			on: {
				keydown: (event, { el, api, key }) => {
					if (!el) return;
					if (
						event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
					) {
						if (api.moveEnabled()) {
							const delta =
								event.key === "ArrowUp"
									? [0, -20]
									: event.key === "ArrowDown"
										? [0, 20]
										: event.key === "ArrowLeft"
											? [-20, 0]
											: [20, 0];
							event.preventDefault();
							api.moving.moveBy(api.groupFor(key), delta[0] ?? 0, delta[1] ?? 0, { reason: "move-key", event });
							// The host passes the new place back first, then a node that left the view comes back into it.
							requestAnimationFrame(() => {
								if (el.contains(el.ownerDocument.activeElement))
									api.viewport.reveal(api.placeOf(el), { padding: 24 }, { reason: "focus-in" });
							});
						}
						return;
					}
					const moved = api.roving.keydown(event, el);
					if (moved) {
						event.preventDefault();
						return;
					}
					if ((event.key === "Enter" || event.key === " ") && !event.ctrlKey && !event.metaKey && !event.altKey) {
						event.preventDefault();
						if (!event.repeat) api.keyboardPress(`node:${key}`, event);
					}
				},
				focus: (event, { el, api }) => {
					if (el?.matches(":focus-visible"))
						api.viewport.reveal(api.placeOf(el), { padding: 24 }, { reason: "focus-in", event });
				},
				blur: (event, { el, store, api }) => {
					// While focus is inside, its node holds the stop. Once it leaves, Tab enters at the selected or first node again.
					const to = event.relatedTarget;
					const list = el?.closest('[data-slot="workflow-canvas-world"]');
					if (to instanceof Element && list?.contains(to)) return;
					store.set({ focused: null });
					api.roving.check();
				},
			},
			// The name is the card's own text, so it always holds what people see (WCAG 2.5.3).
			attrs: (state, { props, key, api }) => ({
				tabindex: api.roving.tabIndex(state, { key, props }),
				"aria-selected": String(state.selected.includes(`node:${key}`)),
				"aria-description": props.description,
				"data-dragging": api.moving.dragging(state, key) ? "" : undefined,
				style: `inset-inline-start:${state.positions[key]?.x ?? 0}px;inset-block-start:${state.positions[key]?.y ?? 0}px;${api.moving.style(state, key) ?? ""}`,
			}),
		}),
		path: slot<{
			value: string;
			flow?: { duration: number; delay: string; offset: number };
			from: string;
			to: string;
			dx1: number;
			dy1: number;
			dx2: number;
			dy2: number;
		}>({
			props: {
				value: "string",
				flow: "value",
				from: "string",
				to: "string",
				dx1: "number",
				dy1: "number",
				dx2: "number",
				dy2: "number",
			},
			direct: direct(["d", "style"]),
			attrs: (state, { props, api }) => {
				const draft = state.moving;
				const fromDragged = !!draft?.keys.includes(props.from);
				const toDragged = !!draft?.keys.includes(props.to);
				const x1 =
					(state.positions[props.from]?.x ?? 0) +
					props.dx1 +
					(fromDragged && draft ? (api.rtl() ? -draft.dx : draft.dx) : 0);
				const y1 = (state.positions[props.from]?.y ?? 0) + props.dy1 + (fromDragged && draft ? draft.dy : 0);
				const x2 =
					(state.positions[props.to]?.x ?? 0) +
					props.dx2 +
					(toDragged && draft ? (api.rtl() ? -draft.dx : draft.dx) : 0);
				const y2 = (state.positions[props.to]?.y ?? 0) + props.dy2 + (toDragged && draft ? draft.dy : 0);
				const d = edgePath(x1, y1, x2, y2);
				return props.flow
					? {
							style: css({
								"--ts-flow-path": `path("${d}")`,
								"--ts-flow-duration": `${props.flow.duration}s`,
								"--ts-flow-delay": `${props.flow.delay}s`,
								"--ts-flow-static-offset": `${props.flow.offset}%`,
							}),
						}
					: { d };
			},
		}),
		connection: slot({
			direct: direct(["d", "data-active"]),
			attrs: (state, { api }) => ({
				"data-active": state.connecting ? "true" : undefined,
				d: api.connectionPath(state.connecting),
			}),
		}),
	}),
	agent: { actions: ["select", "move", "connect"] },
});

const {
	Root,
	Overlay,
	World,
	Node: NodePart,
	Path,
	Connection,
} = createParts(canvas, { root: "div", overlay: "div", world: "div", node: "div", path: "path", connection: "path" });

function canvasSelectionKey({ nodes, edges }: CanvasSelection): string {
	return JSON.stringify([[...nodes].sort(), [...edges].sort()]);
}

type CanvasRemoveOptions = {
	graph?: WorkflowGraph;
	selected?: CanvasSelection;
	selectionKey?: string;
	onDelete?: CanvasProps["onDelete"];
};

const canvasRemove = definePrimitive({
	name: "workflow-canvas-remove",
	options: {
		graph: "value",
		selected: "value",
		selectionKey: "string",
		onDelete: "callback",
	},
	state: (_options: CanvasRemoveOptions) => ({}),
	api: (context) => {
		const createdSelectionKey = context.options().selectionKey;
		return {
			remove: (...args: unknown[]) => {
				if (args.length > 0) {
					throw new Error(
						"remove() deletes the current selection. Select the steps or connections first with select(nodes, edges), then call remove().",
					);
				}
				const { graph, selected, onDelete } = context.options();
				if (!graph || !selected || !onDelete) return false;
				const target = inGraph(selected, graph);
				if (canvasSelectionKey(target) !== createdSelectionKey) return false;
				if (target.nodes.length === 0 && target.edges.length === 0) return false;
				return !dispatch(context, "onDelete", target, { reason: "imperative" });
			},
		};
	},
	slots: (slot) => ({
		root: slot<{ label: string; confirm: string }>({
			props: { label: "string", confirm: "string" },
			role: "group",
			attrs: (_state, { props }) => ({
				"aria-label": props.label,
				"data-agent-confirm": props.confirm,
			}),
		}),
	}),
	agent: { actions: ["remove"] },
});

const { Root: RemoveRoot } = createParts(canvasRemove, { root: "div" });

function normalizeLabelWords(text: string): string[] {
	return (
		text
			.normalize("NFKD")
			.replace(/\p{Mn}/gu, "")
			.toLowerCase()
			.match(/\p{L}+|\p{N}+/gu) ?? []
	);
}

function matchesLabel(title: string, query: string): boolean {
	const queryWords = normalizeLabelWords(query);
	if (queryWords.length === 0) return false;
	const titleWords = normalizeLabelWords(title);
	if (titleWords.length === 0) return false;
	return queryWords.every((word) => titleWords.includes(word));
}

function resolveCanvasNode(
	ref: string,
	graph: WorkflowGraph,
	titles: Record<string, string> | undefined,
):
	| { status: "ok"; id: string }
	| { status: "missing" }
	| { status: "ambiguous"; matches: { id: string; title: string }[] } {
	if (typeof ref !== "string" || !ref.trim()) return { status: "missing" };
	const exactId = graph.nodes.find((node) => node.id === ref);
	if (exactId) return { status: "ok", id: exactId.id };
	const matches = graph.nodes
		.map((node) => ({ id: node.id, title: titles?.[node.id] ?? node.title }))
		.filter((node) => matchesLabel(node.title, ref));
	if (matches.length === 1 && matches[0]) return { status: "ok", id: matches[0].id };
	if (matches.length > 1) return { status: "ambiguous", matches };
	return { status: "missing" };
}

function ambiguousNodeError(ref: string, matches: { id: string; title: string }[]): string {
	return `"${ref}" matches ${matches.length} nodes: ${matches.map((m) => `${m.title} (${m.id})`).join(", ")}. Use a node id.`;
}

function isIgnored(target: EventTarget | null, root: HTMLElement) {
	if (!(target instanceof Element)) return false;
	if (
		target.closest("[data-canvas-overlay], input, textarea, select, [contenteditable='true'], [data-editable='true']")
	)
		return true;
	return !root.contains(target);
}

function selectItem(
	selection: {
		choose(key: string, details: { reason: "item-press"; event?: Event }): void;
		toggle(key: string, details: { reason: "item-press"; event?: Event }): void;
	},
	key: string,
	event?: Event,
) {
	const details = { reason: "item-press" as const, event };
	if (event && "shiftKey" in event && event.shiftKey) selection.toggle(key, details);
	else selection.choose(key, details);
}

function inGraph({ nodes, edges }: CanvasSelection, graph: WorkflowGraph): CanvasSelection {
	const nodeIds = new Set(graph.nodes.map(({ id }) => id));
	const edgeIds = new Set(graph.edges.map(({ id }) => id));
	return { nodes: nodes.filter((id) => nodeIds.has(id)), edges: edges.filter((id) => edgeIds.has(id)) };
}

function toCanvasSelection(keys: string[], graph: WorkflowGraph): CanvasSelection {
	const selection: CanvasSelection = { nodes: [], edges: [] };
	for (const key of keys) {
		const separator = key.indexOf(":");
		if (separator < 0) continue;
		const type = key.slice(0, separator);
		const id = key.slice(separator + 1);
		if (type === "node") selection.nodes.push(id);
		if (type === "edge") selection.edges.push(id);
	}
	return inGraph(selection, graph);
}

function fromCanvasSelection(selection: CanvasSelection): string[] {
	return [...selection.nodes.map((id) => `node:${id}`), ...selection.edges.map((id) => `edge:${id}`)];
}

function CanvasOverlay({
	children,
	graph,
	nodeSizes,
	locale,
	pan,
}: Omit<NonNullable<React.ContextType<typeof CanvasContext>>, "size" | "viewport"> & { children: ReactNode }) {
	const element = useRef<HTMLDivElement>(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	useEffect(() => {
		const overlay = element.current;
		if (!overlay) return;
		const observer = new ResizeObserver(([entry]) => {
			if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		observer.observe(overlay);
		return () => observer.disconnect();
	}, []);
	return (
		<Overlay ref={element} data-canvas-overlay="" className="ts-canvas__overlay">
			{({ viewport }) => (
				<CanvasContext value={{ graph, viewport, nodeSizes, size, locale, pan }}>{children}</CanvasContext>
			)}
		</Overlay>
	);
}

export function Canvas({
	graph,
	label,
	viewport,
	defaultViewport,
	onViewportChange,
	selection,
	onSelectionChange,
	onNodeMove,
	onConnect,
	onDelete,
	grid = true,
	mode = "select",
	locale = "en",
	dir,
	highlightPath,
	edgeActivity,
	nodeStates,
	paused,
	children,
	ref,
	...props
}: CanvasProps) {
	const sizes = useRef<Record<string, NodeSize>>(Object.create(null));
	const [controller] = useState(() => createController<CanvasController>());
	const pan = useCallback<CanvasPan>((value, reason, event) => controller.pan(value, reason, event), [controller]);
	const nodeElements = useRef(new Map<string, HTMLElement>());
	const [internalSelection, setInternalSelection] = useState<CanvasSelection>({ nodes: [], edges: [] });
	const activeSelection = selection ?? internalSelection;
	const selectedIds = useMemo(() => inGraph(activeSelection, graph), [activeSelection, graph]);
	const selectedKeys = useMemo(() => fromCanvasSelection(selectedIds), [selectedIds]);
	const positions = useMemo(
		() =>
			Object.fromEntries(graph.nodes.map((node) => [node.id, { x: node.position.x + 0, y: node.position.y + 0 }])),
		[graph.nodes],
	);
	const titles = useMemo(() => {
		const titled = graph.nodes.map((node) => ({
			id: node.id,
			title: node.title.trim() || kindLabel(node.kind, locale),
		}));
		const totals = new Map<string, number>();
		for (const { title } of titled) totals.set(title, (totals.get(title) ?? 0) + 1);
		const reserved = new Set(titled.filter(({ title }) => totals.get(title) === 1).map(({ title }) => title));
		const numbers = new Intl.NumberFormat(locale, { numberingSystem: locale === "ar" ? "arab" : "latn" });
		return Object.fromEntries(
			titled.map(({ id, title }) => {
				if (totals.get(title) === 1) return [id, title];
				let order = 1;
				let name = `${title} (${numbers.format(order)})`;
				while (reserved.has(name)) name = `${title} (${numbers.format(++order)})`;
				reserved.add(name);
				return [id, name];
			}),
		);
	}, [graph.nodes, locale]);
	const snapshotNodes = useMemo<CanvasSnapshotNode[]>(
		() =>
			graph.nodes.map((node) => ({
				id: node.id,
				title: titles[node.id] ?? node.id,
				kind: node.kind,
				x: node.position.x + 0,
				y: node.position.y + 0,
			})),
		[graph.nodes, titles],
	);
	const snapshotConnections = useMemo<CanvasSnapshotConnection[]>(
		() =>
			graph.edges.map((edge) => ({
				id: edge.id,
				from: titles[edge.from] ?? edge.from,
				to: titles[edge.to] ?? edge.to,
				...(edge.fromPort === undefined ? {} : { fromPort: edge.fromPort }),
			})),
		[graph.edges, titles],
	);
	const removeLabel = locale === "ar" ? `حذف من ${label}` : `Delete from ${label}`;
	const selectionKey = canvasSelectionKey(selectedIds);
	const selectedNodeTitles = selectedIds.nodes.map((id) => titles[id] ?? id);
	const connectionCount = selectedIds.edges.length;
	const removeTargets = [...selectedNodeTitles];
	if (connectionCount > 0) {
		const count = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(connectionCount);
		removeTargets.push(
			locale === "ar"
				? connectionCount === 1
					? "اتصال واحد"
					: connectionCount === 2
						? "اتصالين"
						: connectionCount <= 10
							? `${count} اتصالات`
							: `${count} اتصالًا`
				: `${count} ${connectionCount === 1 ? "connection" : "connections"}`,
		);
	}
	const removeTargetList = new Intl.ListFormat(locale === "ar" ? "ar" : "en-GB", { type: "conjunction" }).format(
		removeTargets,
	);
	const removeConfirm =
		removeTargets.length > 0
			? locale === "ar"
				? `حذف ${removeTargetList} من ${label}`
				: `Delete ${removeTargetList} from ${label}`
			: locale === "ar"
				? `حدّد خطوات لحذفها من ${label}`
				: `Select steps to delete from ${label}`;
	const [, setSizeVersion] = useState(0);
	useImperativeHandle(
		ref,
		() => ({
			getNodeSizes: () => Object.fromEntries(Object.entries(sizes.current).map(([id, size]) => [id, { ...size }])),
			pointAt: (clientX, clientY) => controller.pointAt(clientX, clientY) ?? null,
		}),
		[controller],
	);
	useEffect(() => {
		const ids = new Map<Element, string>();
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				const id = ids.get(entry.target);
				const box = entry.borderBoxSize;
				const size = Array.isArray(box) ? box[0] : box;
				if (id && size) sizes.current[id] = { width: size.inlineSize, height: size.blockSize };
			}
			setSizeVersion((version) => version + 1);
		});
		for (const [id, element] of nodeElements.current) {
			ids.set(element, id);
			observer.observe(element);
		}
		return () => observer.disconnect();
	}, [graph.nodes]);
	useEffect(() => {
		const valid = new Set(graph.nodes.map((node) => node.id));
		for (const id of sizes.current ? Object.keys(sizes.current) : []) if (!valid.has(id)) delete sizes.current[id];
		for (const id of nodeElements.current.keys()) if (!valid.has(id)) nodeElements.current.delete(id);
	}, [graph.nodes]);
	const nodeById = new Map(graph.nodes.map((node) => [node.id, node]));
	const resolvedDir = dir ?? (locale === "ar" ? "rtl" : "ltr");
	const flowPath = useMemo(
		() => resolveFlowPath(graph, highlightPath, selectedIds.nodes),
		[graph, highlightPath, selectedIds.nodes],
	);
	const isPaused = paused === true;
	return (
		<Root
			controller={controller}
			{...props}
			label={label}
			nodeCount={graph.nodes.length}
			viewport={viewport}
			defaultViewport={defaultViewport}
			onViewportChange={onViewportChange}
			selected={selectedKeys}
			positions={positions}
			nodes={snapshotNodes}
			connections={snapshotConnections}
			titles={titles}
			graph={graph}
			onConnect={onConnect}
			onDelete={onDelete}
			movable={onNodeMove !== undefined}
			onPositionsChange={(next, details) => {
				for (const node of graph.nodes) {
					const position = next[node.id];
					if (!position || (position.x === node.position.x && position.y === node.position.y)) continue;
					onNodeMove?.(node.id, { x: position.x + 0, y: position.y + 0 }, details);
				}
			}}
			mode={mode}
			onSelectedChange={(keys, details) => {
				const next = toCanvasSelection(keys, graph);
				onSelectionChange?.(next, details);
				if (selection === undefined && !details.canceled) setInternalSelection(next);
			}}
			data-grid={grid ? "true" : "false"}
			data-paused={isPaused ? "true" : undefined}
			locale={locale}
			direction={resolvedDir}
			className={["ts-canvas", props.className].filter(Boolean).join(" ")}
		>
			<World label={label} className="ts-canvas__world">
				<svg data-canvas-edge-layer="" aria-hidden="true" className="ts-canvas__edges">
					<g transform={resolvedDir === "rtl" ? "scale(-1 1)" : undefined}>
						<Connection className="ts-canvas__connection" />
						{graph.edges.map((edge) => {
							const from = nodeById.get(edge.from);
							const to = nodeById.get(edge.to);
							const start =
								from &&
								portPosition(
									from,
									{ out: edge.fromPort ?? 0 },
									sizes.current[from.id]?.width ?? DEFAULT_NODE_WIDTH,
								);
							const end = to && portPosition(to, "in", sizes.current[to.id]?.width ?? DEFAULT_NODE_WIDTH);
							if (!start || !end) return null;
							const onPath = flowPath ? flowPath.edges.has(edge.id) : false;
							const dimmed = Boolean(flowPath && !isPaused && !onPath);
							const cpm = edgeActivity?.[edge.id];
							const dotCount = flowDotCount(cpm);
							const duration = dotCount > 0 && cpm !== undefined ? flowDotDurationSeconds(cpm) : undefined;
							return (
								<g
									key={edge.id}
									data-edge-from={edge.from}
									data-edge-id={edge.id}
									data-edge-to={edge.to}
									data-selected={selectedIds.edges.includes(edge.id) ? "true" : undefined}
									data-path={!isPaused && onPath ? "true" : undefined}
									data-dim={dimmed ? "true" : undefined}
									data-paused={isPaused ? "true" : undefined}
									data-edge-from-port={edge.fromPort ?? 0}
								>
									<Path
										value={`${edge.id}:visible`}
										from={from.id}
										to={to.id}
										dx1={start.x - from.position.x}
										dy1={start.y - from.position.y}
										dx2={end.x - to.position.x}
										dy2={end.y - to.position.y}
										className="ts-canvas__edge"
									/>
									<Path
										value={`${edge.id}:hit`}
										from={from.id}
										to={to.id}
										dx1={start.x - from.position.x}
										dy1={start.y - from.position.y}
										dx2={end.x - to.position.x}
										dy2={end.y - to.position.y}
										className="ts-canvas__edge-hit"
									/>
									{duration !== undefined
										? Array.from({ length: dotCount }, (_, dotIndex) => {
												const staticOffset = flowDotStaticOffset(dotIndex, dotCount);
												const delay = -((dotIndex / dotCount) * duration);
												return (
													<Path
														render={<g />}
														flow={{ duration, delay: delay.toFixed(2), offset: staticOffset }}
														value={`${edge.id}:dot:${staticOffset}`}
														from={from.id}
														to={to.id}
														dx1={start.x - from.position.x}
														dy1={start.y - from.position.y}
														dx2={end.x - to.position.x}
														dy2={end.y - to.position.y}
														key={`${edge.id}:dot:${staticOffset}`}
														className="ts-canvas__flow-dot"
														data-flow-dot=""
														data-edge-dot={edge.id}
														data-paused={isPaused ? "true" : undefined}
													>
														<circle className="ts-canvas__flow-dot-ring" r="6" />
														<circle className="ts-canvas__flow-dot-core" r="3" />
													</Path>
												);
											})
										: null}
								</g>
							);
						})}
					</g>
				</svg>
				{graph.nodes.map((node, index) => {
					const kind = hiddenKind(node, locale);
					const nodeState = nodeStates?.[node.id];
					const needsYou = nodeState === "needs-you";
					const onPath = flowPath ? flowPath.nodes.has(node.id) : false;
					const dimmed = Boolean(flowPath && !isPaused && !onPath && !needsYou);
					return (
						<NodePart
							key={node.id}
							value={node.id}
							index={index}
							description={connectionsLabel(node, graph, locale)}
							data-node-id={node.id}
							data-path={!isPaused && onPath ? "true" : undefined}
							data-dim={dimmed ? "true" : undefined}
							data-state={nodeState}
							data-paused={isPaused ? "true" : undefined}
							ref={(element) => {
								if (element) nodeElements.current.set(node.id, element);
								else nodeElements.current.delete(node.id);
							}}
							className="ts-canvas__node"
						>
							{needsYou && (
								<>
									<span className="ts-canvas__needs-pill" data-node-state-badge="needs-you">
										<Badge tone="warning">{locale === "ar" ? "بانتظارك" : "Needs you"}</Badge>
									</span>{" "}
								</>
							)}
							{kind && <span className="ts-visually-hidden">{`${kind}: `}</span>}
							<Node
								kind={node.kind}
								title={node.title}
								meta={node.meta}
								branches={node.branches}
								selected={selectedIds.nodes.includes(node.id)}
								state={nodeState}
								data-path={!isPaused && onPath ? "true" : undefined}
								data-paused={isPaused ? "true" : undefined}
							/>
							{titles[node.id] !== (node.title.trim() || kindLabel(node.kind, locale)) && (
								<span className="ts-visually-hidden">
									{titles[node.id]?.slice((node.title.trim() || kindLabel(node.kind, locale)).length)}
								</span>
							)}
						</NodePart>
					);
				})}
			</World>
			{onDelete && (
				<RemoveRoot
					key={selectionKey}
					graph={graph}
					selected={selectedIds}
					selectionKey={selectionKey}
					onDelete={onDelete}
					label={removeLabel}
					confirm={removeConfirm}
					className="ts-visually-hidden"
				/>
			)}
			{children && (
				<CanvasOverlay graph={graph} locale={locale} nodeSizes={sizes.current} pan={pan}>
					{children}
				</CanvasOverlay>
			)}
		</Root>
	);
}
