import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../openui/registry.js";
import { TensquadsRenderer } from "../openui/TensquadsRenderer.js";
import type { WorkflowGraph } from "../schemas/workflow.js";
import { AreaMapDataProvider } from "./AreaMap/context.js";
import { Canvas } from "./Canvas/Canvas.js";
import { Chat, ChatComposer, ChatHeader, ChatLog } from "./Chat/Chat.js";
import { ChatReply } from "./ChatReply/ChatReply.js";
import { CommandPalette } from "./CommandPalette/CommandPalette.js";
import { Field, FieldLabel } from "./Field/Field.js";
import { Inspector } from "./Inspector/Inspector.js";
import { MiniMap } from "./MiniMap/MiniMap.js";
import { OtpInput, OtpInputGroup, OtpInputSlot } from "./OtpInput/OtpInput.js";
import { OwnerMessageView } from "./OwnerMessage/OwnerMessage.js";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "./Palette/Palette.js";
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "./PasswordInput/PasswordInput.js";
import { RecordTable } from "./RecordTable/RecordTable.js";
import { ReportDataProvider } from "./ReportCard/context.js";
import { Sidebar, SidebarBrand, SidebarItem, SidebarSection } from "./Sidebar/Sidebar.js";
import { ThemeToggle } from "./ThemeToggle/ThemeToggle.js";
import { Toolbar } from "./Toolbar/Toolbar.js";

// An AreaMap gets its places from the host, not from the stream.
const AREA_PLACES = [{ id: "griddle", number: 1, name: "Griddle & Co.", lat: 24.695, lng: 46.682 }];

const BARE_ID_PATTERN = /^(?:c\d+|r\d+|[a-z]+[-_]\d+|\d+)$/i;

async function assertReadableSnapshot(
	agent: ReturnType<typeof createAgent>,
	context: string,
	expected: readonly string[],
) {
	await waitFor(() => {
		// Core beta.19 (145f4ed) appends a synthetic `closed` summary entry alongside `more`.
		const entries = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more" && entry.component !== "closed");
		for (const component of expected) {
			expect(
				entries.some((entry) => entry.component === component),
				`${context}: missing ${component}`,
			).toBe(true);
		}
		// SDK popup triggers and their action groups can share a label.
		// Readability requires a name, not global uniqueness.
		for (const entry of entries) {
			const label = typeof entry.label === "string" ? entry.label.trim() : "";
			expect(label.length > 0, `${context}: ${entry.component} (${entry.ref}) has no label`).toBe(true);
			expect(label !== entry.ref && !BARE_ID_PATTERN.test(label), `${context}: bare id ${label}`).toBe(true);
		}
	});
}

