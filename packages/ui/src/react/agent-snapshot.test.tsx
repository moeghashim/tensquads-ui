import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../openui/registry.js";
import { TensquadsRenderer } from "../openui/TensquadsRenderer.js";
import type { WorkflowGraph } from "../schemas/workflow.js";
import { Canvas } from "./Canvas/Canvas.js";
import { Chat, ChatComposer, ChatHeader, ChatLog } from "./Chat/Chat.js";
import { CommandPalette } from "./CommandPalette/CommandPalette.js";
import { Field, FieldLabel } from "./Field/Field.js";
import { Inspector } from "./Inspector/Inspector.js";
import { MiniMap } from "./MiniMap/MiniMap.js";
import { OtpInput, OtpInputGroup, OtpInputSlot } from "./OtpInput/OtpInput.js";
import { OwnerMessageView } from "./OwnerMessage/OwnerMessage.js";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "./Palette/Palette.js";
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "./PasswordInput/PasswordInput.js";
import { RecordTable } from "./RecordTable/RecordTable.js";
import { Sidebar, SidebarBrand, SidebarItem, SidebarSection } from "./Sidebar/Sidebar.js";
import { ThemeToggle } from "./ThemeToggle/ThemeToggle.js";
import { Toolbar } from "./Toolbar/Toolbar.js";

const BARE_ID_PATTERN = /^(?:c\d+|r\d+|[a-z]+[-_]\d+|\d+)$/i;

function assertReadableSnapshot(agent: ReturnType<typeof createAgent>, context: string) {
	const entries = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
	for (const entry of entries) {
		const label = typeof entry.label === "string" ? entry.label.trim() : "";
		expect(
			label.length > 0,
			`${context}: ${entry.component} (${entry.ref}) has no label: ${JSON.stringify(entry)}`,
		).toBe(true);
		expect(
			label !== entry.ref && !BARE_ID_PATTERN.test(label),
			`${context}: ${entry.component} (${entry.ref}) has bare id label "${label}"`,
		).toBe(true);
	}
}

const reactRoot = join(process.cwd(), "packages/ui/src/react");
const fixtureEntries: Array<{ name: string; locale: "en" | "ar"; path: string }> = [];
for (const dir of readdirSync(reactRoot, { withFileTypes: true })) {
	if (!dir.isDirectory()) continue;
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
			render(<TensquadsRenderer stream={stream} locale={locale} onError={onError} />);
			await act(async () => {
				await Promise.resolve();
				await Promise.resolve();
			});
			assertReadableSnapshot(agent, `${name} (${locale})`);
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

	it("Canvas and MiniMap expose readable labels", () => {
		render(
			<Canvas graph={sampleGraph} label="Order workflow" onNodeMove={vi.fn()} onConnect={vi.fn()} onDelete={vi.fn()}>
				<MiniMap aria-label="Workflow overview" />
			</Canvas>,
		);
		assertReadableSnapshot(agent, "Canvas + MiniMap");
	});

	it("Palette exposes readable labels", () => {
		render(<Palette label="Add step" sections={DEFAULT_PALETTE_SECTIONS.en} onInsert={vi.fn()} />);
		assertReadableSnapshot(agent, "Palette");
	});

	it("Inspector exposes readable labels", () => {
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
		assertReadableSnapshot(agent, "Inspector");
	});

	it("Chat and OwnerMessageView expose readable labels", () => {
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
		assertReadableSnapshot(agent, "Chat + OwnerMessageView");
	});

	it("PasswordInput and OtpInput expose readable labels", () => {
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
		assertReadableSnapshot(agent, "PasswordInput + OtpInput");
	});

	it("Sidebar, Toolbar, ThemeToggle, and CommandPalette expose readable labels", () => {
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
		assertReadableSnapshot(agent, "Sidebar + Toolbar + ThemeToggle + CommandPalette");
	});

	it("RecordTable exposes readable labels", () => {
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
		assertReadableSnapshot(agent, "RecordTable");
	});
});
