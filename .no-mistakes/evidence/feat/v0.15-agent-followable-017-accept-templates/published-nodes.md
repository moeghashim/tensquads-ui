# Support triage

Edit this demo workflow in the browser. Changes reset when you leave the page.

[Workflows](/workflows.md)

## How to build a workflow

- **Add** · Drag a step from the palette, or press it (`A`)
- **Commands** · Jump to steps, run actions, or switch pages (`⌘K`)
- **Connect** · Drag from the dot on a step’s edge to the next step (`Inspector`)
- **Move** · Drag a step, or nudge it with the keyboard (`⇧ arrows`)
- **Delete** · Select a step and remove it (`⌫`)
- **Undo** · Take back any change (`⌘Z`)

## Nodes

- Start
- Classify request · Logic · classify
- Refund agent · Agent · Pisa
- Answer from FAQ · Agent · Delphi
- Ask a person · Logic · user approval
- End

## Connections

- Start → Classify request · 24/min
- Classify request (Refund) → Refund agent · 18/min
- Classify request (Question) → Answer from FAQ
- Classify request (Other) → Ask a person · 6/min
- Refund agent → End · 18/min
- Answer from FAQ → End
- Ask a person → End

## Actions

- Add a step `A`
- Search `⌘K`
- Pause live flow / Resume live flow
- Guide
- Tidy layout `⌘⇧L`
- Pan `V`
- Select `S`
- Undo `⌘Z`
- Redo `⌘⇧Z`
- Duplicate step `⌘D`
- Delete step `⌫`
- Toggle theme `⌘⇧T`

## Components used

- `Canvas`, `Node`, `MiniMap`, `Palette`, `Inspector`, `Toolbar`, `CommandPalette` from `@tensquads/ui/react`
- `AgentRun`, `AlertDialog`, `AlertDialogBackdrop`, `AlertDialogClose`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogTitle`, `Badge`, `Button`, `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuItemIndicator`, `MenuShortcut`, `Squadmate` from `@tensquads/ui/react`
- `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectItemIndicator` from `@tensquads/ui/react` (used for the multi-select connect control in `StepInspector`)
- `createAgent`, `registerTools` from `@ui-sdk/react/agent` (used in `agent.ts`)
- `Icon` from `@tensquads/ui/icons` (including `more` at `16px` for the overflow menu trigger)

### Hand-built local glyphs

`WorkflowBuilder.tsx` draws one `aria-hidden="true"` inline SVG because `@tensquads/ui/icons` does not ship a `pause` glyph:

- `pause` — two vertical rounded pause bars (`width="14"`, `height="14"`, `viewBox="0 0 16 16"`, `fill="none"` on the root with filled `currentColor` `<rect>` bars and no stroke), used in the builder bar's Pause button and the command palette's Pause flow action.

## Code

Copy the `templates/workflow-builder/` folder into your app. Keep all files in the folder together.

Follow the [agent bridge dependency setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens) for the direct UI SDK dependency.

Import the library stylesheets in order, then import `workflow-builder.css`:

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
@import "./workflow-builder.css";
```

The gallery renders `WorkflowBuilder` inside its shared site header (`64px` tall, footer hidden) inside a `100dvh` flex column (`min-block-size: 38rem`) so `.builder` fills the remaining viewport height. A host app must supply:

- A flex-column viewport container (`block-size: 100dvh; min-block-size: 38rem; display: flex; flex-direction: column`) so `.builder` and `.builder-stage` stretch to fill the screen.
- The active `workflow` document, `locale` (`"en"` or `"ar"`), `dir` (`"ltr"` or `"rtl"`), `theme` (`"light"` or `"dark"`), and an optional `onTheme` callback to persist or apply theme changes.
- Optional `breadcrumbLabel` (defaults to Nodes / العقد) and `renderBreadcrumbLink` (or `workflowsHref`, default `"/workflows"`) to link the breadcrumb back to the workflows list.
- Optional `extraCommands` (such as site page navigation) and `searchEventName` if an external header Search button should open the builder's `CommandPalette`.

```tsx
import { WorkflowBuilder } from "./WorkflowBuilder";
import { demoWorkflow } from "./demo-workflows";

export function BuilderPage() {
	return (
		<WorkflowBuilder
			workflow={demoWorkflow("support", "en")}
			locale="en"
			dir="ltr"
			theme="light"
			workflowsHref="/workflows"
		/>
	);
}
```