const fixtureControls: Record<string, readonly string[] | { noControls: string }> = {
	Accordion: ["accordion"],
	ActivityFeed: ["activity-feed"],
	AgentRun: ["button"],
	AlertBanner: ["button"],
	AlertDialog: ["alert-dialog"],
	ApprovalCard: ["button"],
	AreaMap: ["area-map"],
	Autocomplete: ["autocomplete"],
	Avatar: ["avatar"],
	AvatarStack: ["avatar"],
	Badge: { noControls: "Static status badge" },
	BarChart: { noControls: "Static chart" },
	LineChart: { noControls: "Static chart; its plot only reads out values" },
	Bars: { noControls: "Static chart" },
	Breadcrumbs: ["breadcrumbs"],
	BuildStatus: ["build-status"],
	BulkGeneration: ["button"],
	Button: ["button"],
	Card: { noControls: "Static summary card" },
	ChatLauncher: ["button"],
	ChatReply: ["button"],
	Checkbox: ["checkbox"],
	Chip: ["button"],
	Citation: ["popover"],
	CodeBlock: ["button"],
	Combobox: ["combobox"],
	CompetitorMap: ["competitor-map"],
	CopyButton: ["button"],
	CopyField: ["button"],
	CurrencyInput: ["number-input"],
	DataTable: { noControls: "Read-only table" },
	DateRangePicker: ["date-picker"],
	Dialog: ["dialog"],
	Distribution: { noControls: "Static chart" },
	Drawer: ["drawer"],
	EmptyState: { noControls: "Static empty state" },
	Field: ["input"],
	FileInput: ["file-input"],
	Form: ["input", "switch", "button"],
	GenerationQueue: ["button"],
	GoalCard: { noControls: "No host action handler in this fixture" },
	HoursGrid: { noControls: "Static opening hours" },
	HoverCard: ["hover-card"],
	Input: ["input"],
	InsightCard: ["toggle"],
	Kbd: { noControls: "Static keyboard shortcut" },
	LiveRuns: ["live-runs", "segmented-control"],
	Menu: ["menu"],
	Meter: { noControls: "Read-only meter" },
	NumberInput: ["number-input"],
	PageHeader: { noControls: "Actions are plain text in the streamed fixture" },
	Pagination: ["pagination"],
	PhoneInput: ["input"],
	Popover: ["popover"],
	Progress: { noControls: "Read-only progress" },
	Radio: ["radio"],
	Rating: ["rating"],
	RecordTable: ["record-table-grid"],
	ReportCard: ["button"],
	RollingNumber: { noControls: "Static animated value" },
	RunWaterfall: ["run-waterfall"],
	ScatterPlot: ["scatter-plot"],
	SearchActivity: { noControls: "Read-only search scene" },
	SegmentedControl: ["segmented-control"],
	Select: ["select"],
	SiteBuildMap: { noControls: "Read-only build progress map" },
	Skeleton: { noControls: "Loading placeholder" },
	Slider: ["slider"],
	SplitButton: ["button", "menu"],
	Squadmate: { noControls: "Static mascot images" },
	StageTrack: { noControls: "Read-only workflow stages" },
	StarterCards: ["button"],
	StatTile: { noControls: "Static statistic" },
	StatusIcon: { noControls: "Static status icon" },
	Suggestions: ["button"],
	Switch: ["switch"],
	Tabs: ["tabs"],
	TaskQueue: ["button"],
	Textarea: ["textarea"],
	TimeInput: ["time-input"],
	Timeline: { noControls: "Static timeline" },
	TokenInput: ["token-input"],
	Tooltip: ["button"],
	Tree: ["tree"],
	VideoPlayer: ["button"],
	WebsiteBuildFrame: ["segmented-control"],
	WorkflowCard: { noControls: "No host action handler or link in the streamed fixture" },
};

const reactFixtures = new Set([
	"AccessBar",
	"AskBar",
	"Canvas",
	"Chat",
	"CommandPalette",
	"CompetitorReport",
	"Inspector",
	"MiniMap",
	"Node",
	"OwnerMessage",
	"Palette",
	"Sidebar",
	"ThemeToggle",
	"Toolbar",
]);

const reactRoot = join(process.cwd(), "packages/ui/src/react");
const fixtureEntries: Array<{ name: string; locale: "en" | "ar"; path: string }> = [];
for (const dir of readdirSync(reactRoot, { withFileTypes: true })) {
	if (!dir.isDirectory() || reactFixtures.has(dir.name)) continue;
	const folder = join(reactRoot, dir.name);
	for (const locale of ["en", "ar"] as const) {
		const candidate = join(folder, `${dir.name}.fixture.${locale}.txt`);
		try {
			readFileSync(candidate, "utf8");
			fixtureEntries.push({ name: dir.name, locale, path: candidate });
		} catch {
			// Component has no fixture for this locale.
		}
	}
}

const agent = createAgent();

const originalResizeObserver = globalThis.ResizeObserver;
const popoverStyle = document.createElement("style");

beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
	Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
	if (!globalThis.ResizeObserver) {
		globalThis.ResizeObserver = class ResizeObserver {
			observe() {}
			unobserve() {}
			disconnect() {}
		};
	}
});

