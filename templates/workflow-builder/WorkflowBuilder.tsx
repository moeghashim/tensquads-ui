"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	type AgentRunStep,
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	Badge,
	Button,
	Canvas,
	type CanvasConnection,
	type CanvasHandle,
	type CanvasSelection,
	type CanvasViewport,
	CommandPalette,
	type CommandPaletteGroup,
	DEFAULT_NODE_WIDTH,
	DEFAULT_PALETTE_SECTIONS,
	kindLabel,
	Menu,
	MenuCheckboxItem,
	MenuContent,
	MenuItem,
	MenuItemIndicator,
	MenuShortcut,
	MenuTrigger,
	MiniMap,
	nodeHeight,
	Palette,
	type PaletteSection,
	resolveFlowPath,
	Squadmate,
	squadmateCharacterName,
	Toolbar,
	type ToolbarItem,
	tidyLayout,
} from "@tensquads/ui/react";
import { WORKFLOW_KIND_ICON, type WorkflowNode, type WorkflowNodeKind } from "@tensquads/ui/schemas";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getBuilderAgent, registerBuilderAgentTools, setBuilderAgentConfirmHandler } from "./agent";
import { BuilderGuide } from "./BuilderGuide";
import { builderCopy, type WorkflowLocale } from "./copy";
import type { DemoWorkflow, StepSettings, WorkflowDocument } from "./demo-workflows";
import { addConnection, initialHistory, updateHistory } from "./history";
import { nodeAccessibleNames } from "./node-accessible-names";
import { PetraRunPanel, type PetraRunPhase } from "./PetraRunPanel";
import { StepInspector } from "./StepInspector";
import { fitSteps } from "./viewport";

type PendingConfirm = {
	message: string;
	resolve: (approved: boolean) => void;
};

function pauseFor(ms: number, signal: AbortSignal): Promise<boolean> {
	if (signal.aborted) return Promise.resolve(false);
	return new Promise((resolve) => {
		const onAbort = () => {
			window.clearTimeout(timer);
			resolve(false);
		};
		const timer = window.setTimeout(() => {
			signal.removeEventListener("abort", onAbort);
			resolve(true);
		}, ms);
		signal.addEventListener("abort", onAbort, { once: true });
	});
}

type Position = WorkflowNode["position"];
const homeViewport: CanvasViewport = { x: 0, y: 0, zoom: 1 };
const emptySelection: CanvasSelection = { nodes: [], edges: [] };

export interface WorkflowBuilderProps {
	workflow: DemoWorkflow;
	locale?: WorkflowLocale;
	dir?: "ltr" | "rtl";
	theme?: "light" | "dark";
	onTheme?: (theme: "light" | "dark") => void;
	breadcrumbLabel?: string;
	workflowsHref?: string;
	renderBreadcrumbLink?: (props: { children: ReactNode }) => ReactNode;
	commandPalette?: typeof CommandPalette;
	extraCommands?: readonly CommandPaletteGroup[];
	searchEventName?: string;
}

export function paletteSections(locale: WorkflowLocale): PaletteSection[] {
	const copy = builderCopy[locale];
	const defaults = DEFAULT_PALETTE_SECTIONS[locale];
	const rename = (kind: WorkflowNodeKind, label: string) =>
		kind === "while" ? copy.paletteLabels.while : kind === "end" ? copy.paletteLabels.end : label;
	const items = defaults.flatMap((section) =>
		section.items.map((item) => ({ ...item, label: rename(item.kind, item.label) })),
	);
	return [
		...[...defaults]
			.sort(
				(a, b) =>
					["core", "logic", "tools", "data"].indexOf(a.id) - ["core", "logic", "tools", "data"].indexOf(b.id),
			)
			.map((section) => ({
				...section,
				items: section.items
					.filter(({ kind }) => kind !== "note" && kind !== "end")
					.map((item) => ({ ...item, label: rename(item.kind, item.label) }))
					.sort((a, b) => Number(b.kind === "classify") - Number(a.kind === "classify")),
			})),
		{
			id: "other",
			label: copy.other,
			items: items.filter(({ kind }) => kind === "note" || kind === "end").reverse(),
		},
	];
}