`WorkflowBuilder` mounts `registerBuilderAgentTools()` from `./agent` in an effect, registering WebMCP tools (`allow: (step) => !step.confirm`) when `document.modelContext` is available and removing them when the person leaves the page. Browsers without `document.modelContext` see no change. Selecting "Watch Petra build" runs a local scripted sequence of `agent.act` steps (insert an agent node, rename it, connect it, move it, and delete a step through Canvas's confirmed `remove()` action) with no model, network call, or API key. The script captures the inserted node ID from the graph change. Rename, connect, and move reselect that ID through the Canvas agent bridge and verify the selection before acting. Each step checks the resulting graph before logging success. A missing node or failed check stops the run and logs a short reason. Every step enters undo history, and the delete waits for the person's answer in `AlertDialog`. The run opens the sheet a step needs and restores its previous state afterward. Start a new run after completion, stop, or failure with the builder-bar "Watch Petra build" button or its responsive overflow menu item.

WebMCP calls refuse confirmation-marked steps without opening a dialog. Only the local script installs the confirmation handler for its delete. Cancel keeps the target node and completes the run with a cancelled delete row. Stop or Close ends the active run and keeps edits already made; use Undo to reverse them.

- [View on GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/workflow-builder)

### WorkflowBuilder.tsx

```tsx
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
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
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
	workflowsHref = "/workflows",
	renderBreadcrumbLink,
	extraCommands = [],
	searchEventName,
}: WorkflowBuilderProps) {
	const copy = builderCopy[locale];
	const [history, dispatch] = useReducer(updateHistory, workflow.document, initialHistory);
	const { graph, settings } = history.present;
	const [viewport, setViewport] = useState<CanvasViewport>(homeViewport);
	const [selection, setSelection] = useState<CanvasSelection>({ nodes: [workflow.initialSelection], edges: [] });
	const [mode, setMode] = useState<"pan" | "select">("select");
	const [guideOpen, setGuideOpen] = useState(true);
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
	const phoneFlow = isPhone && !petraActive;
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
	const guide = useRef<HTMLDivElement>(null);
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
		const start = compact ? gutter : (palettePanel.current?.offsetWidth ?? 0) + gutter;
		const end = compact ? gutter : (inspectorPanel.current?.offsetWidth ?? 0) + gutter;
		const top = (guide.current?.offsetHeight ?? 0) + gutter * (compact ? 3 : 1);
		const bottom = 88;
		return { x: start, y: top, width: Math.max(1, width - start - end), height: Math.max(1, height - top - bottom) };
	};
	const areaOnResize = useRef(resizeArea);
	areaOnResize.current = resizeArea;
	useEffect(() => {
		const element = stage.current;
		if (!element) return;
		const observer = new ResizeObserver(() => {
			if (viewEdited.current) return;
			if (element.clientWidth >= 1380 && element.clientHeight >= 620) {
				setViewport(homeViewport);
				return;
			}
			const next = fitSteps(
				workflow.document.graph.nodes,
				canvas.current?.getNodeSizes() ?? {},
				areaOnResize.current(),
				1,
			);
			if (next) setViewport(next);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [workflow.document.graph.nodes]);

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
		if (!drop) {
			const end = viewport.x + (node.position.x + DEFAULT_NODE_WIDTH) * viewport.zoom;
			const start = viewport.x + node.position.x * viewport.zoom;
			const top = viewport.y + node.position.y * viewport.zoom;
			if (
				phoneFlow ||
				start < area.x ||
				end > area.x + area.width ||
				top < area.y ||
				top + nodeHeight(node) * viewport.zoom > area.y + area.height
			) {
				placeInView([node], viewport.zoom);
			}
		}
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
				settings: { ...doc.settings, [id]: { instructions: "", ...doc.settings[id], ...patch } },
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
						) : (
							<a href={workflowsHref}>{crumbText}</a>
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
							<MenuContent side="bottom" align="end">
								<MenuItem value="watch-petra">{copy.watchPetra}</MenuItem>
								{hasFlow && <MenuItem value="toggle-pause">{paused ? copy.resume : copy.pause}</MenuItem>}
								<MenuCheckboxItem
									value="toggle-guide"
									checked={guideOpen}
									onCheckedChange={() => setGuideOpen((current) => !current)}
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
					<div className="builder-guide-position" ref={guide}>
						<BuilderGuide
							locale={locale}
							phone={isPhone}
							onHide={() => {
								setGuideOpen(false);
								(guideButton.current?.getClientRects().length
									? guideButton.current
									: overflowButton.current
								)?.focus();
							}}
						/>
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
			<CommandPalette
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
```

### StepInspector.tsx

```tsx
"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	Button,
	Inspector,
	type InspectorField,
	kindLabel,
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectTrigger,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import { AGENT_ROLE_TO_SLUG, WORKFLOW_KIND_ICON, type WorkflowGraph, type WorkflowNode } from "@tensquads/ui/schemas";
import { builderCopy, type WorkflowLocale } from "./copy";
import type { StepSettings } from "./demo-workflows";

const squadmates = [
	{ value: "pisa", role: { en: "Orders", ar: "الطلبات" } },
	{ value: "delphi", role: { en: "Analytics", ar: "التحليلات" } },
	{ value: AGENT_ROLE_TO_SLUG.master, role: { en: "Coordinator", ar: "التنسيق" } },
] as const;

export function StepInspector({
	node,
	graph,
	settings,
	nameOf,
	locale,
	onTitle,
	onSettings,
	onConnections,
	onDuplicate,
	onDelete,
}: {
	node?: WorkflowNode;
	graph: WorkflowGraph;
	settings?: StepSettings;
	nameOf: (node: WorkflowNode) => string;
	locale: WorkflowLocale;
	onTitle: (value: string) => void;
	onSettings: (patch: Partial<StepSettings>) => void;
	onConnections: (port: number | undefined, targets: string[]) => void;
	onDuplicate: () => void;
	onDelete: () => void;
}) {
	const copy = builderCopy[locale];
	if (!node) return <Inspector title={copy.inspector} description={copy.emptySelection} fields={[]} locale={locale} />;
	const title = nameOf(node);
	const fields: InspectorField[] = [
		{ id: "title", type: "text", label: copy.title, value: node.title, onValueChange: onTitle },
	];
	if (node.kind === "agent") {
		fields.push({
			id: "squadmate",
			type: "select",
			label: copy.squadmate,
			value: settings?.squadmate ?? "",
			options: squadmates.map(({ value, role }) => ({
				value,
				label: `${squadmateCharacterName(value, locale)} · ${role[locale]}`,
			})),
			onValueChange: (value) => {
				const squadmate = squadmates.find((item) => item.value === value);
				if (squadmate) onSettings({ squadmate: squadmate.value });
			},
		});
	}
	fields.push({
		id: "instructions",
		type: "longtext",
		label: copy.instructions,
		value: settings?.instructions ?? "",
		onValueChange: (instructions) => onSettings({ instructions }),
	});

	const byId = new Map(graph.nodes.map((step) => [step.id, step]));
	const links = graph.edges.flatMap((edge) => {
		const from = byId.get(edge.from);
		const to = byId.get(edge.to);
		if (!from || !to || (from.id !== node.id && to.id !== node.id)) return [];
		const direction = from.id === node.id ? copy.to : copy.from;
		const peer = from.id === node.id ? to : from;
		const label = from.branches?.[edge.fromPort ?? 0] ?? copy.output;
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
				title={title}
				description={`${kindLabel(node.kind, locale)} · ${copy.selected}`}
				fields={fields}
				locale={locale}
				footer={
					<>
						<section className="builder-connections" aria-label={copy.connections}>
							<h3>{copy.connections}</h3>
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
								const prompt = label ? `+ ${copy.connect} · ${label}` : `+ ${copy.connect}`;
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
										<SelectTrigger aria-label={prompt} className="builder-connect-trigger">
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
								{copy.duplicate} <kbd>⌘D</kbd>
							</Button>
							<Button
								className="builder-delete"
								size="sm"
								variant="danger"
								onClick={onDelete}
								data-agent-confirm={copy.deleteConfirm(title)}
							>
								{copy.deleteStep} <kbd>⌫</kbd>
							</Button>
						</div>
					</>
				}
			/>
		</div>
	);
}
```

### BuilderGuide.tsx

```tsx
"use client";

import { Icon } from "@tensquads/ui/icons";
import { Button } from "@tensquads/ui/react";
import { builderCopy, type WorkflowLocale } from "./copy";

export function BuilderGuide({
	locale,
	phone = false,
	onHide,
}: {
	locale: WorkflowLocale;
	phone?: boolean;
	onHide: () => void;
}) {
	const copy = builderCopy[locale];
	const steps = phone ? copy.phoneSteps : copy.steps;
	return (
		<aside className="builder-guide" aria-labelledby="builder-guide-title">
			<div className="builder-guide__head">
				<h2 id="builder-guide-title">{copy.guideTitle}</h2>
				<Button variant="ghost" size="sm" onClick={onHide}>
					{copy.hideGuide}
					<Icon name="close" size={14} />
				</Button>
			</div>
			<ol>
				{steps.map(([step, instructions, shortcut]) => (
					<li key={step}>
						<div>
							<strong>{step}</strong>
							<kbd>{shortcut}</kbd>
						</div>
						<p>{instructions}</p>
					</li>
				))}
			</ol>
		</aside>
	);
}
```

### PetraRunPanel.tsx

```tsx
"use client";

import { AgentRun, type AgentRunStep, Badge, Squadmate } from "@tensquads/ui/react";
import type { AgentState } from "@tensquads/ui/schemas";
import { builderCopy, type WorkflowLocale } from "./copy";

export type PetraRunPhase = "planning" | "running" | "waiting" | "done" | "stopped";

const PETRA_SQUADMATE_STATE: Record<PetraRunPhase, AgentState> = {
	planning: "planning",
	running: "running",
	waiting: "waiting",
	done: "done",
	stopped: "idle",
};

export interface PetraRunPanelProps {
	locale: WorkflowLocale;
	phase: PetraRunPhase;
	steps: readonly AgentRunStep[];
	reducedMotion: boolean;
	onStop: () => void;
	onClose: () => void;
}

export function PetraRunPanel({ locale, phase, steps, reducedMotion, onStop, onClose }: PetraRunPanelProps) {
	const copy = builderCopy[locale];
	const active = phase === "planning" || phase === "running" || phase === "waiting";
	const squadmateState = PETRA_SQUADMATE_STATE[phase];
	const title =
		phase === "done" ? copy.petraDoneTitle : phase === "stopped" ? copy.petraStoppedTitle : copy.petraRunTitle;
	const runState = phase === "done" ? "done" : phase === "stopped" ? "paused" : "working";
	const phaseLabel =
		phase === "planning"
			? copy.petraPlanning
			: phase === "running"
				? copy.petraRunning
				: phase === "waiting"
					? copy.petraWaiting
					: phase === "stopped"
						? copy.petraStopped
						: copy.petraDone;
	const phaseTone =
		phase === "done" ? "success" : phase === "waiting" ? "warning" : phase === "stopped" ? "default" : "info";

	return (
		<aside
			className="builder-petra-log"
			aria-label={copy.petraPanelLabel}
			data-phase={phase}
			data-reduced-motion={reducedMotion ? "true" : undefined}
		>
			<div className="builder-petra-log__status">
				<Squadmate
					agent="petra"
					state={squadmateState}
					size={36}
					locale={locale}
					animated={!reducedMotion && (phase === "planning" || phase === "running")}
				/>
				<div className="builder-petra-log__meta">
					<strong>{title}</strong>
					<Badge tone={phaseTone} data-petra-phase={phase}>
						{phaseLabel}
					</Badge>
				</div>
			</div>
			<AgentRun
				agent="petra"
				title={title}
				state={runState}
				statusLabel={phaseLabel}
				steps={steps}
				compact
				locale={locale}
				action={active ? { label: copy.petraStop, icon: "pause", onClick: onStop } : undefined}
				secondaryAction={{ label: copy.petraClose, icon: "none", onClick: onClose }}
			/>
		</aside>
	);
}
```

### agent.ts

```ts
"use client";

import { type AgentAction, createAgent, registerTools } from "@ui-sdk/react/agent";

export type BuilderAgent = ReturnType<typeof createAgent>;
export type BuilderConfirmHandler = (
	step: AgentAction,
	context: { signal: AbortSignal },
) => boolean | Promise<boolean>;

let builderAgent: BuilderAgent | null = null;
let confirmHandler: BuilderConfirmHandler | null = null;

export function getBuilderAgent(): BuilderAgent {
	if (!builderAgent) {
		builderAgent = createAgent({
			allow: (step, context) => {
				if (!step.confirm) return true;
				return confirmHandler ? confirmHandler(step, context) : false;
			},
		});
	}
	return builderAgent;
}

export function setBuilderAgentConfirmHandler(handler: BuilderConfirmHandler | null): () => void {
	confirmHandler = handler;
	return () => {
		if (confirmHandler === handler) confirmHandler = null;
	};
}

export function registerBuilderAgentTools(): () => void {
	if (typeof document === "undefined") return () => {};
	return registerTools(getBuilderAgent(), {
		allow: (step) => !step.confirm,
	});
}
```

### copy.ts

```ts
export type WorkflowLocale = "en" | "ar";

export const builderCopy = {
	en: {
		workflows: "Workflows",
		nodesCrumb: "Nodes",
		listLead: "Open a demo workflow to explore the builder. The activity shown is sample data.",
		builderLead: "Edit this demo workflow in the browser. Changes reset when you leave the page.",
		guide: "Guide",
		guideTitle: "How to build a workflow",
		hideGuide: "Hide guide",
		siteMenuLabel: "Site navigation",
		moreActions: "Workflow actions",
		breadcrumbLabel: "Breadcrumb",
		pauseFlow: "Pause live flow",
		resumeFlow: "Resume live flow",
		steps: [
			["Add", "Drag a step from the palette, or press it", "A"],
			["Commands", "Jump to steps, run actions, or switch pages", "⌘K"],
			["Connect", "Drag from the dot on a step’s edge to the next step", "Inspector"],
			["Move", "Drag a step, or nudge it with the keyboard", "⇧ arrows"],
			["Delete", "Select a step and remove it", "⌫"],
			["Undo", "Take back any change", "⌘Z"],
		] as const,
		phoneSteps: [
			["Select", "Tap a step in the list to select it", "Tap"],
			["Open", "Open Inspector to edit settings, connections, or delete", "Inspector"],
			["Jump", "Use Search to jump to any step in the workflow", "Search"],
			["Add", "Use Add a step or Search commands to add a step", "A"],
		] as const,
		search: "Search",
		tidy: "Tidy layout",
		palette: "Add a step",
		paletteToolbar: "Step palette",
		focusPalette: "Focus step palette",
		inspector: "Inspector",
		emptySelection: "Select a step to edit its settings.",
		selected: "selected",
		title: "Title",
		squadmate: "Squadmate",
		instructions: "Instructions",
		connections: "Connections",
		connect: "Connect to a step",
		from: "From",
		to: "To",
		output: "output",
		duplicate: "Duplicate step",
		deleteStep: "Delete step",
		deleteConfirm: (title: string) => `Delete the step “${title}” and its connections?`,
		copyName: (title: string) => `${title} copy`,
		selectStep: (title: string) => `Select step: ${title}`,
		toolbar: "Canvas tools",
		pan: "Pan",
		select: "Select",
		undo: "Undo",
		redo: "Redo",
		addCommand: (label: string) => `Add ${label}`,
		jumpCommand: (name: string) => `Go to ${name}`,
		add: "Add node",
		jump: "Jump to",
		actions: "Actions",
		toggleTheme: "Toggle theme",
		draft: "Draft",
		live: "Live",
		running: "Running",
		paused: "Paused",
		pause: "Pause",
		resume: "Resume",
		needsYou: "Needs you",
		stepsLabel: "Workflow steps",
		canvas: "Workflow canvas",
		other: "Other",
		paletteLabels: {
			while: "While loop",
			end: "End step",
		},
		find: {
			placeholder: "Search steps, actions, and pages…",
			empty: "No matches",
			navigate: "navigate",
			select: "select",
			close: "close",
			title: "Search workflow",
		},
		watchPetra: "Watch Petra build",
		petraPanelLabel: "Petra build log",
		petraRunTitle: "Petra is building",
		petraDoneTitle: "Petra finished",
		petraStoppedTitle: "Run stopped",
		petraPlanning: "Planning",
		petraRunning: "Running",
		petraWaiting: "Waiting for your answer",
		petraDone: "Done",
		petraStopped: "Stopped",
		petraStop: "Stop run",
		petraClose: "Close Petra run",
		petraNewNodeTitle: "Order follow-up",
		petraNodeMissing: "The step no longer exists.",
		petraSelectionFailed: "Could not select the step.",
		petraChangeFailed: "The graph did not show the expected change.",
		petraSteps: {
			insert: "Insert an agent step",
			rename: (title: string) => `Rename step to “${title}”`,
			connect: (from: string, to: string) => `Connect “${from}” to “${to}”`,
			move: (title: string) => `Move “${title}” into place`,
			delete: (title: string) => `Delete “${title}” (asks you first)`,
		},
		petraDeleteApproved: (title: string) => `Confirmed — deleted “${title}”`,
		petraDeleteCancelled: (title: string) => `Cancelled — kept “${title}”`,
		petraConfirmTitle: "Confirm step deletion",
		petraCancel: "Cancel",
		petraConfirmDelete: "Confirm delete",
	},
	ar: {
		workflows: "مسارات العمل",
		nodesCrumb: "العقد",
		listLead: "يمكن فتح أي مسار لتجربة أداة البناء. الأرقام المعروضة بيانات تجريبية.",
		builderLead: "يمكن تعديل هذا المسار التجريبي في المتصفّح. تُستعاد حالته الأصلية عند مغادرة الصفحة.",
		guide: "الدليل",
		guideTitle: "كيفية بناء مسار عمل",
		hideGuide: "إخفاء الدليل",
		siteMenuLabel: "تنقّل الموقع",
		moreActions: "إجراءات مسار العمل",
		breadcrumbLabel: "مسار التنقّل",
		pauseFlow: "إيقاف التدفق مؤقتًا",
		resumeFlow: "استئناف التدفق",
		steps: [
			["إضافة", "يمكن سحب خطوة من القائمة أو الضغط عليها", "A"],
			["الأوامر", "انتقل للخطوات أو نفّذ الإجراءات أو الصفحات", "⌘K"],
			["ربط", "يبدأ السحب من النقطة على حافة الخطوة وينتهي عند الخطوة التالية", "لوحة الخصائص"],
			["نقل", "يمكن سحب الخطوة أو تحريكها بمفاتيح الأسهم", "⇧ الأسهم"],
			["حذف", "يمكن تحديد خطوة ثم حذفها", "⌫"],
			["تراجع", "يمكن التراجع عن أي تغيير", "⌘Z"],
		] as const,
		phoneSteps: [
			["تحديد", "يمكن الضغط على خطوة في القائمة لتحديدها", "ضغطة"],
			["فتح", "يمكن فتح لوحة الخصائص لتعديل الإعدادات والروابط أو الحذف", "لوحة الخصائص"],
			["الانتقال", "يمكن استخدام بحث للانتقال إلى أي خطوة في المسار", "بحث"],
			["إضافة", "يمكن استخدام إضافة خطوة أو أوامر الإضافة في بحث", "A"],
		] as const,
		search: "بحث",
		tidy: "ترتيب الخطوات",
		palette: "إضافة خطوة",
		paletteToolbar: "لوحة الخطوات",
		focusPalette: "التركيز على لوحة الخطوات",
		inspector: "لوحة الخصائص",
		emptySelection: "يمكن تحديد خطوة لتعديل إعداداتها.",
		selected: "محدّدة",
		title: "العنوان",
		squadmate: "عضو الفريق",
		instructions: "التعليمات",
		connections: "الروابط",
		connect: "ربط بخطوة",
		from: "من",
		to: "إلى",
		output: "المخرج",
		duplicate: "نسخ الخطوة",
		deleteStep: "حذف الخطوة",
		deleteConfirm: (title: string) => `هل تريد حذف خطوة «${title}» وروابطها؟`,
		copyName: (title: string) => `نسخة من ${title}`,
		selectStep: (title: string) => `تحديد الخطوة: ${title}`,
		toolbar: "أدوات مساحة العمل",
		pan: "تحريك العرض",
		select: "تحديد",
		undo: "تراجع",
		redo: "إعادة",
		addCommand: (label: string) => `أضف ${label}`,
		jumpCommand: (name: string) => `انتقل إلى ${name}`,
		add: "إضافة عقدة",
		jump: "الانتقال إلى",
		actions: "الإجراءات",
		toggleTheme: "تبديل المظهر",
		draft: "مسودة",
		live: "منشور",
		running: "قيد التشغيل",
		paused: "متوقف مؤقتًا",
		pause: "إيقاف مؤقت",
		resume: "استئناف",
		needsYou: "بانتظارك",
		stepsLabel: "خطوات سير العمل",
		canvas: "مساحة بناء المسار",
		other: "أخرى",
		paletteLabels: {
			while: "حلقة تكرار",
			end: "خطوة النهاية",
		},
		find: {
			placeholder: "ابحث في الخطوات والإجراءات والصفحات…",
			empty: "لا توجد نتائج",
			navigate: "تنقّل",
			select: "اختيار",
			close: "إغلاق",
			title: "البحث في مسار العمل",
		},
		watchPetra: "شاهد بترا تبني",
		petraPanelLabel: "سجل بناء بترا",
		petraRunTitle: "بترا تبني المسار",
		petraDoneTitle: "أنهت بترا البناء",
		petraStoppedTitle: "توقف التشغيل",
		petraPlanning: "تخطيط",
		petraRunning: "قيد العمل",
		petraWaiting: "بانتظار إجابتك",
		petraDone: "تم",
		petraStopped: "متوقف",
		petraStop: "إيقاف التشغيل",
		petraClose: "إغلاق تشغيل بترا",
		petraNewNodeTitle: "متابعة الطلب",
		petraNodeMissing: "لم تعد الخطوة موجودة.",
		petraSelectionFailed: "تعذّر تحديد الخطوة.",
		petraChangeFailed: "لم يظهر التغيير المتوقع في المخطط.",
		petraSteps: {
			insert: "إدراج خطوة وكيل",
			rename: (title: string) => `إعادة تسمية الخطوة إلى «${title}»`,
			connect: (from: string, to: string) => `ربط «${from}» بـ «${to}»`,
			move: (title: string) => `نقل «${title}» إلى موضعها`,
			delete: (title: string) => `حذف «${title}» (يطلب موافقتك أولًا)`,
		},
		petraDeleteApproved: (title: string) => `تم التأكيد — حُذفت «${title}»`,
		petraDeleteCancelled: (title: string) => `أُلغي الحذف — أُبقيت «${title}»`,
		petraConfirmTitle: "تأكيد حذف الخطوة",
		petraCancel: "إلغاء",
		petraConfirmDelete: "تأكيد الحذف",
	},
};
```

### demo-workflows.ts

```ts
import type { CanvasNodeState } from "@tensquads/ui/react";
import type { AgentSlug, WorkflowGraph, WorkflowNode, WorkflowNodeKind } from "@tensquads/ui/schemas";
import type { WorkflowLocale } from "./copy";

export const workflowIds = ["support", "orders", "onboarding"] as const;
export type WorkflowId = (typeof workflowIds)[number];
export type StepSettings = { instructions: string; squadmate?: AgentSlug };
export type WorkflowDocument = { graph: WorkflowGraph; settings: Record<string, StepSettings> };

export function isWorkflowId(id: string): id is WorkflowId {
	return workflowIds.some((workflow) => workflow === id);
}

const names = {
	support: { en: "Support triage", ar: "فرز طلبات الدعم" },
	orders: { en: "Order review", ar: "مراجعة الطلبات" },
	onboarding: { en: "Store onboarding", ar: "تهيئة المتجر" },
};

const descriptions = {
	support: { en: "Route support requests by topic", ar: "توجيه طلبات الدعم حسب الموضوع" },
	orders: { en: "Review incoming orders", ar: "مراجعة الطلبات الواردة" },
	onboarding: { en: "Prepare a new store", ar: "إعداد متجر جديد" },
};

export function demoWorkflow(id: WorkflowId, locale: WorkflowLocale) {
	const ar = locale === "ar";
	const numberLocale = ar ? "ar-EG-u-nu-arab" : "en-US";
	const node = (
		id: string,
		kind: WorkflowNodeKind,
		title: string,
		x: number,
		y: number,
		meta?: string,
		branches?: string[],
	): WorkflowNode => ({ id, kind, title, position: { x, y }, meta, branches });
	const start = node("start", "start", ar ? "البداية" : "Start", 292, 346);
	const end = node("end", "end", ar ? "النهاية" : "End", 948, 346);
	const support: WorkflowDocument = {
		graph: {
			nodes: [
				start,
				node(
					"classify",
					"classify",
					ar ? "تصنيف الطلب" : "Classify request",
					448,
					304,
					ar ? "منطق · تصنيف" : "Logic · classify",
					ar ? ["استرداد", "سؤال", "أخرى"] : ["Refund", "Question", "Other"],
				),
				node(
					"refund",
					"agent",
					ar ? "وكيل الاسترداد" : "Refund agent",
					700,
					240,
					ar ? "وكيل · بيزا" : "Agent · Pisa",
				),
				node(
					"faq",
					"agent",
					ar ? "إجابة من الأسئلة الشائعة" : "Answer from FAQ",
					700,
					346,
					ar ? "وكيل · دلفي" : "Agent · Delphi",
				),
				node(
					"approval",
					"user-approval",
					ar ? "طلب قرار بشري" : "Ask a person",
					700,
					458,
					ar ? "منطق · موافقة المستخدم" : "Logic · user approval",
				),
				end,
			],
			edges: [
				{ id: "start-classify", from: "start", to: "classify" },
				{ id: "classify-refund", from: "classify", fromPort: 0, to: "refund" },
				{ id: "classify-faq", from: "classify", fromPort: 1, to: "faq" },
				{ id: "classify-approval", from: "classify", fromPort: 2, to: "approval" },
				{ id: "refund-end", from: "refund", to: "end" },
				{ id: "faq-end", from: "faq", to: "end" },
				{ id: "approval-end", from: "approval", to: "end" },
			],
		},
		settings: {
			refund: {
				squadmate: "pisa",
				instructions: ar
					? "راجع الطلب ونفّذ عمليات الاسترداد حتى ٢٠ دولارًا، واطلب موافقة بشرية على أي مبلغ أكبر."
					: "Check the order, refund up to $20 on your own, and ask a person above that.",
			},
			faq: { squadmate: "delphi", instructions: ar ? "أجب من دليل الأسئلة الشائعة." : "Answer from the FAQ." },
		},
	};
	const orders = id === "orders";
	const middle = orders
		? node("review", "agent", ar ? "مراجعة الطلب" : "Review order", 500, 346, ar ? "وكيل · بيزا" : "Agent · Pisa")
		: node(
				"prepare",
				"set-state",
				ar ? "تهيئة الإعدادات" : "Prepare settings",
				500,
				346,
				ar ? "بيانات · تعيين الحالة" : "Data · set state",
			);
	const document: WorkflowDocument =
		id === "support"
			? support
			: {
					graph: {
						nodes: [start, middle, { ...end, position: { x: 765, y: 346 } }],
						edges: [
							{ id: "start-middle", from: "start", to: middle.id },
							{ id: "middle-end", from: middle.id, to: "end" },
						],
					},
					settings: orders ? { review: { squadmate: "pisa", instructions: "" } } : {},
				};
	const edgeActivity: Record<string, number> =
		id === "support"
			? {
					"start-classify": 24,
					"classify-refund": 18,
					"classify-approval": 6,
					"refund-end": 18,
				}
			: orders
				? { "start-middle": 14, "middle-end": 14 }
				: {};
	const nodeStates: Record<string, CanvasNodeState> =
		id === "support"
			? {
					start: "done",
					classify: "done",
					refund: "running",
					approval: "needs-you",
				}
			: orders
				? { start: "done", review: "running" }
				: {};
	const number = new Intl.NumberFormat(numberLocale);
	const percent = new Intl.NumberFormat(numberLocale, { style: "percent" });
	return {
		id,
		name: names[id][locale],
		meta: descriptions[id][locale],
		status: orders ? ("live" as const) : ("draft" as const),
		document,
		edgeActivity,
		nodeStates,
		initialSelection: id === "support" ? "refund" : middle.id,
		stats: [
			{ label: ar ? "التشغيل خلال ٧ أيام" : "Runs in 7 days", value: number.format(orders ? 24 : 0) },
			{
				label: ar ? "نسبة اجتياز التقييم" : "Grader pass rate",
				value: orders ? percent.format(0.96) : "—",
			},
			{ label: ar ? "آخر تشغيل" : "Last run", value: orders ? (ar ? "أمس" : "Yesterday") : "—" },
		] as const,
	};
}

export type DemoWorkflow = ReturnType<typeof demoWorkflow>;
```

### node-accessible-names.ts

```ts
import { kindLabel } from "@tensquads/ui/react";
import type { WorkflowNode } from "@tensquads/ui/schemas";
import type { WorkflowLocale } from "./copy";

export function nodeAccessibleNames(nodes: readonly WorkflowNode[], locale: WorkflowLocale): Map<string, string> {
	const titled = nodes.map((node) => ({ node, title: node.title.trim() || kindLabel(node.kind, locale) }));
	const totals = new Map<string, number>();
	for (const { title } of titled) totals.set(title, (totals.get(title) ?? 0) + 1);
	const reserved = new Set(titled.filter(({ title }) => totals.get(title) === 1).map(({ title }) => title));
	const numbers = new Intl.NumberFormat(locale, { numberingSystem: locale === "ar" ? "arab" : "latn" });
	return new Map(
		titled.map(({ node, title }) => {
			if (totals.get(title) === 1) return [node.id, title];
			let order = 1;
			let name = `${title} (${numbers.format(order)})`;
			while (reserved.has(name)) name = `${title} (${numbers.format(++order)})`;
			reserved.add(name);
			return [node.id, name];
		}),
	);
}
```

### history.ts

```ts
import type { CanvasConnection } from "@tensquads/ui/react";
import type { WorkflowGraph } from "@tensquads/ui/schemas";
import type { WorkflowDocument } from "./demo-workflows";

type History = {
	past: WorkflowDocument[];
	present: WorkflowDocument;
	future: WorkflowDocument[];
	group?: object;
};

type Edit = {
	type: "edit";
	update: (document: WorkflowDocument) => WorkflowDocument;
	group?: object;
};

export function initialHistory(document: WorkflowDocument): History {
	return { past: [], present: document, future: [] };
}

export function updateHistory(history: History, action: Edit | { type: "undo" | "redo" }) {
	if (action.type === "edit") {
		const present = action.update(history.present);
		if (present === history.present) return history;
		const coalesced = action.group && action.group === history.group;
		return {
			past: coalesced ? history.past : [...history.past, history.present],
			present,
			future: [],
			group: action.group,
		};
	}
	const undo = action.type === "undo";
	const source = undo ? history.past : history.future;
	const present = source.at(-1);
	if (!present) return history;
	return {
		past: undo ? source.slice(0, -1) : [...history.past, history.present],
		present,
		future: undo ? [...history.future, history.present] : source.slice(0, -1),
	};
}

export function addConnection(graph: WorkflowGraph, connection: CanvasConnection): WorkflowGraph {
	const { from, to, fromPort } = connection;
	if (graph.edges.some((edge) => edge.from === from && edge.to === to && edge.fromPort === fromPort)) return graph;
	const id = JSON.stringify([from, fromPort, to]);
	return { ...graph, edges: [...graph.edges, { ...connection, id }] };
}
```

### viewport.ts

```ts
import {
	type CanvasViewport,
	DEFAULT_NODE_WIDTH,
	graphBounds,
	type NodeSize,
	nodeHeight,
} from "@tensquads/ui/react";
import type { WorkflowNode } from "@tensquads/ui/schemas";

export function fitSteps(
	nodes: WorkflowNode[],
	sizes: Record<string, NodeSize>,
	area: { x: number; y: number; width: number; height: number },
	maxZoom: number,
): CanvasViewport | undefined {
	const bounds = graphBounds(
		nodes.map((node) => ({
			...node.position,
			width: sizes[node.id]?.width ?? DEFAULT_NODE_WIDTH,
			height: sizes[node.id]?.height ?? nodeHeight(node),
		})),
	);
	if (!bounds) return;
	const zoom = Math.max(0.5, Math.min(maxZoom, area.width / bounds.width, area.height / bounds.height));
	return {
		x: area.x + (area.width - bounds.width * zoom) / 2 - bounds.x * zoom,
		y: area.y + (area.height - bounds.height * zoom) / 2 - bounds.y * zoom,
		zoom,
	};
}
```

### workflow-builder.css

```css
@layer tensquads {
	.builder {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-block-size: 0;
		min-inline-size: 0;
	}
	.builder-bar {
		box-sizing: border-box;
		flex: none;
		inline-size: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ts-space-3);
		block-size: var(--ts-space-12);
		padding-inline: var(--ts-space-6);
		background: var(--ts-surface);
		border-block-end: 1px solid var(--ts-border-subtle);
	}
	.builder-bar__start,
	.builder-bar__end,
	.builder-bar__actions {
		display: flex;
		align-items: center;
		gap: var(--ts-space-2);
		min-inline-size: 0;
	}
	.builder-bar__end {
		flex: none;
	}
	.builder-bar__overflow {
		display: none;
	}
	.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger {
		block-size: var(--ts-control-sm);
		padding-inline: 0;
		aspect-ratio: 1;
		font-size: var(--ts-button-sm-font-size);
		line-height: var(--ts-button-sm-line-height);
		letter-spacing: var(--ts-button-sm-letter-spacing);
	}
	.builder-icon-btn {
		inline-size: var(--ts-control-sm);
		block-size: var(--ts-control-sm);
		padding-inline: 0;
		border-radius: var(--ts-radius-md);
		flex: none;
	}
	.builder-crumb {
		display: inline-flex;
		align-items: center;
		gap: var(--ts-space-1-5);
		min-inline-size: 0;
		color: var(--ts-text-secondary);
		font-size: var(--ts-text-sm-font-size);
		white-space: nowrap;
	}
	.builder-crumb a {
		color: inherit;
		text-decoration: none;
		border-radius: var(--ts-radius-sm);
		padding-inline: var(--ts-space-1);
	}
	.builder-crumb a:hover {
		color: var(--ts-text-emphasis);
		background: var(--ts-ghost-hover);
	}
	.builder-crumb__sep {
		color: var(--ts-text-tertiary);
	}
	.builder-crumb h1 {
		margin: 0;
		color: var(--ts-text-emphasis);
		font-size: inherit;
		font-weight: var(--ts-panel-title-font-weight);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.builder-status {
		flex: none;
	}
	.builder-icon-swap {
		display: inline-grid;
		place-items: center;
		inline-size: var(--ts-icon-xs);
		block-size: var(--ts-icon-xs);
		flex: none;
	}
	.builder kbd {
		display: inline-block;
		padding-block: 0;
		padding-inline: var(--ts-space-1);
		border: 1px solid var(--ts-border);
		border-radius: var(--ts-radius-xs);
		background: var(--ts-surface);
		color: var(--ts-text-secondary);
		font-family: var(--ts-font-mono);
		font-size: var(--ts-text-xs-font-size);
		line-height: var(--ts-text-xs-line-height);
		unicode-bidi: isolate;
		direction: ltr;
		white-space: nowrap;
	}
	/* Monospace fallbacks break Arabic letter joining; Arabic hints use the sans stack. */
	.builder kbd:lang(ar) {
		font-family: var(--ts-font-sans);
	}
	.builder-bar__actions button {
		gap: var(--ts-space-2);
	}
	.builder-stage {
		--builder-panel-gutter: var(--ts-space-6);
		--builder-panel-gap: var(--ts-space-5);
		--builder-palette-width: calc(var(--ts-palette-width) + var(--ts-space-4));
		--builder-inspector-width: var(--ts-inspector-width);
		position: relative;
		flex: 1;
		min-block-size: 0;
		isolation: isolate;
	}
	.builder-stage .ts-canvas {
		position: absolute;
		inset: 0;
	}
	.builder-stage .ts-node {
		max-inline-size: 16rem;
	}
	.builder-stage .ts-node__title,
	.builder-stage .ts-node__meta {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.builder-palette,
	.builder-inspector,
	.builder-guide-position {
		position: absolute;
		inset-block-start: var(--builder-panel-gap);
	}
	.builder-palette {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--ts-space-1);
		inset-inline-start: var(--builder-panel-gutter);
		inline-size: var(--builder-palette-width);
		max-block-size: calc(100% - 2 * var(--builder-panel-gap));
		box-sizing: border-box;
		padding: var(--ts-space-2);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-2xl);
		background: var(--ts-panel);
		box-shadow: var(--ts-shadow-overlay);
	}
	.builder-stage:has(.ts-minimap) .builder-palette {
		max-block-size: calc(100% - 2 * var(--builder-panel-gap) - 110px);
	}
	.builder-palette .ts-palette {
		inline-size: 100%;
		padding: 0 var(--ts-space-1);
		border: 0;
		border-radius: 0;
		background: transparent;
	}
	.builder-palette .builder-palette-search {
		flex: none;
		justify-content: space-between;
		inline-size: 100%;
		border-radius: var(--ts-radius-md);
	}
	.builder-inspector {
		inset-block-end: var(--builder-panel-gap);
		inset-inline-end: var(--builder-panel-gutter);
		inline-size: var(--builder-inspector-width);
		pointer-events: none;
	}
	.builder-inspector .ts-inspector {
		inline-size: 100%;
		box-shadow: var(--ts-shadow-overlay);
		pointer-events: auto;
		overflow-wrap: anywhere;
	}
	.builder-step-inspector {
		position: relative;
		block-size: 100%;
	}
	.builder-step-inspector .ts-inspector {
		block-size: 100%;
	}
	.builder-step-inspector .ts-inspector__head {
		padding-inline-start: var(--ts-space-10);
	}
	.builder-inspector-icon,
	.builder-kind-icon {
		display: grid;
		flex: none;
		place-items: center;
		inline-size: var(--ts-control-sm);
		block-size: var(--ts-control-sm);
		border-radius: var(--ts-radius-md);
		background: var(--builder-kind-tint, var(--ts-tint-end));
		color: var(--ts-node-ink);
	}
	.builder-inspector-icon {
		position: absolute;
		inset-block-start: var(--ts-space-4);
		inset-inline-start: var(--ts-space-4);
	}
	.builder-kind-icon {
		inline-size: var(--ts-control-xs);
		block-size: var(--ts-control-xs);
	}
	:is(.builder-inspector-icon, .builder-kind-icon)[data-kind="agent"] {
		--builder-kind-tint: var(--ts-tint-agent);
	}
	:is(.builder-inspector-icon, .builder-kind-icon)[data-kind="note"] {
		--builder-kind-tint: var(--ts-tint-note);
	}
	:is(.builder-inspector-icon, .builder-kind-icon):is(
		[data-kind="classify"],
		[data-kind="if-else"],
		[data-kind="while"],
		[data-kind="user-approval"]
	) {
		--builder-kind-tint: var(--ts-tint-logic);
	}
	:is(.builder-inspector-icon, .builder-kind-icon):is(
		[data-kind="mcp"],
		[data-kind="file-search"],
		[data-kind="guardrails"]
	) {
		--builder-kind-tint: var(--ts-tint-tool);
	}
	:is(.builder-inspector-icon, .builder-kind-icon):is([data-kind="transform"], [data-kind="set-state"]) {
		--builder-kind-tint: var(--ts-tint-data);
	}
	.builder-step-inspector .ts-inspector__footer {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: 0;
		border: 0;
	}
	.builder-connections h3 {
		margin-block: 0 var(--ts-space-2);
		font-size: var(--ts-field-label-font-size);
		font-weight: var(--ts-field-label-font-weight);
	}
	.builder-connections ul {
		display: grid;
		gap: var(--ts-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.builder-connections li {
		display: flex;
		justify-content: space-between;
		gap: var(--ts-space-2);
		padding: var(--ts-space-2);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-md);
		font-size: var(--ts-text-sm-font-size);
	}
	.builder-connections li span:last-child {
		color: var(--ts-text-secondary);
	}
	.builder-connections .builder-connect-trigger {
		justify-content: space-between;
		inline-size: 100%;
		margin-block-start: var(--ts-space-1);
		border: 1px dashed var(--ts-border);
		border-radius: var(--ts-radius-md);
		color: var(--ts-text-secondary);
	}
	.builder-connect-trigger span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.builder-inspector-actions {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--ts-space-2);
		margin-block-start: auto;
		padding-block-start: var(--ts-space-3);
		border-block-start: 1px solid var(--ts-border-subtle);
	}
	.builder-inspector-actions button {
		gap: var(--ts-space-1);
	}
	.builder-guide-position {
		inset-inline: calc(var(--builder-palette-width) + var(--builder-panel-gutter) + var(--builder-panel-gap))
			calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--builder-panel-gap));
		max-inline-size: 38.75rem;
		margin-inline: auto;
	}
	.builder-guide {
		padding: var(--ts-space-3) var(--ts-space-4);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-2xl);
		background: var(--ts-surface-elevated);
		box-shadow: var(--ts-shadow-overlay);
	}
	.builder-guide__head,
	.builder-guide li div {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--ts-space-1);
	}
	.builder-guide__head button {
		gap: var(--ts-space-1);
	}
	.builder-guide h2 {
		margin: 0;
		font-size: var(--ts-text-sm-font-size);
		color: var(--ts-text-emphasis);
	}
	.builder-guide ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--ts-space-1-5);
		margin: var(--ts-space-1) 0 0;
		padding: 0;
		list-style: none;
	}
	.builder-guide li {
		padding: var(--ts-space-1-5) var(--ts-space-2);
		border-radius: var(--ts-radius-md);
		background: var(--ts-surface-secondary);
		font-size: var(--ts-text-xs-font-size);
		line-height: var(--ts-text-xs-line-height);
	}
	.builder-guide p {
		margin: var(--ts-space-1) 0 0;
		color: var(--ts-text-secondary);
	}
	.builder-petra-log {
		position: absolute;
		inset-block-start: var(--builder-panel-gap);
		inset-inline-end: calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--ts-space-3));
		inline-size: min(
			19rem,
			calc(
				100% -
				var(--builder-palette-width) -
				var(--builder-inspector-width) -
				2 *
				var(--builder-panel-gutter) -
				var(--ts-space-6)
			)
		);
		max-block-size: calc(100% - 2 * var(--builder-panel-gap) - var(--ts-space-14));
		overflow-y: auto;
		display: grid;
		gap: var(--ts-space-2);
		box-sizing: border-box;
		padding: var(--ts-space-3);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-2xl);
		background: var(--ts-panel);
		box-shadow: var(--ts-shadow-overlay);
		z-index: 1;
	}
	.builder-petra-log__status {
		display: flex;
		align-items: center;
		gap: var(--ts-space-2-5);
	}
	.builder-petra-log__meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ts-space-2);
		flex: 1;
		min-inline-size: 0;
	}
	.builder-petra-log__meta strong {
		color: var(--ts-text-emphasis);
		font-size: var(--ts-text-sm-font-size);
		font-weight: 600;
	}
	.builder-petra-log .ts-agent-run {
		box-shadow: none;
	}
	.builder-stage .builder-toolbar {
		position: absolute;
		inset-block-end: var(--builder-panel-gap);
		inset-inline: var(--builder-palette-width) var(--builder-inspector-width);
		inline-size: max-content;
		margin-inline: auto;
	}
	.builder-stage .ts-minimap {
		inset-block-end: var(--builder-panel-gap);
		inset-inline-start: var(--builder-panel-gutter);
		inline-size: min(180px, 36vw);
	}
	.builder-phone-flow {
		display: grid;
		align-content: start;
		padding-block: calc(var(--builder-panel-gap) * 2 + var(--ts-control-md)) var(--ts-space-6);
		padding-inline: var(--ts-space-4);
		block-size: 100%;
		overflow-y: auto;
		box-sizing: border-box;
		background: var(--ts-canvas);
	}
	.builder-phone-item {
		display: grid;
	}
	.builder-phone-conn {
		display: flex;
		justify-content: center;
		block-size: var(--ts-space-3);
	}
	.builder-phone-conn::before {
		content: "";
		inline-size: 2px;
		block-size: 100%;
		border-radius: var(--ts-radius-full);
		background: var(--ts-edge);
	}
	.builder-phone-conn[data-path="true"]::before {
		background: var(--ts-info-solid);
	}
	.builder-phone-conn[data-paused="true"]::before {
		background: var(--ts-border-strong);
	}
	[data-slot="button"].builder-phone-step {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ts-space-2-5);
		inline-size: 100%;
		block-size: auto;
		padding: var(--ts-space-2-5) var(--ts-space-3);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-xl);
		background: var(--ts-surface);
		color: var(--ts-text-emphasis);
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	[data-slot="button"].builder-phone-step:hover {
		background: var(--ts-surface);
		border-color: var(--ts-border);
	}
	[data-slot="button"].builder-phone-step[data-path="true"] {
		border-color: var(--ts-info-solid);
	}
	[data-slot="button"].builder-phone-step[data-state="needs-you"] {
		border-color: var(--ts-warning-solid);
	}
	[data-slot="button"].builder-phone-step[data-paused="true"] {
		border-color: var(--ts-border-strong);
	}
	[data-slot="button"].builder-phone-step[aria-pressed="true"] {
		box-shadow: var(--ts-shadow-node-selected);
	}
	[data-slot="button"].builder-phone-step:focus-visible {
		outline: 2px solid var(--ts-ring);
		outline-offset: 2px;
	}
	.builder-phone-step__main {
		display: flex;
		align-items: center;
		gap: var(--ts-space-2-5);
		min-inline-size: 0;
	}
	.builder-phone-step__copy {
		min-inline-size: 0;
	}
	.builder-phone-step__copy strong {
		display: block;
		color: var(--ts-text-emphasis);
		font-size: var(--ts-text-sm-font-size);
		font-weight: 500;
	}
	.builder-phone-step__copy span {
		display: block;
		color: var(--ts-text-secondary);
		font-size: var(--ts-text-xs-font-size);
	}
	.builder-mobile-switches {
		display: none;
	}
	@keyframes builder-icon-pop {
		from {
			opacity: 0;
			transform: scale(0.5);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	@keyframes builder-guide-enter {
		from {
			opacity: 0;
			transform: translateY(calc(-1 * var(--ts-space-2)));
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes builder-fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.builder-icon-swap {
			animation: builder-icon-pop var(--ts-duration-basic) var(--ts-ease-move);
		}
		.builder-guide {
			animation: builder-guide-enter var(--ts-duration-enter) var(--ts-ease-enter);
		}
		.builder-petra-log {
			animation: builder-guide-enter var(--ts-duration-enter) var(--ts-ease-enter);
		}
		.builder-stage[data-tidying] .ts-canvas__node {
			transition:
				inset-inline-start var(--ts-duration-basic) var(--ts-ease-move),
				inset-block-start var(--ts-duration-basic) var(--ts-ease-move);
		}
		.builder-stage[data-tidying] .ts-canvas__world {
			transition: transform var(--ts-duration-basic) var(--ts-ease-move);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.builder-guide {
			animation: builder-fade var(--ts-duration-enter) var(--ts-ease-enter);
		}
		.builder-petra-log {
			animation: none;
		}
	}
	@media (max-width: 71rem) {
		.builder-stage {
			--builder-panel-gap: var(--ts-space-3);
			--builder-inspector-width: min(21rem, calc(100% - 2 * var(--builder-panel-gutter)));
		}
		.builder-mobile-switches {
			position: absolute;
			inset-block-start: var(--builder-panel-gap);
			inset-inline: var(--builder-panel-gutter);
			display: flex;
			justify-content: space-between;
			gap: var(--ts-space-2);
		}
		.builder-palette,
		.builder-inspector {
			display: none;
			inset-block-start: calc(var(--builder-panel-gap) * 2 + var(--ts-control-md));
		}
		.builder-palette[data-sheet-open="true"],
		.builder-inspector[data-sheet-open="true"] {
			display: flex;
			z-index: 1;
		}
		.builder-inspector > * {
			inline-size: 100%;
		}
		.builder-palette {
			max-block-size: calc(100% - calc(2 * var(--ts-space-10)));
		}
		.builder-guide-position {
			inset-block-start: calc(var(--builder-panel-gap) * 2 + var(--ts-control-md));
			inset-inline: var(--builder-panel-gutter);
		}
		.builder-petra-log {
			inset-block-start: calc(var(--builder-panel-gap) * 2 + var(--ts-control-md));
			inset-inline-end: var(--builder-panel-gutter);
			inline-size: min(20rem, calc(100% - 2 * var(--builder-panel-gutter)));
			z-index: 2;
		}
		.builder-stage .builder-toolbar {
			inset-inline: 0;
		}
		.builder-stage .ts-minimap {
			inset-block-end: calc(2 * var(--ts-space-10));
		}
	}
	@media (max-width: 63.9375rem) {
		.builder-bar {
			padding-inline: var(--ts-space-4);
			gap: var(--ts-space-2);
		}
		.builder-bar__actions {
			display: none;
		}
		.builder-bar__overflow {
			display: flex;
			align-items: center;
		}
		.builder-stage {
			--builder-panel-gutter: var(--ts-space-4);
		}
	}
	@media (max-width: 40rem) {
		.builder-stage[data-phone="true"] {
			display: flex;
			flex-direction: column;
			overflow-y: auto;
			background: var(--ts-canvas);
		}
		.builder-stage[data-phone="true"] .builder-mobile-switches {
			position: static;
			padding: var(--ts-space-3) var(--ts-space-4) 0;
			order: 1;
		}
		.builder-stage[data-phone="true"] .builder-phone-flow {
			padding-block: var(--ts-space-3) var(--ts-space-4);
			block-size: auto;
			overflow: visible;
			order: 2;
		}
		.builder-stage[data-phone="true"] .builder-guide-position {
			position: static;
			margin: 0 var(--ts-space-4) var(--ts-space-4);
			order: 3;
		}
		.builder-stage[data-phone="true"] .builder-petra-log {
			position: static;
			inline-size: auto;
			max-block-size: none;
			margin: var(--ts-space-3) var(--ts-space-4) 0;
			order: 1;
		}
		.builder-stage[data-phone="true"] .builder-palette[data-sheet-open="true"],
		.builder-stage[data-phone="true"] .builder-inspector[data-sheet-open="true"] {
			z-index: 2;
		}
	}
	@media (max-width: 34rem) {
		.builder-guide ol {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.builder-guide {
			padding: var(--ts-space-2);
		}
	}
}
```

## Layout and responsive behavior

Below 1024px, the builder actions move into the "Workflow actions" menu, whose library `MenuTrigger` uses the compact icon-only rule `.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger` in `workflow-builder.css`, with `--ts-control-sm` for height, zero inline padding, a square aspect ratio, and the `--ts-button-sm-font-size`, `--ts-button-sm-line-height`, and `--ts-button-sm-letter-spacing` tokens.

### Regions and sizes

- **Builder bar (`.builder-bar`)**: `block-size: var(--ts-space-12)` (`48px`), `padding-inline: var(--ts-space-6)` (`24px`), `--ts-surface` background with a `1px solid var(--ts-border-subtle)` bottom border. The breadcrumb `h1` uses `--ts-text-sm-font-size` with `--ts-panel-title-font-weight`.
- **Stage (`.builder-stage`)**: sets `--builder-panel-gutter: var(--ts-space-6)` (`24px`), `--builder-panel-gap: var(--ts-space-5)` (`20px`), `--builder-palette-width: calc(var(--ts-palette-width) + var(--ts-space-4))`, `--builder-inspector-width: var(--ts-inspector-width)`.
- **Nodes**: capped at `max-inline-size: 16rem` (`256px`), with title and meta ellipsized.
- **MiniMap**: `placement="start"`, `inline-size: min(180px, 36vw)`, aligned to `--builder-panel-gutter` and `--builder-panel-gap`. When `.ts-minimap` is present, `.builder-palette` shortens by `110px` (`max-block-size: calc(100% - 2 * var(--builder-panel-gap) - 110px)`).
- **Guide card (`.builder-guide`)**: open by default (`guideOpen = true`). Centered between the palette and inspector, `max-inline-size: 38.75rem`, `background: var(--ts-surface-elevated)`, `border-radius: var(--ts-radius-2xl)`, `box-shadow: var(--ts-shadow-overlay)`, 3-column step grid (`repeat(3, minmax(0, 1fr))`).
- **Petra side log (`.builder-petra-log`)**: opens when "Watch Petra build" runs (closing the guide). Floats beside the Inspector at `inset-block-start: var(--builder-panel-gap)`, `inset-inline-end: calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--ts-space-3))`, `inline-size` capped at `19rem`, `max-block-size: calc(100% - 2 * var(--builder-panel-gap) - var(--ts-space-14))`, `padding: var(--ts-space-3)`, `--ts-panel` background, `--ts-radius-2xl`, and `--ts-shadow-overlay`.
- **Initial viewport**: stays at `{ x: 0, y: 0, zoom: 1 }` only when the stage is at least `1380 × 620` px; otherwise `fitSteps` fits all nodes within the unobstructed stage area at zoom `0.5` to `1`.

### Breakpoints

- **`<= 71rem` (`1136px`)**: `--builder-panel-gap` drops to `--ts-space-3` (`12px`); `--builder-inspector-width` becomes `min(21rem, calc(100% - 2 * var(--builder-panel-gutter)))`; `.builder-mobile-switches` (`Add a step` and `Inspector` buttons) appears; Palette and Inspector become toggleable overlay sheets (`data-sheet-open="true"`); `.builder-petra-log` sits at `inset-inline-end: var(--builder-panel-gutter)` with `inline-size: min(20rem, calc(100% - 2 * var(--builder-panel-gutter)))`.
- **`<= 63.9375rem` (`1023px`)**: `.builder-bar` inline padding drops to `--ts-space-4` (`16px`); `--builder-panel-gutter` drops to `--ts-space-4` (`16px`); `.builder-bar__actions` hides and `.builder-bar__overflow` (`Workflow actions` menu) appears.
- **`<= 40rem` (`640px`, phone)**: `window.matchMedia("(max-width: 40rem)")` switches the idle stage from `Canvas` to the vertical `.builder-phone-flow` step list (`data-phone="true"`), with switches and `.builder-petra-log` (`position: static`, `order: 1`), step list (`order: 2`), and guide (`order: 3`).
- **`<= 34rem` (`544px`)**: `.builder-guide ol` switches to 2 columns (`repeat(2, minmax(0, 1fr))`) and `.builder-guide` padding reduces to `--ts-space-2`.

### Palette order, placement rules, and shortcuts

- **Palette sections**: `paletteSections(locale)` reorders `DEFAULT_PALETTE_SECTIONS` to **Core**, **Logic** (`classify` sorted first), **Tools**, **Data**, then **Other** (`note`, `end`). In this template, `while` is labeled `"While loop"` / `"حلقة تكرار"` and `end` is labeled `"End step"` / `"خطوة النهاية"`.
- **New step placement**: when inserted without a drop coordinate while a step is selected, the new step is placed at `{ x: Math.ceil(active.position.x + activeWidth + 40), y: active.position.y }`. Otherwise it is centered at the drop point or stage center. New branching kinds receive default branches: `classify` (`Match` / `Other`, `مطابق` / `أخرى`), `if-else` (`If` / `Else`, `نعم` / `وإلا`), `guardrails` (`Pass` / `Block`, `اجتياز` / `إيقاف`).
- **Duplicate placement**: offset by `+40` on x and `+80` on y, named `"<title> copy"` (`"نسخة من <title>"`), copying step settings.
- **Inspector footer pattern**: `StepInspector` overlays a kind-icon tile (`.builder-inspector-icon`) at the head's inline start (`padding-inline-start: var(--ts-space-10)`) and passes a custom `footer` containing a `Connections` section (incoming `From` and outgoing `To` rows, plus one multi-select `+ Connect to a step` control per output port) and an actions bar (`Duplicate step ⌘D` and `Delete step ⌫` using `Button` `variant="danger"`).
- Builder keyboard shortcuts and the external search event pause while the confirmation dialog is open.
- **Keyboard shortcuts** (ignored while focus is inside `input`, `textarea`, `select`, `[contenteditable]`, `[role=combobox]`, or `[data-slot=select-content]`):
  - `A`: focus the Palette (or open the Palette sheet on compact screens)
  - `V`: Pan mode
  - `S`: Select mode
  - `⌘K` / `Ctrl+K`: open `CommandPalette`
  - `⌘Z` / `Ctrl+Z`: Undo
  - `⌘⇧Z` / `Ctrl+Shift+Z`: Redo
  - `⌘D` / `Ctrl+D`: Duplicate selected step
  - `⌘⇧L` / `Ctrl+Shift+L`: Tidy layout (one undo step)
  - `⌘⇧T` / `Ctrl+Shift+T`: Toggle theme (when `onTheme` is provided)
  - `Delete` / `Backspace`: Delete selected nodes or edges
  - `Escape`: close an open Palette or Inspector sheet

## Motion

- **Pause / Resume icon pop**: `.builder-icon-swap` runs `builder-icon-pop` (opacity `0 → 1`, scale `0.5 → 1`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Guide entrance**: `.builder-guide` and `.builder-petra-log` run `builder-guide-enter` (`translateY(-var(--ts-space-2)) → none`, opacity `0 → 1`) over `--ts-duration-enter` with `--ts-ease-enter`.
- **Petra scripted run**: desktop (above `1136px`) uses the visible panels; tablet (`641–1136px`) and phone (`640px` and below) open and restore sheets for each step. On phones, the active run uses `Canvas`, then returns to the step list when it completes, stops, or fails. The run proceeds at a `450ms` step pace with Petra's `Squadmate` animated in `planning` and `running` states.
- **Tidy layout transition**: `data-tidying` is set on `.builder-stage` for `200ms`, transitioning `.ts-canvas__node` (`inset-inline-start`, `inset-block-start`) and `.ts-canvas__world` (`transform`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Reduced motion**: under `@media (prefers-reduced-motion: reduce)`, icon pop, `.builder-petra-log` entrance, `Squadmate` motion, and tidy transitions do not run; `.builder-guide` fades in (`builder-fade`) without vertical movement; and the Petra scripted run steps execute immediately without waiting delays.

## What it shows

A full-viewport workflow editor for building and inspecting multi-step agent graphs in English and Arabic. It combines a builder bar (breadcrumb, status badge, Pause or Resume, Watch Petra build, Guide, Tidy layout, and overflow menu), a `Canvas` stage with live flow motion (`edgeActivity`, `nodeStates`, path highlight), a floating `Palette`, `StepInspector`, and `PetraRunPanel` side log, a bottom `Toolbar`, a `MiniMap`, a `CommandPalette`, an `AlertDialog` for agent delete confirmation, and a phone step list below `40rem`.

## Files

- `WorkflowBuilder.tsx` — client file (`"use client"`). Main builder component, state and undo history, keyboard shortcuts, custom palette ordering (`paletteSections`), command palette groups, scripted "Watch Petra build" `agent.act` runner with `AlertDialog` delete confirmation, and phone step list.
- `StepInspector.tsx` — client file (`"use client"`). Selected step editor wrapping `Inspector` with a kind-icon tile, Title, Squadmate (for `agent` nodes), Instructions, From/To connection rows, multi-select `+ Connect to a step` triggers per output port, Duplicate step, and Delete step.
- `BuilderGuide.tsx` — client file (`"use client"`). Floating how-to guide card (`aside.builder-guide`) showing desktop or phone instructions and keyboard hints.
- `PetraRunPanel.tsx` — client file (`"use client"`). Side log (`aside.builder-petra-log`) showing Petra's `Squadmate` in `planning`, `running`, `waiting`, `done`, and `idle` states alongside an `AgentRun` step list with Stop and Close controls.
- `agent.ts` — client file (`"use client"`). Creates one browser UI SDK agent bridge (`getBuilderAgent`), registers WebMCP tools with `registerTools(agent, { allow: (step) => !step.confirm })` via `registerBuilderAgentTools`, and wires the confirmation handler for scripted deletes (`setBuilderAgentConfirmHandler`).
- `copy.ts` — shared module (not client-only). Localized English and Arabic labels, guide steps, command palette labels, and palette item overrides.
- `demo-workflows.ts` — shared module (not client-only). Three localized demo workflows (`support`, `orders`, `onboarding`) with graphs, node positions, edges, step settings, `edgeActivity`, `nodeStates`, `initialSelection`, card status, and `Intl`-formatted card stats.
- `node-accessible-names.ts` — shared module (not client-only). Pure localized node control names in graph order.
- `history.ts` — shared module (not client-only). Pure undo/redo reducer (`initialHistory`, `updateHistory`) with edit coalescing by group object, plus `addConnection`.
- `viewport.ts` — shared module (not client-only). Pure `fitSteps` helper computing a clamped `CanvasViewport` (`0.5` to `maxZoom`) from node positions and measured sizes.
- `workflow-builder.css` — stylesheet. Builder bar, floating panels, Inspector footer pattern, guide card, phone step list, motion recipes, and responsive breakpoints inside `@layer tensquads`.

## Copy it

Copy the `templates/workflow-builder/` folder into your app. Keep all files in the folder together.

Follow the [agent bridge dependency setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens) for the direct UI SDK dependency.

Import the library stylesheets in order, then import `workflow-builder.css`:

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
@import "./workflow-builder.css";
```

The gallery renders `WorkflowBuilder` inside its shared site header (`64px` tall, footer hidden) inside a `100dvh` flex column (`min-block-size: 38rem`) so `.builder` fills the remaining viewport height. A host app must supply:

- A flex-column viewport container (`block-size: 100dvh; min-block-size: 38rem; display: flex; flex-direction: column`) so `.builder` and `.builder-stage` stretch to fill the screen.
- The active `workflow` document, `locale` (`"en"` or `"ar"`), `dir` (`"ltr"` or `"rtl"`), `theme` (`"light"` or `"dark"`), and an optional `onTheme` callback to persist or apply theme changes.
- Optional `breadcrumbLabel` (defaults to Nodes / العقد) and `renderBreadcrumbLink` (or `workflowsHref`, default `"/workflows"`) to link the breadcrumb back to the workflows list.
- Optional `extraCommands` (such as site page navigation) and `searchEventName` if an external header Search button should open the builder's `CommandPalette`.

```tsx
import { WorkflowBuilder } from "./WorkflowBuilder";
import { demoWorkflow } from "./demo-workflows";

export function BuilderPage() {
	return (
		<WorkflowBuilder
			workflow={demoWorkflow("support", "en")}
			locale="en"
			dir="ltr"
			theme="light"
			workflowsHref="/workflows"
		/>
	);
}
```

`WorkflowBuilder` mounts `registerBuilderAgentTools()` from `./agent` in an effect, registering WebMCP tools (`allow: (step) => !step.confirm`) when `document.modelContext` is available and removing them when the person leaves the page. Browsers without `document.modelContext` see no change. Selecting "Watch Petra build" runs a local scripted sequence of `agent.act` steps (insert an agent node, rename it, connect it, move it, and delete a step through Canvas's confirmed `remove()` action) with no model, network call, or API key. The script captures the inserted node ID from the graph change. Rename, connect, and move reselect that ID through the Canvas agent bridge and verify the selection before acting. Each step checks the resulting graph before logging success. A missing node or failed check stops the run and logs a short reason. Every step enters undo history, and the delete waits for the person's answer in `AlertDialog`. The run opens the sheet a step needs and restores its previous state afterward. Start a new run after completion, stop, or failure with the builder-bar "Watch Petra build" button or its responsive overflow menu item.

WebMCP calls refuse confirmation-marked steps without opening a dialog. Only the local script installs the confirmation handler for its delete. Cancel keeps the target node and completes the run with a cancelled delete row. Stop or Close ends the active run and keeps edits already made; use Undo to reverse them.

## Data

Demo data lives in `templates/workflow-builder/demo-workflows.ts` (`workflowIds`, `isWorkflowId`, `demoWorkflow`). Each `DemoWorkflow` has:

- `id`: `"support" | "orders" | "onboarding"`
- `name`, `meta`: localized title and one-line description
- `status`: `"live"` for `orders`, `"draft"` for `support` and `onboarding`. With execution activity, the builder badge shows Running or Paused; otherwise it shows Live or Draft. Draft uses `Badge` `tone="default"`, matching `WorkflowCard`
- `document`: `{ graph: WorkflowGraph, settings: Record<string, { instructions: string; squadmate?: AgentSlug }> }`
- `edgeActivity`: calls per minute per edge ID (`support`: `start-classify: 24`, `classify-refund: 18`, `classify-approval: 6`, `refund-end: 18`; `orders`: `start-middle: 14`, `middle-end: 14`; `onboarding`: `{}`)
- `nodeStates`: live node states (`support`: `start: "done"`, `classify: "done"`, `refund: "running"`, `approval: "needs-you"`; `orders`: `start: "done"`, `review: "running"`; `onboarding`: `{}`)
- `initialSelection`: `"refund"` for `support`, `"review"` for `orders`, `"prepare"` for `onboarding`
- `stats`: three `WorkflowCardStat` items formatted with `Intl.NumberFormat` using `"en-US"` in English and `"ar-EG-u-nu-arab"` in Arabic

Demo graphs and positions:

- **Support triage (`support`)**: 6 nodes — `start` (`292, 346`), `classify` (`448, 304`, branches `Refund` / `Question` / `Other`), `refund` (`700, 240`, squadmate `pisa`, refund instructions), `faq` (`700, 346`, squadmate `delphi`, FAQ instructions), `approval` (`700, 458`), `end` (`948, 346`); 7 edges (`start → classify`, `classify[0] → refund`, `classify[1] → faq`, `classify[2] → approval`, `refund → end`, `faq → end`, `approval → end`).
- **Order review (`orders`)**: 3 nodes — `start` (`292, 346`), `review` (`500, 346`, squadmate `pisa`), `end` (`765, 346`); 2 edges.
- **Store onboarding (`onboarding`)**: 3 nodes — `start` (`292, 346`), `prepare` (`500, 346`, `set-state`), `end` (`765, 346`); 2 edges.

`StepInspector` offers three squadmate options for `agent` steps: `pisa` (Orders / الطلبات), `delphi` (Analytics / التحليلات), and `petra` (`AGENT_ROLE_TO_SLUG.master`, Coordinator / التنسيق).

The Petra script names its inserted node `Order follow-up` / `متابعة الطلب`, connects it to the first `end` node (or the first non-`start` node), and moves it to `{ x: 700, y: 120 }`. It requests deletion of `faq` when present, otherwise the first node whose kind is neither `start` nor `end`, or the inserted node if neither exists. Targets come from the graph at run start.

`PetraRunPanel` accepts `locale`, `phase` (`planning`, `running`, `waiting`, `done`, or `stopped`), `steps` (`readonly AgentRunStep[]`), `reducedMotion`, `onStop`, and `onClose`. Stop appears during planning, running, and waiting; Close is always available.

## Layout

Below 1024px, the builder actions move into the "Workflow actions" menu, whose library `MenuTrigger` uses the compact icon-only rule `.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger` in `workflow-builder.css`, with `--ts-control-sm` for height, zero inline padding, a square aspect ratio, and the `--ts-button-sm-font-size`, `--ts-button-sm-line-height`, and `--ts-button-sm-letter-spacing` tokens.

### Regions and sizes

- **Builder bar (`.builder-bar`)**: `block-size: var(--ts-space-12)` (`48px`), `padding-inline: var(--ts-space-6)` (`24px`), `--ts-surface` background with a `1px solid var(--ts-border-subtle)` bottom border. The breadcrumb `h1` uses `--ts-text-sm-font-size` with `--ts-panel-title-font-weight`.
- **Stage (`.builder-stage`)**: sets `--builder-panel-gutter: var(--ts-space-6)` (`24px`), `--builder-panel-gap: var(--ts-space-5)` (`20px`), `--builder-palette-width: calc(var(--ts-palette-width) + var(--ts-space-4))`, `--builder-inspector-width: var(--ts-inspector-width)`.
- **Nodes**: capped at `max-inline-size: 16rem` (`256px`), with title and meta ellipsized.
- **MiniMap**: `placement="start"`, `inline-size: min(180px, 36vw)`, aligned to `--builder-panel-gutter` and `--builder-panel-gap`. When `.ts-minimap` is present, `.builder-palette` shortens by `110px` (`max-block-size: calc(100% - 2 * var(--builder-panel-gap) - 110px)`).
- **Guide card (`.builder-guide`)**: open by default (`guideOpen = true`). Centered between the palette and inspector, `max-inline-size: 38.75rem`, `background: var(--ts-surface-elevated)`, `border-radius: var(--ts-radius-2xl)`, `box-shadow: var(--ts-shadow-overlay)`, 3-column step grid (`repeat(3, minmax(0, 1fr))`).
- **Petra side log (`.builder-petra-log`)**: opens when "Watch Petra build" runs (closing the guide). Floats beside the Inspector at `inset-block-start: var(--builder-panel-gap)`, `inset-inline-end: calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--ts-space-3))`, `inline-size` capped at `19rem`, `max-block-size: calc(100% - 2 * var(--builder-panel-gap) - var(--ts-space-14))`, `padding: var(--ts-space-3)`, `--ts-panel` background, `--ts-radius-2xl`, and `--ts-shadow-overlay`.
- **Initial viewport**: stays at `{ x: 0, y: 0, zoom: 1 }` only when the stage is at least `1380 × 620` px; otherwise `fitSteps` fits all nodes within the unobstructed stage area at zoom `0.5` to `1`.

### Breakpoints

- **`<= 71rem` (`1136px`)**: `--builder-panel-gap` drops to `--ts-space-3` (`12px`); `--builder-inspector-width` becomes `min(21rem, calc(100% - 2 * var(--builder-panel-gutter)))`; `.builder-mobile-switches` (`Add a step` and `Inspector` buttons) appears; Palette and Inspector become toggleable overlay sheets (`data-sheet-open="true"`); `.builder-petra-log` sits at `inset-inline-end: var(--builder-panel-gutter)` with `inline-size: min(20rem, calc(100% - 2 * var(--builder-panel-gutter)))`.
- **`<= 63.9375rem` (`1023px`)**: `.builder-bar` inline padding drops to `--ts-space-4` (`16px`); `--builder-panel-gutter` drops to `--ts-space-4` (`16px`); `.builder-bar__actions` hides and `.builder-bar__overflow` (`Workflow actions` menu) appears.
- **`<= 40rem` (`640px`, phone)**: `window.matchMedia("(max-width: 40rem)")` switches the idle stage from `Canvas` to the vertical `.builder-phone-flow` step list (`data-phone="true"`), with switches and `.builder-petra-log` (`position: static`, `order: 1`), step list (`order: 2`), and guide (`order: 3`).
- **`<= 34rem` (`544px`)**: `.builder-guide ol` switches to 2 columns (`repeat(2, minmax(0, 1fr))`) and `.builder-guide` padding reduces to `--ts-space-2`.

### Palette order, placement rules, and shortcuts

- **Palette sections**: `paletteSections(locale)` reorders `DEFAULT_PALETTE_SECTIONS` to **Core**, **Logic** (`classify` sorted first), **Tools**, **Data**, then **Other** (`note`, `end`). In this template, `while` is labeled `"While loop"` / `"حلقة تكرار"` and `end` is labeled `"End step"` / `"خطوة النهاية"`.
- **New step placement**: when inserted without a drop coordinate while a step is selected, the new step is placed at `{ x: Math.ceil(active.position.x + activeWidth + 40), y: active.position.y }`. Otherwise it is centered at the drop point or stage center. New branching kinds receive default branches: `classify` (`Match` / `Other`, `مطابق` / `أخرى`), `if-else` (`If` / `Else`, `نعم` / `وإلا`), `guardrails` (`Pass` / `Block`, `اجتياز` / `إيقاف`).
- **Duplicate placement**: offset by `+40` on x and `+80` on y, named `"<title> copy"` (`"نسخة من <title>"`), copying step settings.
- **Inspector footer pattern**: `StepInspector` overlays a kind-icon tile (`.builder-inspector-icon`) at the head's inline start (`padding-inline-start: var(--ts-space-10)`) and passes a custom `footer` containing a `Connections` section (incoming `From` and outgoing `To` rows, plus one multi-select `+ Connect to a step` control per output port) and an actions bar (`Duplicate step ⌘D` and `Delete step ⌫` using `Button` `variant="danger"`).
- Builder keyboard shortcuts and the external search event pause while the confirmation dialog is open.
- **Keyboard shortcuts** (ignored while focus is inside `input`, `textarea`, `select`, `[contenteditable]`, `[role=combobox]`, or `[data-slot=select-content]`):
  - `A`: focus the Palette (or open the Palette sheet on compact screens)
  - `V`: Pan mode
  - `S`: Select mode
  - `⌘K` / `Ctrl+K`: open `CommandPalette`
  - `⌘Z` / `Ctrl+Z`: Undo
  - `⌘⇧Z` / `Ctrl+Shift+Z`: Redo
  - `⌘D` / `Ctrl+D`: Duplicate selected step
  - `⌘⇧L` / `Ctrl+Shift+L`: Tidy layout (one undo step)
  - `⌘⇧T` / `Ctrl+Shift+T`: Toggle theme (when `onTheme` is provided)
  - `Delete` / `Backspace`: Delete selected nodes or edges
  - `Escape`: close an open Palette or Inspector sheet

## Motion and reduced motion

- **Pause / Resume icon pop**: `.builder-icon-swap` runs `builder-icon-pop` (opacity `0 → 1`, scale `0.5 → 1`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Guide entrance**: `.builder-guide` and `.builder-petra-log` run `builder-guide-enter` (`translateY(-var(--ts-space-2)) → none`, opacity `0 → 1`) over `--ts-duration-enter` with `--ts-ease-enter`.
- **Petra scripted run**: desktop (above `1136px`) uses the visible panels; tablet (`641–1136px`) and phone (`640px` and below) open and restore sheets for each step. On phones, the active run uses `Canvas`, then returns to the step list when it completes, stops, or fails. The run proceeds at a `450ms` step pace with Petra's `Squadmate` animated in `planning` and `running` states.
- **Tidy layout transition**: `data-tidying` is set on `.builder-stage` for `200ms`, transitioning `.ts-canvas__node` (`inset-inline-start`, `inset-block-start`) and `.ts-canvas__world` (`transform`) over `--ts-duration-basic` with `--ts-ease-move`.
- **Reduced motion**: under `@media (prefers-reduced-motion: reduce)`, icon pop, `.builder-petra-log` entrance, `Squadmate` motion, and tidy transitions do not run; `.builder-guide` fades in (`builder-fade`) without vertical movement; and the Petra scripted run steps execute immediately without waiting delays.

## Right to left

All layout rules use logical CSS properties (`inset-inline-start`, `inset-inline-end`, `padding-inline`, `border-block-end`). In Arabic (`dir="rtl"`), `Canvas` mirrors node positions, edges, ports, and `MiniMap` placement while keeping node text upright. Keyboard hints (`kbd`) stay isolated LTR (`unicode-bidi: isolate; direction: ltr`), and Arabic hints switch to `--ts-font-sans` so Arabic letters join cleanly.

## Accessibility

Node control names use the visible title (or the localized kind when the title is blank). Unique base titles are reserved first. Repeated titles receive the first available numbered suffix in graph order, skipping reserved or assigned names: `End (1)`, `End (2)` in English and `النهاية (١)`, `النهاية (٢)` in Arabic. Visible titles stay unchanged. Names are recalculated after edits and undo/redo for jump commands and Inspector connection targets. Canvas and the builder’s phone controls use the same naming rule, so names are unique on desktop and phone. Canvas adds an assistive-only suffix, preserving the visible card title. Phone names include the visible title, metadata, and status, then disambiguate repeated complete labels. For example, `End`, `End`, and `End (1)` become `End (2)`, `End (3)`, and `End (1)`. Add-step commands use `Add <kind label>` / `أضف <kind label>`; jump commands use `Go to <node name>` / `انتقل إلى <node name>`.

- Every agent-visible control has a unique, descriptive accessible name in both English and Arabic:
  - Mobile switch button: `"Add a step"` / `"إضافة خطوة"`
  - Palette focus button: `"Add a step A"` / `"إضافة خطوة A"`
  - Palette toolbar: `"Step palette"` / `"لوحة الخطوات"`
  - Palette items: `"While loop"` / `"حلقة تكرار"`, `"End step"` / `"خطوة النهاية"`, and all other unique step kinds
  - Inspector actions: `"Duplicate step ⌘D"` / `"نسخ الخطوة ⌘D"`, `"Delete step ⌫"` / `"حذف الخطوة ⌫"` (with `data-agent-confirm` naming the step)
  - Petra scripted run: `"Watch Petra build"` / `"شاهد بترا تبني"`, `"Petra build log"` / `"سجل بناء بترا"`, `"Stop run"` / `"إيقاف التشغيل"`, `"Close Petra run"` / `"إغلاق تشغيل بترا"`, and confirmation dialog actions `"Cancel"` / `"إلغاء"` and `"Confirm delete"` / `"تأكيد الحذف"`
- On phones (`<= 40rem`), each step in `.builder-phone-flow` is a library `Button` with its full visible label and `aria-pressed`, so `createAgent().snapshot()` lists and can activate every step while matching WCAG 2.5.3 label-in-name.
- Deleting the active step from the Inspector returns focus to the canvas (or the Inspector toggle button on compact screens). Closing a sheet or hiding the guide returns focus to its trigger button.