afterAll(() => {
	popoverStyle.remove();
	globalThis.ResizeObserver = originalResizeObserver;
});

afterEach(() => {
	cleanup();
});

describe("Agent snapshot readability across OpenUI fixtures", () => {
	it.each(fixtureEntries)(
		"$name ($locale) exposes readable labels with no bare ids",
		async ({ name, locale, path }) => {
			const stream = readFileSync(path, "utf8");
			const onError = vi.fn();
			const expected = fixtureControls[name];
			expect(expected, `${name} needs an explicit control expectation`).toBeDefined();
			const view = render(
				name === "AreaMap" ? (
					<AreaMapDataProvider spot={{ lat: 24.6935, lng: 46.685, label: "Your spot" }} places={AREA_PLACES}>
						<TensquadsRenderer stream={stream} locale={locale} onError={onError} />
					</AreaMapDataProvider>
				) : name === "ReportCard" ? (
					<ReportDataProvider
						reports={[{ id: "olaya-burgers", title: "Burger places near you" }]}
						onOpen={() => {}}
					>
						<TensquadsRenderer stream={stream} locale={locale} onError={onError} />
					</ReportDataProvider>
				) : name === "ChatReply" ? (
					<ChatReply reply={stream} locale={locale} onError={onError} />
				) : (
					<TensquadsRenderer stream={stream} locale={locale} onError={onError} />
				),
			);
			await waitFor(() => expect(view.container.firstElementChild).not.toBeNull());
			await assertReadableSnapshot(agent, `${name} (${locale})`, Array.isArray(expected) ? expected : []);
			await waitFor(() => expect(onError).toHaveBeenCalledWith([]));
			expect(onError.mock.calls.flatMap(([errors]) => errors)).toEqual([]);
		},
	);
});