export function WorkflowBuilder({
	workflow,
	locale = "en",
	dir = locale === "ar" ? "rtl" : "ltr",
	theme = "light",
	onTheme,
	breadcrumbLabel,
	workflowsHref,
	renderBreadcrumbLink,
	commandPalette: SearchPalette = CommandPalette,
	extraCommands = [],
	searchEventName,
}: WorkflowBuilderProps) {
	const copy = builderCopy[locale];
	const [history, dispatch] = useReducer(updateHistory, workflow.document, initialHistory);
	const { graph, settings } = history.present;
	const [viewport, setViewport] = useState<CanvasViewport>(homeViewport);
	const [selection, setSelection] = useState<CanvasSelection>({ nodes: [workflow.initialSelection], edges: [] });
	const [mode, setMode] = useState<"pan" | "select">("select");
	const [guideOpen, setGuideOpen] = useState(false);
	const [listView, setListView] = useState(true);
	const [dismissedHint, setDismissedHint] = useState<string>();
	const [commandOpen, setCommandOpen] = useState(false);
	const [sheet, setSheet] = useState<"palette" | "inspector" | null>(null);
	const [tidying, setTidying] = useState(false);
	const [paused, setPaused] = useState(false);
	const [isPhone, setIsPhone] = useState(false);
	const [petraOpen, setPetraOpen] = useState(false);
	const [petraPhase, setPetraPhase] = useState<PetraRunPhase>("planning");
	const [petraSteps, setPetraSteps] = useState<AgentRunStep[]>([]);
	const [petraReducedMotion, setPetraReducedMotion] = useState(false);
	const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
	const petraActive = petraOpen && (petraPhase === "planning" || petraPhase === "running" || petraPhase === "waiting");
	const phoneFlow = isPhone && listView && !petraActive;
	const sheetRef = useRef(sheet);
	sheetRef.current = sheet;
	const petraAbort = useRef<AbortController | null>(null);
	const petraButton = useRef<HTMLButtonElement>(null);
	const graphRef = useRef(graph);
	graphRef.current = graph;
	const selectionRef = useRef(selection);
	selectionRef.current = selection;
	useEffect(() => registerBuilderAgentTools(), []);
	useEffect(
		() => () => {
			petraAbort.current?.abort();
		},
		[],
	);
	const hasFlow = Object.keys(workflow.edgeActivity).length > 0 || Object.keys(workflow.nodeStates).length > 0;
	const phonePath = useMemo(
		() => (hasFlow ? resolveFlowPath(graph, true, selection.nodes) : null),
		[graph, hasFlow, selection.nodes],
	);
	useEffect(() => {
		const query = window.matchMedia("(max-width: 40rem)");
		const sync = () => setIsPhone(query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	}, []);
	const stage = useRef<HTMLDivElement>(null);
	const canvas = useRef<CanvasHandle>(null);
	const focusGuide = useRef(false);
	const guideButton = useRef<HTMLButtonElement>(null);
	const overflowButton = useRef<HTMLButtonElement>(null);
	const palettePanel = useRef<HTMLDivElement>(null);
	const inspectorPanel = useRef<HTMLDivElement>(null);
	const mobileControls = useRef<HTMLDivElement>(null);
	const paletteButton = useRef<HTMLButtonElement>(null);
	const inspectorButton = useRef<HTMLButtonElement>(null);
	const restoreInspectorFocus = useRef(false);
	const commandFromNode = useRef(false);
	const commandDestination = useRef<WorkflowNode | null>(null);
	const hint = useRef<HTMLButtonElement>(null);
	const fieldGroup = useRef<object | undefined>(undefined);
	const viewEdited = useRef(false);
	const sequence = useRef(0);

	useLayoutEffect(() => {
		if (!restoreInspectorFocus.current) return;
		restoreInspectorFocus.current = false;
		if (mobileControls.current?.getClientRects().length) {
			inspectorButton.current?.focus();
		} else {
			stage.current?.querySelector<HTMLElement>('[data-slot="workflow-canvas"]')?.focus();
		}
	});

	const active = graph.nodes.find((node) => node.id === selection.nodes[0]);
	const names = nodeAccessibleNames(graph.nodes, locale);
	const nameOf = (node: WorkflowNode) => names.get(node.id)!;
	const phoneNames = nodeAccessibleNames(
		graph.nodes.map((node) => ({
			...node,
			title: [
				node.title.trim() || kindLabel(node.kind, locale),
				node.meta,
				workflow.nodeStates[node.id] === "needs-you" ? copy.needsYou : undefined,
			]
				.filter(Boolean)
				.join(" "),
		})),
		locale,
	);
	const edit = (update: (document: WorkflowDocument) => WorkflowDocument, group?: object) => {
		viewEdited.current = true;
		dispatch({ type: "edit", update, group });
	};
	const moveViewport = (next: CanvasViewport) => {
		viewEdited.current = true;
		setViewport(next);
	};
	const resizeArea = () => {
		const width = stage.current?.clientWidth ?? 1;
		const height = stage.current?.clientHeight ?? 1;
		const compact = Boolean(mobileControls.current?.getClientRects().length);
		const gutter = 24;
		const start = compact ? 8 : (palettePanel.current?.offsetWidth ?? 0) + 2 * gutter;
		const end = compact ? 8 : (inspectorPanel.current?.offsetWidth ?? 0) + 2 * gutter;
		const top = gutter * (compact ? 4 : 3);
		const bottom = 88;
		return { x: start, y: top, width: Math.max(1, width - start - end), height: Math.max(1, height - top - bottom) };
	};
	const areaOnResize = useRef(resizeArea);
	areaOnResize.current = resizeArea;
	useEffect(() => {
		const element = stage.current;
		if (!element || phoneFlow) return;
		const observer = new ResizeObserver(() => {
			if (viewEdited.current) return;
			const next = fitSteps(graphRef.current.nodes, canvas.current?.getNodeSizes() ?? {}, areaOnResize.current(), 1);
			if (next) setViewport(next);
		});
		observer.observe(element);
		for (const node of element.querySelectorAll("[data-node-id]")) observer.observe(node);
		return () => observer.disconnect();
	}, [phoneFlow]);

	const nextId = graph.edges.find((edge) => edge.from === active?.id)?.to;
	const nextStep = graph.nodes.find((node) => node.id === nextId);
	const showHint =
		active &&
		nextStep &&
		selection.nodes.length === 1 &&
		dismissedHint !== active.id &&
		!phoneFlow &&
		!guideOpen &&
		!sheet &&
		!petraOpen &&
		!tidying &&
		mode === "select";
	const nodeElement = useCallback(
		(id: string) => stage.current?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`),
		[],
	);
	useLayoutEffect(() => {
		if (!showHint) return;
		const node = nodeElement(active.id);
		const button = hint.current;
		const container = stage.current;
		if (!node || !button || !container) return;
		const position = () => {
			const center = viewport.x + (active.position.x + node.offsetWidth / 2) * viewport.zoom;
			const top = viewport.y + active.position.y * viewport.zoom;
			button.hidden = center < 0 || center > container.clientWidth || top < 0 || top > container.clientHeight;
			const halfWidth = (node.offsetWidth * viewport.zoom) / 2;
			const inlineStart = isPhone
				? center + (center < container.clientWidth / 2 ? halfWidth : -halfWidth - button.offsetWidth)
				: center - button.offsetWidth / 2;
			button.style.insetInlineStart = `clamp(0px, ${inlineStart}px, 100% - ${button.offsetWidth}px)`;
			const blockStart = isPhone
				? top + (node.offsetHeight * viewport.zoom - button.offsetHeight) / 2
				: top - button.offsetHeight;
			button.style.insetBlockStart = `${Math.max(0, blockStart)}px`;
		};
		position();
		const observer = new ResizeObserver(position);
		observer.observe(node);
		observer.observe(button);
		observer.observe(container);
		return () => observer.disconnect();
	}, [active, showHint, viewport, nodeElement, isPhone]);
	const hideGuide = () => {
		setGuideOpen(false);
		(guideButton.current?.getClientRects().length ? guideButton.current : overflowButton.current)?.focus();
	};
	const placeInView = (nodes: WorkflowNode[], maxZoom: number) => {
		if (phoneFlow) {
			const node = nodes[0];
			if (node)
				requestAnimationFrame(() => {
					stage.current
						?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(node.id)}"]`)
						?.scrollIntoView({ block: "nearest", inline: "nearest" });
				});
			return;
		}
		const next = fitSteps(nodes, canvas.current?.getNodeSizes() ?? {}, resizeArea(), maxZoom);
		if (next) moveViewport(next);
	};
	const revealIfNeeded = (node: WorkflowNode) => {
		const area = resizeArea();
		const size = canvas.current?.getNodeSizes()[node.id];
		const left = viewport.x + node.position.x * viewport.zoom;
		const top = viewport.y + node.position.y * viewport.zoom;
		if (
			phoneFlow ||
			left < area.x ||
			left + (size?.width ?? DEFAULT_NODE_WIDTH) * viewport.zoom > area.x + area.width ||
			top < area.y ||
			top + (size?.height ?? nodeHeight(node)) * viewport.zoom > area.y + area.height
		)
			placeInView([node], viewport.zoom);
	};
	const openCommands = () => {
		commandFromNode.current = Boolean(document.activeElement?.closest("[data-node-id]"));
		commandDestination.current = null;
		setCommandOpen(true);
	};
	const revealCommand = (node: WorkflowNode) => {
		if (commandFromNode.current) commandDestination.current = node;
		else placeInView([node], viewport.zoom);
	};
	const insert = (kind: WorkflowNodeKind, drop?: Position) => {
		const id = `step-${++sequence.current}`;
		const sizes = canvas.current?.getNodeSizes() ?? {};
		const area = resizeArea();
		const center = {
			x: (area.x + area.width / 2 - viewport.x) / viewport.zoom,
			y: (area.y + area.height / 2 - viewport.y) / viewport.zoom,
		};
		const anchor = drop ?? center;
		const branches =
			kind === "classify"
				? locale === "ar"
					? ["مطابق", "أخرى"]
					: ["Match", "Other"]
				: kind === "if-else"
					? locale === "ar"
						? ["نعم", "وإلا"]
						: ["If", "Else"]
					: kind === "guardrails"
						? locale === "ar"
							? ["اجتياز", "إيقاف"]
							: ["Pass", "Block"]
						: undefined;
		const title = kindLabel(kind, locale);
		const node: WorkflowNode = {
			id,
			kind,
			title,
			meta: kind !== "note" && kind !== "end" ? title : undefined,
			position: anchor,
			branches,
		};
		node.position =
			!drop && active
				? {
						x: Math.ceil(active.position.x + (sizes[active.id]?.width ?? DEFAULT_NODE_WIDTH) + 40),
						y: active.position.y,
					}
				: { x: Math.round(anchor.x - DEFAULT_NODE_WIDTH / 2), y: Math.round(anchor.y - nodeHeight(node) / 2) };
		edit((doc) => ({ ...doc, graph: { ...doc.graph, nodes: [...doc.graph.nodes, node] } }));
		setSelection({ nodes: [id], edges: [] });
		if (!drop) revealIfNeeded(node);
		return node;
	};
	const duplicate = () => {
		if (!active) return;
		const id = `step-${++sequence.current}`;
		const node = {
			...active,
			id,
			title: copy.copyName(active.title.trim() || kindLabel(active.kind, locale)),
			position: { x: active.position.x + 40, y: active.position.y + 80 },
		};
		edit((doc) => {
			const original = doc.settings[active.id];
			return {
				graph: { ...doc.graph, nodes: [...doc.graph.nodes, node] },
				settings: original ? { ...doc.settings, [id]: original } : doc.settings,
			};
		});
		setSelection({ nodes: [id], edges: [] });
	};
	const remove = ({ nodes, edges }: CanvasSelection) => {
		if (active && nodes.includes(active.id) && inspectorPanel.current?.contains(document.activeElement)) {
			restoreInspectorFocus.current = true;
		}
		edit((doc) => {
			const keepNodes = doc.graph.nodes.filter((node) => !nodes.includes(node.id));
			const keepEdges = doc.graph.edges.filter(
				(edge) => !edges.includes(edge.id) && !nodes.includes(edge.from) && !nodes.includes(edge.to),
			);
			if (keepNodes.length === doc.graph.nodes.length && keepEdges.length === doc.graph.edges.length) return doc;
			return {
				graph: { nodes: keepNodes, edges: keepEdges },
				settings: Object.fromEntries(Object.entries(doc.settings).filter(([id]) => !nodes.includes(id))),
			};
		});
		setSelection(emptySelection);
	};
	const updateTitle = (id: string, title: string) => {
		fieldGroup.current ??= {};
		edit(
			(doc) => ({
				...doc,
				graph: { ...doc.graph, nodes: doc.graph.nodes.map((node) => (node.id === id ? { ...node, title } : node)) },
			}),
			fieldGroup.current,
		);
	};
	const updateSettings = (id: string, patch: Partial<StepSettings>) => {
		const { instructions, squadmate } = patch;
		if (instructions !== undefined) fieldGroup.current ??= {};
		edit(
			(doc) => ({
				settings: { ...doc.settings, [id]: { ...(doc.settings[id] ?? { instructions: "" }), ...patch } },
				graph: squadmate
					? {
							...doc.graph,
							nodes: doc.graph.nodes.map((node) =>
								node.id === id
									? {
											...node,
											meta: `${kindLabel("agent", locale)} · ${squadmateCharacterName(squadmate, locale)}`,
										}
									: node,
							),
						}
					: doc.graph,
			}),
			patch.instructions !== undefined ? fieldGroup.current : undefined,
		);
	};
	const connect = (connection: CanvasConnection) => {
		edit((doc) => {
			const next = addConnection(doc.graph, connection);
			return next === doc.graph ? doc : { ...doc, graph: next };
		});
	};
	const updateConnections = (from: string, fromPort: number | undefined, targets: string[]) => {
		edit((doc) => {
			const kept = doc.graph.edges.filter(
				(edge) => edge.from !== from || edge.fromPort !== fromPort || targets.includes(edge.to),
			);
			const next = targets.reduce((graph, to) => addConnection(graph, { from, fromPort, to }), {
				...doc.graph,
				edges: kept,
			});
			return next.edges.length === doc.graph.edges.length &&
				next.edges.every((edge, index) => edge === doc.graph.edges[index])
				? doc
				: { ...doc, graph: next };
		});
	};
	const travel = (type: "undo" | "redo") => {
		fieldGroup.current = undefined;
		setTidying(false);
		dispatch({ type });
	};
	const tidy = () => {
		if (!graph.nodes.length) return;
		const positions = tidyLayout(graph, canvas.current?.getNodeSizes());
		const nodes = graph.nodes.map((node) => {
			const position = positions[node.id];
			return position && (position.x !== node.position.x || position.y !== node.position.y)
				? { ...node, position }
				: node;
		});
		setTidying(true);
		if (nodes.some((node, index) => node !== graph.nodes[index])) {
			edit((doc) => ({ ...doc, graph: { ...doc.graph, nodes } }));
		}
		placeInView(nodes, 1);
	};
	const toggleTheme = () => onTheme?.(theme === "light" ? "dark" : "light");
	const openAddStep = () => {
		const compact = Boolean(mobileControls.current?.getClientRects().length);
		if (compact) {
			setSheet("palette");
			requestAnimationFrame(() => {
				palettePanel.current?.querySelector<HTMLElement>(".ts-palette__item")?.focus();
			});
		} else {
			palettePanel.current?.querySelector<HTMLElement>(".ts-palette__item")?.focus();
		}
	};
	const closeSheet = () => {
		if (!sheet) return;
		setSheet(null);
		(sheet === "palette" ? paletteButton : inspectorButton).current?.focus();
	};
	const stopPetraRun = () => {
		petraAbort.current?.abort();
		petraAbort.current = null;
		setPendingConfirm(null);
		setPetraPhase("stopped");
		setPetraSteps((current) =>
			current.map((step) => (step.status === "active" ? { ...step, status: "paused" } : step)),
		);
	};
	const closePetraPanel = () => {
		petraAbort.current?.abort();
		petraAbort.current = null;
		setPendingConfirm(null);
		setPetraOpen(false);
		(petraButton.current?.getClientRects().length ? petraButton.current : overflowButton.current)?.focus();
	};
	const startPetraRun = async () => {
		petraAbort.current?.abort();
		const controller = new AbortController();
		petraAbort.current = controller;
		const { signal } = controller;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const pace = reduced ? 0 : 450;

		setGuideOpen(false);
		setPetraReducedMotion(reduced);
		setPetraOpen(true);

		const agent = getBuilderAgent();
		const newTitle = copy.petraNewNodeTitle;
		const initialNodes = graphRef.current.nodes;
		const targetNode =
			initialNodes.find((node) => node.kind === "end") ?? initialNodes.find((node) => node.kind !== "start");
		const deleteNode =
			initialNodes.find((node) => node.id === "faq") ??
			initialNodes.find((node) => node.kind !== "start" && node.kind !== "end");
		const currentNames = nodeAccessibleNames(initialNodes, locale);
		const targetName = targetNode ? (currentNames.get(targetNode.id) ?? targetNode.title) : "";
		const deleteName = deleteNode ? (currentNames.get(deleteNode.id) ?? deleteNode.title) : newTitle;

		const updateStep = (id: string, patch: Partial<AgentRunStep>) => {
			setPetraSteps((current) => current.map((step) => (step.id === id ? { ...step, ...patch } : step)));
		};

		const failStep = (id: string, reason: string) => {
			setPetraSteps((current) =>
				current.map((step) =>
					step.id === id ? { ...step, status: "failed", label: `${step.label} — ${reason}` } : step,
				),
			);
			setPetraPhase("stopped");
		};
		const selectStep = async (id: string, step: string) => {
			if (!graphRef.current.nodes.some((node) => node.id === id)) {
				failStep(step, copy.petraNodeMissing);
				return false;
			}
			const result = await agent.act(
				{ steps: [{ ref: copy.canvas, action: "select", args: [[id], []] }] },
				{ signal },
			);
			if (signal.aborted || !(await pauseFor(0, signal))) return false;
			const selected = selectionRef.current;
			if (
				!result.ok ||
				!graphRef.current.nodes.some((node) => node.id === id) ||
				selected.nodes.length !== 1 ||
				selected.nodes[0] !== id ||
				selected.edges.length !== 0
			) {
				failStep(step, copy.petraSelectionFailed);
				return false;
			}
			return true;
		};

		const withStepControls = async <T,>(panel: "palette" | "inspector" | null, action: () => Promise<T>) => {
			if (signal.aborted) return;
			const previous = sheetRef.current;
			const compact = window.matchMedia("(max-width: 71rem)").matches;
			if (compact) flushSync(() => setSheet(panel));
			try {
				return await action();
			} finally {
				if (compact) flushSync(() => setSheet(previous));
			}
		};

		setPetraPhase("planning");
		setPetraSteps([
			{ id: "insert", label: copy.petraSteps.insert, status: "pending" },
			{ id: "rename", label: copy.petraSteps.rename(newTitle), status: "pending" },
			{ id: "connect", label: copy.petraSteps.connect(newTitle, targetName), status: "pending" },
			{ id: "move", label: copy.petraSteps.move(newTitle), status: "pending" },
			{ id: "delete", label: copy.petraSteps.delete(deleteName), status: "pending" },
		]);

		if (!(await pauseFor(pace, signal))) return;

		setPetraPhase("running");
		updateStep("insert", { status: "active" });
		const beforeIds = new Set(graphRef.current.nodes.map((node) => node.id));
		fieldGroup.current = undefined;
		const insertResult = await withStepControls("palette", () =>
			agent.act({ steps: [{ ref: copy.paletteToolbar, action: "insert", args: ["agent"] }] }, { signal }),
		);
		if (signal.aborted) return;
		if (!(await pauseFor(0, signal))) return;
		const inserted = graphRef.current.nodes.find((node) => !beforeIds.has(node.id));
		if (!insertResult?.ok || !inserted) {
			failStep("insert", copy.petraChangeFailed);
			return;
		}
		updateStep("insert", { status: "done" });

		if (!(await pauseFor(pace, signal))) return;

		updateStep("rename", { status: "active" });
		const renameResult = await withStepControls("inspector", async () => {
			if (!(await selectStep(inserted.id, "rename"))) return;
			fieldGroup.current = undefined;
			try {
				return await agent.act({ steps: [{ ref: copy.title, action: "setValue", args: [newTitle] }] }, { signal });
			} finally {
				fieldGroup.current = undefined;
			}
		});
		if (!renameResult) return;
		if (signal.aborted) return;
		if (!(await pauseFor(0, signal))) return;
		if (!renameResult.ok || graphRef.current.nodes.find((node) => node.id === inserted.id)?.title !== newTitle) {
			failStep("rename", copy.petraChangeFailed);
			return;
		}
		updateStep("rename", { status: "done" });

		if (!(await pauseFor(pace, signal))) return;

		updateStep("connect", { status: "active" });
		const connectResult = await withStepControls(null, async () => {
			if (!(await selectStep(inserted.id, "connect"))) return;
			if (!targetNode || !graphRef.current.nodes.some((node) => node.id === targetNode.id)) {
				failStep("connect", copy.petraNodeMissing);
				return;
			}
			return agent.act(
				{ steps: [{ ref: copy.canvas, action: "connect", args: [inserted.id, targetNode.id] }] },
				{ signal },
			);
		});
		if (!connectResult || !targetNode) return;
		if (signal.aborted) return;
		if (!(await pauseFor(0, signal))) return;
		if (
			!connectResult.ok ||
			!graphRef.current.edges.some((edge) => edge.from === inserted.id && edge.to === targetNode.id)
		) {
			failStep("connect", copy.petraChangeFailed);
			return;
		}
		updateStep("connect", { status: "done" });

		if (!(await pauseFor(pace, signal))) return;

		updateStep("move", { status: "active" });
		const moveResult = await withStepControls(null, async () => {
			if (!(await selectStep(inserted.id, "move"))) return;
			return agent.act({ steps: [{ ref: copy.canvas, action: "move", args: [inserted.id, 700, 120] }] }, { signal });
		});
		if (!moveResult) return;
		if (signal.aborted) return;
		if (!(await pauseFor(0, signal))) return;
		const moved = graphRef.current.nodes.find((node) => node.id === inserted.id);
		if (!moveResult.ok || moved?.position.x !== 700 || moved.position.y !== 120) {
			failStep("move", copy.petraChangeFailed);
			return;
		}
		updateStep("move", { status: "done" });

		if (!(await pauseFor(pace, signal))) return;

		updateStep("delete", { status: "active" });
		const deleted = await withStepControls(null, async () => {
			const deleteId = deleteNode?.id ?? inserted.id;
			if (!(await selectStep(deleteId, "delete"))) return false;
			const removeEntry = agent
				.snapshot()
				.find((entry) => !entry.offPage && entry.component === "workflow-canvas-remove");
			if (!removeEntry) {
				failStep("delete", copy.petraSelectionFailed);
				return false;
			}

			let decision: boolean | null = null;
			const clearConfirm = setBuilderAgentConfirmHandler((step, { signal: confirmSignal }) => {
				if (confirmSignal.aborted || signal.aborted) return false;
				setPetraPhase("waiting");
				return new Promise<boolean>((resolve) => {
					let settled = false;
					const finish = (approved: boolean) => {
						if (settled) return;
						settled = true;
						decision = approved;
						setPendingConfirm(null);
						resolve(approved);
					};
					const onAbort = () => finish(false);
					confirmSignal.addEventListener("abort", onAbort, { once: true });
					setPendingConfirm({
						message: step.confirm ?? copy.deleteConfirm(deleteName),
						resolve: (approved) => {
							confirmSignal.removeEventListener("abort", onAbort);
							finish(approved);
						},
					});
				});
			});

			try {
				const removeResult = await agent.act({ steps: [{ ref: removeEntry.ref, action: "remove" }] }, { signal });
				if (signal.aborted) return false;
				if (!(await pauseFor(0, signal))) return false;
				if (removeResult.ok && !graphRef.current.nodes.some((node) => node.id === deleteId)) {
					updateStep("delete", { status: "done", label: copy.petraDeleteApproved(deleteName) });
				} else if (decision === false && graphRef.current.nodes.some((node) => node.id === deleteId)) {
					updateStep("delete", { status: "paused", label: copy.petraDeleteCancelled(deleteName) });
				} else {
					failStep("delete", copy.petraChangeFailed);
					return false;
				}
			} finally {
				clearConfirm();
			}
			return true;
		});
		if (!deleted) return;

		setPetraPhase("done");
	};

	useEffect(() => {
		if (!tidying) return;
		const timeout = window.setTimeout(() => setTidying(false), 200);
		return () => window.clearTimeout(timeout);
	}, [tidying]);

	useEffect(() => {
		if ((!showHint && !guideOpen) || sheet || pendingConfirm || commandOpen) return;
		const dismissGuide = (event: KeyboardEvent) => {
			if (
				event.key !== "Escape" ||
				event.defaultPrevented ||
				event.isComposing ||
				// A closed menu can still match :popover-open during its exit animation.
				document.querySelector(':popover-open:not([role="tooltip"], [data-closed][inert]), :modal') ||
				(event.target instanceof Element && event.target.closest('[role="menu"], [role="dialog"]')) ||
				stage.current?.querySelector('[data-dragging], .ts-canvas__connection[data-active="true"]')
			)
				return;
			if (guideOpen) hideGuide();
			else if (active && hint.current && !hint.current.hidden) {
				setDismissedHint(active.id);
				nodeElement(active.id)?.focus();
			} else return;
			event.preventDefault();
			event.stopPropagation();
		};
		document.body.addEventListener("keydown", dismissGuide, true);
		return () => document.body.removeEventListener("keydown", dismissGuide, true);
	});

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (pendingConfirm) return;
			if (
				event.defaultPrevented ||
				event.isComposing ||
				event.altKey ||
				(event.target instanceof Element &&
					event.target.closest(
						"input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=combobox], [data-slot=select-content]",
					))
			)
				return;
			const key = event.key.toLowerCase();
			const mod = event.metaKey || event.ctrlKey;
			if (mod && key === "k") {
				event.preventDefault();
				openCommands();
				return;
			}
			if (commandOpen) return;
			let action: (() => void) | undefined;
			if (mod) {
				if (key === "z") action = () => travel(event.shiftKey ? "redo" : "undo");
				if (key === "d" && !event.shiftKey && active) action = duplicate;
				if (key === "l" && event.shiftKey) action = tidy;
				if (key === "t" && event.shiftKey && onTheme) action = toggleTheme;
			} else if (!event.shiftKey) {
				if (key === "a") action = openAddStep;
				if (key === "v") action = () => setMode("pan");
				if (key === "s") action = () => setMode("select");
				if ((key === "delete" || key === "backspace") && (active || selection.edges.length))
					action = () => remove(selection);
				if (key === "escape" && sheet) action = closeSheet;
			}
			if (action) {
				event.preventDefault();
				action();
			}
		};
		window.addEventListener("keydown", onKey);
		const onSiteSearch = () => {
			if (pendingConfirm) return;
			openCommands();
		};
		if (searchEventName) window.addEventListener(searchEventName, onSiteSearch);
		return () => {
			window.removeEventListener("keydown", onKey);
			if (searchEventName) window.removeEventListener(searchEventName, onSiteSearch);
		};
	});

	const sections = paletteSections(locale);
	const nodeIcon = (kind: WorkflowNodeKind) => (
		<span className="builder-kind-icon" data-kind={kind}>
			<Icon name={WORKFLOW_KIND_ICON[kind]} size={14} />
		</span>
	);
	const commands: CommandPaletteGroup[] = [
		{
			id: "add",
			label: copy.add,
			items: sections.flatMap(({ items }) =>
				items.map(({ kind, label }) => ({
					id: `add-${kind}`,
					label: copy.addCommand(label),
					icon: nodeIcon(kind),
					onSelect: () => revealCommand(insert(kind)),
				})),
			),
		},
		{
			id: "jump",
			label: copy.jump,
			items: graph.nodes.map((node) => ({
				id: `jump-${node.id}`,
				label: copy.jumpCommand(nameOf(node)),
				icon: nodeIcon(node.kind),
				onSelect: () => {
					setSelection({ nodes: [node.id], edges: [] });
					revealCommand(node);
				},
			})),
		},
		{
			id: "actions",
			label: copy.actions,
			items: [
				{
					id: "add-step",
					label: copy.palette,
					icon: <Icon name="plus" />,
					hint: ["A"],
					onSelect: () => requestAnimationFrame(openAddStep),
				},
				...(hasFlow
					? [
							{
								id: "toggle-pause",
								label: paused ? copy.resumeFlow : copy.pauseFlow,
								icon: paused ? (
									<Icon name="play" size={14} />
								) : (
									<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
										<rect x="4" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
										<rect x="9.5" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
									</svg>
								),
								onSelect: () => setPaused((value) => !value),
							},
						]
					: []),
				{ id: "undo", label: copy.undo, icon: <Icon name="undo" />, hint: ["⌘Z"], onSelect: () => travel("undo") },
				{ id: "redo", label: copy.redo, icon: <Icon name="redo" />, hint: ["⌘⇧Z"], onSelect: () => travel("redo") },
				{ id: "tidy", label: copy.tidy, icon: <Icon name="layout" />, hint: ["⌘⇧L"], onSelect: tidy },
				...(onTheme
					? [
							{
								id: "theme",
								label: copy.toggleTheme,
								icon: <Icon name={theme === "light" ? "moon" : "sun"} />,
								hint: ["⌘⇧T"],
								onSelect: toggleTheme,
							},
						]
					: []),
			],
		},
		...extraCommands,
	];
	const tools: ToolbarItem[] = [
		{
			id: "pan",
			type: "toggle",
			label: `${copy.pan} (V)`,
			icon: <Icon name="hand" />,
			pressed: mode === "pan",
			onPressedChange: () => setMode("pan"),
		},
		{
			id: "select",
			type: "toggle",
			label: `${copy.select} (S)`,
			icon: <Icon name="cursor" />,
			pressed: mode === "select",
			onPressedChange: () => setMode("select"),
		},
		{ id: "history", type: "separator" },
		{
			id: "undo",
			type: "button",
			label: `${copy.undo} (⌘Z)`,
			icon: <Icon name="undo" />,
			disabled: !history.past.length,
			onClick: () => travel("undo"),
		},
		{
			id: "redo",
			type: "button",
			label: `${copy.redo} (⌘⇧Z)`,
			icon: <Icon name="redo" />,
			disabled: !history.future.length,
			onClick: () => travel("redo"),
		},
	];
	const crumbText = breadcrumbLabel ?? copy.nodesCrumb;

	return (
		<main
			id="main"
			className="builder"
			dir={dir}
			onFocus={(event) => {
				const node = commandDestination.current;
				if (!node || !(event.target instanceof Element) || !event.target.closest("[data-node-id]")) return;
				commandDestination.current = null;
				// Let the dialog finish restoring focus before moving it to the command destination.
				queueMicrotask(() => {
					stage.current?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(node.id)}"]`)?.focus();
					placeInView([node], viewport.zoom);
				});
			}}
		>
			<section className="builder-bar" aria-label={workflow.name}>
				<div className="builder-bar__start">
					<nav className="builder-crumb" aria-label={copy.breadcrumbLabel}>
						{renderBreadcrumbLink ? (
							renderBreadcrumbLink({ children: crumbText })
						) : workflowsHref ? (
							<a href={workflowsHref}>{crumbText}</a>
						) : (
							<span>{crumbText}</span>
						)}
						<span className="builder-crumb__sep" aria-hidden="true">
							/
						</span>
						<h1 aria-current="page">{workflow.name}</h1>
					</nav>
					<Badge
						className="builder-status"
						tone={hasFlow ? (paused ? "default" : "info") : workflow.status === "live" ? "success" : "default"}
						data-status={hasFlow ? (paused ? "paused" : "running") : workflow.status}
					>
						{hasFlow ? (paused ? copy.paused : copy.running) : copy[workflow.status]}
					</Badge>
				</div>
				<div className="builder-bar__end">
					<div className="builder-bar__actions">
						{hasFlow && (
							<Button
								size="sm"
								pill
								variant={paused ? "solid" : "soft"}
								aria-pressed={paused}
								onClick={() => setPaused((value) => !value)}
							>
								<span className="builder-icon-swap" key={paused ? "play" : "pause"} aria-hidden="true">
									{paused ? (
										<Icon name="play" size={14} />
									) : (
										<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
											<rect x="4" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
											<rect x="9.5" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
										</svg>
									)}
								</span>
								{paused ? copy.resume : copy.pause}
							</Button>
						)}
						<Button
							ref={petraButton}
							size="sm"
							pill
							variant={petraActive ? "solid" : "soft"}
							aria-pressed={petraActive}
							onClick={() => {
								if (petraActive) stopPetraRun();
								else void startPetraRun();
							}}
						>
							<Icon name="play" size={14} />
							{copy.watchPetra}
						</Button>
						<Button
							ref={guideButton}
							size="sm"
							pill
							variant={guideOpen ? "solid" : "soft"}
							aria-pressed={guideOpen}
							onClick={() => setGuideOpen(!guideOpen)}
						>
							{copy.guide}
						</Button>
						<Button size="sm" pill variant="soft" onClick={tidy}>
							<Icon name="layout" size={14} />
							{copy.tidy} <kbd>⌘⇧L</kbd>
						</Button>
					</div>
					<div className="builder-bar__overflow">
						<Menu
							onAction={(value) => {
								if (value === "toggle-pause") setPaused((current) => !current);
								if (value === "watch-petra") {
									if (petraActive) stopPetraRun();
									else void startPetraRun();
								}
								if (value === "tidy") tidy();
							}}
						>
							<MenuTrigger
								variant="soft"
								ref={overflowButton}
								aria-label={copy.moreActions}
								title={copy.moreActions}
								className="builder-icon-btn"
							>
								<Icon name="more" size={16} />
							</MenuTrigger>
							<MenuContent
								side="bottom"
								align="end"
								finalFocus={() => {
									if (!focusGuide.current) return overflowButton.current;
									focusGuide.current = false;
									const guide = stage.current?.querySelector(".builder-guide-position");
									guide?.scrollIntoView({ block: "nearest" });
									return guide?.querySelector("button") ?? overflowButton.current;
								}}
							>
								<MenuItem value="watch-petra">{copy.watchPetra}</MenuItem>
								{hasFlow && <MenuItem value="toggle-pause">{paused ? copy.resume : copy.pause}</MenuItem>}
								<MenuCheckboxItem
									value="toggle-guide"
									closeOnSelect
									checked={guideOpen}
									onCheckedChange={(open) => {
										focusGuide.current = open;
										setGuideOpen(open);
									}}
								>
									<MenuItemIndicator />
									{copy.guide}
								</MenuCheckboxItem>
								<MenuItem value="tidy">
									{copy.tidy}
									<MenuShortcut>⌘⇧L</MenuShortcut>
								</MenuItem>
							</MenuContent>
						</Menu>
					</div>
				</div>
			</section>
			<div
				className="builder-stage"
				ref={stage}
				data-tidying={tidying || undefined}
				data-phone={phoneFlow ? "true" : undefined}
			>
				{phoneFlow ? (
					<section
						className="builder-phone-flow"
						aria-label={copy.stepsLabel}
						data-paused={paused ? "true" : undefined}
					>
						{graph.nodes.map((node, index) => {
							const nodeState = workflow.nodeStates[node.id];
							const needsYou = nodeState === "needs-you";
							const onPath = phonePath ? phonePath.nodes.has(node.id) : false;
							const selected = selection.nodes.includes(node.id);
							const squadmate = settings[node.id]?.squadmate;
							const title = node.title.trim() || kindLabel(node.kind, locale);
							return (
								<div key={node.id} className="builder-phone-item">
									{index > 0 && (
										<div
											className="builder-phone-conn"
											data-path={!paused && onPath ? "true" : undefined}
											data-paused={paused ? "true" : undefined}
											aria-hidden="true"
										/>
									)}
									<Button
										variant="ghost"
										className="builder-phone-step"
										aria-label={phoneNames.get(node.id)}
										data-node-id={node.id}
										data-path={!paused && onPath ? "true" : undefined}
										data-state={nodeState}
										data-paused={paused ? "true" : undefined}
										aria-pressed={selected}
										onClick={() => setSelection({ nodes: [node.id], edges: [] })}
									>
										<span className="builder-phone-step__main">
											{squadmate ? (
												<Squadmate
													agent={squadmate}
													state={paused ? "idle" : "running"}
													size={28}
													locale={locale}
												/>
											) : (
												<span className="builder-kind-icon" data-kind={node.kind} aria-hidden="true">
													<Icon name={WORKFLOW_KIND_ICON[node.kind]} size={14} />
												</span>
											)}
											<span className="builder-phone-step__copy">
												<strong>{title}</strong>
												{node.meta && (
													<>
														{" "}
														<span aria-hidden="true">{node.meta}</span>
													</>
												)}
											</span>
										</span>
										{needsYou && (
											<>
												{" "}
												<Badge tone="warning" aria-hidden="true">
													{copy.needsYou}
												</Badge>
											</>
										)}
									</Button>
								</div>
							);
						})}
					</section>
				) : (
					<Canvas
						ref={canvas}
						graph={graph}
						label={copy.canvas}
						viewport={viewport}
						onViewportChange={moveViewport}
						selection={selection}
						onSelectionChange={setSelection}
						mode={mode}
						locale={locale}
						dir={dir}
						highlightPath={hasFlow ? true : undefined}
						edgeActivity={hasFlow ? workflow.edgeActivity : undefined}
						nodeStates={hasFlow ? workflow.nodeStates : undefined}
						paused={hasFlow ? paused : undefined}
						onNodeMove={(id, position, details) =>
							edit(
								(doc) => ({
									...doc,
									graph: {
										...doc.graph,
										nodes: doc.graph.nodes.map((node) => (node.id === id ? { ...node, position } : node)),
									},
								}),
								details.event ?? undefined,
							)
						}
						onConnect={connect}
						onDelete={remove}
					>
						<MiniMap placement="start" />
						<Toolbar label={copy.toolbar} className="builder-toolbar" items={tools} />
					</Canvas>
				)}
				{showHint && (
					<Button
						ref={hint}
						aria-description={nameOf(nextStep)}
						className="builder-hint"
						size="sm"
						pill
						variant="solid"
						onClick={() => {
							setSelection({ nodes: [nextStep.id], edges: [] });
							nodeElement(nextStep.id)?.focus();
							revealIfNeeded(nextStep);
						}}
					>
						{copy.nextStep}
					</Button>
				)}
				<div className="builder-mobile-switches" ref={mobileControls}>
					<Button
						size="sm"
						variant="soft"
						aria-expanded={sheet === "palette"}
						ref={paletteButton}
						aria-controls="builder-palette"
						onClick={() => setSheet(sheet === "palette" ? null : "palette")}
					>
						{copy.palette}
					</Button>
					{isPhone && !petraActive && (
						<Button
							size="sm"
							variant="soft"
							onClick={() => {
								setSheet(null);
								if (phoneFlow) viewEdited.current = false;
								setListView(!listView);
							}}
						>
							{phoneFlow ? copy.graphView : copy.listView}
						</Button>
					)}
					<Button
						size="sm"
						variant="soft"
						aria-expanded={sheet === "inspector"}
						ref={inspectorButton}
						aria-controls="builder-inspector"
						onClick={() => setSheet(sheet === "inspector" ? null : "inspector")}
					>
						{copy.inspector}
					</Button>
				</div>
				<div
					className="builder-palette"
					id="builder-palette"
					data-sheet-open={sheet === "palette"}
					ref={palettePanel}
				>
					<Button className="builder-palette-search" size="sm" variant="soft" onClick={openAddStep}>
						{copy.palette} <kbd>A</kbd>
					</Button>
					<Palette
						canvas={canvas}
						sections={sections}
						label={copy.paletteToolbar}
						onInsert={(kind, details) => {
							insert(kind, details.position);
							closeSheet();
						}}
					/>
				</div>
				{guideOpen && (
					<div className="builder-guide-position">
						<BuilderGuide locale={locale} phone={phoneFlow} onHide={hideGuide} />
					</div>
				)}
				{petraOpen && (
					<PetraRunPanel
						locale={locale}
						phase={petraPhase}
						steps={petraSteps}
						reducedMotion={petraReducedMotion}
						onStop={stopPetraRun}
						onClose={closePetraPanel}
					/>
				)}
				<div
					className="builder-inspector"
					id="builder-inspector"
					data-sheet-open={sheet === "inspector"}
					ref={inspectorPanel}
					onBlurCapture={() => {
						fieldGroup.current = undefined;
					}}
				>
					<StepInspector
						node={active}
						graph={graph}
						settings={active && settings[active.id]}
						locale={locale}
						nameOf={nameOf}
						onTitle={(title) => {
							if (active) updateTitle(active.id, title);
						}}
						onSettings={(patch) => {
							if (active) updateSettings(active.id, patch);
						}}
						onConnections={(port, targets) => {
							if (active) updateConnections(active.id, port, targets);
						}}
						onDuplicate={duplicate}
						onDelete={() => {
							if (active) remove({ nodes: [active.id], edges: [] });
						}}
					/>
				</div>
			</div>
			<SearchPalette
				open={commandOpen}
				onOpenChange={setCommandOpen}
				groups={commands}
				labels={copy.find}
				locale={locale}
			/>
			{pendingConfirm && (
				<AlertDialog
					open
					onOpenChange={(open) => {
						if (!open) pendingConfirm.resolve(false);
					}}
				>
					<AlertDialogBackdrop />
					<AlertDialogContent>
						<AlertDialogTitle>{copy.petraConfirmTitle}</AlertDialogTitle>
						<AlertDialogDescription>{pendingConfirm.message}</AlertDialogDescription>
						<div data-slot="alert-dialog-actions">
							<AlertDialogClose render={<Button variant="soft" />} onClick={() => pendingConfirm.resolve(false)}>
								{copy.petraCancel}
							</AlertDialogClose>
							<AlertDialogClose
								value="confirm"
								data-agent-confirm={pendingConfirm.message}
								render={<Button variant="danger" />}
								onClick={() => pendingConfirm.resolve(true)}
							>
								{copy.petraConfirmDelete}
							</AlertDialogClose>
						</div>
					</AlertDialogContent>
				</AlertDialog>
			)}
		</main>
	);
}