describe("Agent snapshot readability across React-only components", () => {
	const sampleGraph: WorkflowGraph = {
		nodes: [
			{ id: "n1", kind: "start", title: "Start", position: { x: 0, y: 0 } },
			{ id: "n2", kind: "agent", title: "Review order", position: { x: 240, y: 0 } },
			{ id: "n3", kind: "end", title: "Done", position: { x: 480, y: 0 } },
		],
		edges: [
			{ id: "e1", from: "n1", to: "n2" },
			{ id: "e2", from: "n2", to: "n3" },
		],
	};

	it("Canvas and MiniMap expose readable labels", async () => {
		const previousResizeObserver = globalThis.ResizeObserver;
		// jsdom has no layout. Supply a small viewport so the graph needs a minimap.
		globalThis.ResizeObserver = class {
			constructor(private callback: ResizeObserverCallback) {}
			observe(target: Element) {
				this.callback(
					[
						{
							target,
							contentRect: { width: 300, height: 180 },
							borderBoxSize: [],
						} as unknown as ResizeObserverEntry,
					],
					this as unknown as ResizeObserver,
				);
			}
			unobserve() {}
			disconnect() {}
		};
		try {
			render(
				<Canvas
					graph={sampleGraph}
					label="Order workflow"
					onNodeMove={vi.fn()}
					onConnect={vi.fn()}
					onDelete={vi.fn()}
				>
					<MiniMap />
				</Canvas>,
			);
			await assertReadableSnapshot(agent, "Canvas + MiniMap", ["workflow-canvas", "workflow-minimap"]);
		} finally {
			globalThis.ResizeObserver = previousResizeObserver;
		}
	});

	it("Palette exposes readable labels", async () => {
		render(<Palette label="Add step" sections={DEFAULT_PALETTE_SECTIONS.en} onInsert={vi.fn()} />);
		await assertReadableSnapshot(agent, "Palette", ["workflow-palette"]);
	});

	it("Inspector exposes readable labels", async () => {
		render(
			<Inspector
				title="Review order"
				description="Agent step"
				fields={[
					{ id: "title", type: "text", label: "Step title", value: "Review order", onValueChange: vi.fn() },
					{ id: "enabled", type: "switch", label: "Active", checked: true, onCheckedChange: vi.fn() },
				]}
				onDuplicate={vi.fn()}
				onDelete={vi.fn()}
			/>,
		);
		await assertReadableSnapshot(agent, "Inspector", ["input", "switch", "button"]);
	});

	it("Chat and OwnerMessageView expose readable labels", async () => {
		render(
			<Chat aria-label="Squad chat">
				<ChatHeader onNewChat={vi.fn()}>Petra</ChatHeader>
				<ChatLog>
					<OwnerMessageView
						messages={[
							{
								seq: 1,
								type: "question",
								questionId: "q-1",
								text: "Which carrier should handle express orders?",
								options: ["Aramex", "SMSA"],
							},
						]}
						onCommand={vi.fn()}
					/>
				</ChatLog>
				<ChatComposer onSend={vi.fn()} />
			</Chat>,
		);
		await assertReadableSnapshot(agent, "Chat + OwnerMessageView", ["textarea", "button"]);
	});

	it("PasswordInput and OtpInput expose readable labels", async () => {
		render(
			<div>
				<Field>
					<FieldLabel>API secret</FieldLabel>
					<PasswordInput defaultValue="secret">
						<PasswordInputControl />
						<PasswordInputToggle aria-label="Show API secret" />
					</PasswordInput>
				</Field>
				<Field>
					<FieldLabel>Verification code</FieldLabel>
					<OtpInput maxLength={4}>
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
							<OtpInputSlot index={3} />
						</OtpInputGroup>
					</OtpInput>
				</Field>
			</div>,
		);
		await assertReadableSnapshot(agent, "PasswordInput + OtpInput", ["password-input", "otp-input"]);
	});

	it("Sidebar, Toolbar, ThemeToggle, and CommandPalette expose readable labels", async () => {
		render(
			<div>
				<Sidebar label="Workspace navigation">
					<SidebarBrand icon={<span />} title="tensquads" subtitle="Store" />
					<SidebarSection label="Workspace">
						<SidebarItem active icon={<span />} render={<a href="#home" />}>
							Home
						</SidebarItem>
					</SidebarSection>
				</Sidebar>
				<Toolbar
					label="Canvas tools"
					items={[
						{
							type: "toggle",
							id: "select",
							label: "Select",
							icon: <span />,
							pressed: true,
							onPressedChange: vi.fn(),
						},
						{ type: "toggle", id: "pan", label: "Pan", icon: <span />, pressed: false, onPressedChange: vi.fn() },
					]}
				/>
				<ThemeToggle />
				<CommandPalette
					open
					onOpenChange={vi.fn()}
					labels={{
						title: "Command menu",
						placeholder: "Search commands",
						empty: "No results",
						navigate: "Navigate",
						select: "Select",
						close: "Close",
					}}
					groups={[{ id: "nav", label: "Pages", items: [{ id: "home", label: "Home", onSelect: vi.fn() }] }]}
				/>
			</div>,
		);
		await assertReadableSnapshot(agent, "Sidebar + Toolbar + ThemeToggle + CommandPalette", [
			"toolbar",
			"button",
			"dialog",
		]);
	});

	it("RecordTable exposes readable labels", async () => {
		render(
			<RecordTable
				aria-label="Products"
				data={[{ id: "p1", name: "Leather Jacket", price: 420 }]}
				getRowId={(row) => row.id}
				columns={[
					{ id: "name", header: "Product", type: "text", accessor: (r) => r.name, editable: true },
					{
						id: "price",
						header: "Price",
						type: "currency",
						currency: "SAR",
						accessor: (r) => r.price,
						editable: true,
					},
				]}
				onCellCommit={vi.fn()}
			/>,
		);
		await assertReadableSnapshot(agent, "RecordTable", ["record-table-grid"]);
	});
});
