// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, expect, test, vi } from "vitest";
import { registerDashboardAgentTools } from "../../../templates/dashboard/agent";
import { registerBuilderAgentTools } from "../../../templates/workflow-builder/agent";
import { builderCopy } from "../../../templates/workflow-builder/copy";
import { demoWorkflow } from "../../../templates/workflow-builder/demo-workflows";
import { nodeAccessibleNames } from "../../../templates/workflow-builder/node-accessible-names";
import { PetraRunPanel } from "../../../templates/workflow-builder/PetraRunPanel";
import { WorkflowBuilder } from "../../../templates/workflow-builder/WorkflowBuilder";
import { Workflows } from "../../../templates/workflows/Workflows";

const agent = createAgent();

Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
Object.defineProperty(Element.prototype, "checkVisibility", { configurable: true, value: () => true });
Object.defineProperty(HTMLElement.prototype, "showPopover", { configurable: true, value: () => {} });
Object.defineProperty(HTMLElement.prototype, "hidePopover", { configurable: true, value: () => {} });

class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

function stubBrowser(phone: boolean) {
	vi.stubGlobal("ResizeObserver", ResizeObserverStub);
	vi.stubGlobal("requestAnimationFrame", vi.fn());
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query === "(max-width: 40rem)" ? phone : false,
		media: query,
		addEventListener() {},
		removeEventListener() {},
	}));
}

for (const locale of ["en", "ar"] as const) {
	for (const mode of ["desktop", "phone"] as const) {
		test(`WorkflowBuilder has unique non-empty agent labels in ${locale} (${mode})`, async () => {
			stubBrowser(mode === "phone");
			render(
				<WorkflowBuilder
					workflow={demoWorkflow("support", locale)}
					locale={locale}
					dir={locale === "ar" ? "rtl" : "ltr"}
					theme="light"
				/>,
			);

			const controls = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
			expect(controls.length).toBeGreaterThan(0);

			const seen = new Map<string, string>();
			for (const entry of controls) {
				const label = entry.label?.trim() ?? "";
				expect(label, `${entry.component} ${entry.ref} has an empty label in ${locale} (${mode})`).toBeTruthy();
				expect(
					seen.has(label),
					`Duplicate agent label "${label}" in ${locale} (${mode}): ${seen.get(label)} and ${entry.component} ${entry.ref}`,
				).toBe(false);
				seen.set(label, `${entry.component} ${entry.ref}`);
			}

			const palette = controls.find((entry) => entry.label === (locale === "en" ? "Step palette" : "لوحة الخطوات"));
			const choices = await agent.query({ within: palette!.ref });
			expect(choices).toEqual([
				expect.objectContaining({
					items: expect.arrayContaining([
						expect.objectContaining({ label: locale === "en" ? "While loop" : "حلقة تكرار" }),
						expect.objectContaining({ label: locale === "en" ? "End step" : "خطوة النهاية" }),
					]),
				}),
			]);
			const labels = [...seen.keys()];
			if (locale === "en") {
				expect(labels).toEqual(expect.arrayContaining(["Duplicate step ⌘D", "Step palette", "Add a step A"]));
				if (mode === "phone") {
					expect(labels).toEqual(expect.arrayContaining(["Start", "End"]));
					expect(labels).toContain("Refund agent Agent · Pisa");
				}
			} else {
				expect(labels).toEqual(expect.arrayContaining(["نسخ الخطوة ⌘D", "لوحة الخطوات", "إضافة خطوة A"]));
				if (mode === "phone") {
					expect(labels).toEqual(expect.arrayContaining(["البداية", "النهاية"]));
					expect(labels).toContain("وكيل الاسترداد وكيل · بيزا");
				}
			}
		});
	}
}

test("Workflows formats Arabic metrics with Arabic-Indic digits", () => {
	const { container } = render(<Workflows locale="ar" />);
	const text = container.textContent ?? "";
	expect(text).toContain("٢٤");
	expect(text).toContain("٩٦٪");
	expect(text).toContain("٠");
	expect(text).not.toMatch(/[0-9]/);
});

for (const locale of ["en", "ar"] as const) {
	test(`node names follow graph order and localize duplicate ordinals in ${locale}`, () => {
		const nodes = demoWorkflow("support", locale).document.graph.nodes;
		const end = nodes.find((node) => node.id === "end");
		if (!end) throw new Error("Support must have an End step");
		const names = nodeAccessibleNames([...nodes, { ...end, id: "second-end" }], locale);
		expect(names.get("start")).toBe(locale === "en" ? "Start" : "البداية");
		expect(names.get("end")).toBe(locale === "en" ? "End (1)" : "النهاية (١)");
		expect(names.get("second-end")).toBe(locale === "en" ? "End (2)" : "النهاية (٢)");
	});

	test(`phone controls stay distinct after insertion, duplication, renaming and history in ${locale}`, () => {
		stubBrowser(true);
		const copy = builderCopy[locale];
		render(<WorkflowBuilder workflow={demoWorkflow("support", locale)} locale={locale} />);
		const steps = () => within(screen.getByRole("region", { name: copy.stepsLabel }));
		const assertUnique = () => {
			const controls = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
			const labels = controls.map((entry) => entry.label?.trim());
			expect(labels.every(Boolean)).toBe(true);
			expect(new Set(labels).size).toBe(labels.length);
		};
		const end = locale === "en" ? "End" : "النهاية";
		const first = locale === "en" ? "End (1)" : "النهاية (١)";
		const second = locale === "en" ? "End (2)" : "النهاية (٢)";
		fireEvent.click(screen.getByRole("button", { name: copy.paletteLabels.end }));
		expect(steps().getByRole("button", { name: first }).textContent).toBe(end);
		expect(steps().getByRole("button", { name: second }).textContent).toBe(end);
		assertUnique();
		fireEvent.click(screen.getByRole("button", { name: `${copy.duplicate} ⌘D` }));
		assertUnique();
		fireEvent.click(steps().getByRole("button", { name: second }));
		fireEvent.click(screen.getByRole("button", { name: `${copy.duplicate} ⌘D` }));
		assertUnique();
		fireEvent.input(screen.getByRole("textbox", { name: copy.title }), { target: { value: end } });
		expect(steps().getByRole("button", { name: locale === "en" ? "End (3)" : "النهاية (٣)" }).textContent).toBe(end);
		assertUnique();
		fireEvent.keyDown(window, { key: "z", ctrlKey: true });
		assertUnique();
		fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true });
		assertUnique();
	});
}

for (const locale of ["en", "ar"] as const) {
	test(`reserved titles, duplicate steps and command actions stay distinct in ${locale}`, async () => {
		stubBrowser(true);
		const copy = builderCopy[locale];
		const end = locale === "en" ? "End" : "النهاية";
		const start = locale === "en" ? "Start" : "البداية";
		const reserved = locale === "en" ? "End (1)" : "النهاية (١)";
		const expectedEnds =
			locale === "en" ? ["End (2)", "End (3)", "End (1)"] : ["النهاية (٢)", "النهاية (٣)", "النهاية (١)"];
		render(
			<>
				<style>{"[popover] { display: block !important }"}</style>
				<WorkflowBuilder workflow={demoWorkflow("support", locale)} locale={locale} />
			</>,
		);
		const steps = () => within(screen.getByRole("region", { name: copy.stepsLabel }));
		const assertDistinct = (names: string[]) => {
			expect(names.length).toBeGreaterThan(0);
			expect(names.every((name) => name.trim().length > 0)).toBe(true);
			expect(new Set(names).size).toBe(names.length);
		};
		const assertSurfaces = async () => {
			const controls = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
			assertDistinct(controls.map((entry) => entry.label ?? ""));
			for (const name of expectedEnds) {
				expect(steps().getByRole("button", { name }).textContent).toBe(name === reserved ? reserved : end);
			}
			fireEvent.click(steps().getByRole("button", { name: start }));
			const trigger = screen.getByRole("combobox", { name: `+ ${copy.connect}` });
			fireEvent.keyDown(trigger, { key: "ArrowDown" });
			const options = await screen.findAllByRole("option", { hidden: true });
			assertDistinct(options.map((option) => option.textContent?.trim() ?? ""));
			for (const name of expectedEnds) {
				expect(options.some((option) => option.textContent?.trim() === name)).toBe(true);
			}
			fireEvent.keyDown(trigger, { key: "Escape" });
			await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"));
			fireEvent.keyDown(window, { key: "k", ctrlKey: true });
			const dialog = await screen.findByRole("dialog", { name: copy.find.title });
			const commands = await within(dialog).findAllByRole("option");
			assertDistinct(commands.map((command) => command.textContent?.trim() ?? ""));
			for (const name of expectedEnds) {
				expect(
					within(dialog).getByRole("option", {
						name: locale === "en" ? `Go to ${name}` : `انتقل إلى ${name}`,
					}),
				).toBeTruthy();
			}
			fireEvent.keyDown(within(dialog).getByRole("combobox"), { key: "Escape" });
			await waitFor(() => expect(screen.queryByRole("dialog", { name: copy.find.title })).toBeNull());
		};
		fireEvent.click(screen.getByRole("button", { name: copy.paletteLabels.end }));
		fireEvent.click(screen.getByRole("button", { name: copy.paletteLabels.end }));
		fireEvent.input(screen.getByRole("textbox", { name: copy.title }), { target: { value: reserved } });
		await assertSurfaces();
		const transformName = locale === "en" ? "Transform" : "تحويل";
		fireEvent.click(screen.getByRole("button", { name: transformName }));
		await assertSurfaces();
		fireEvent.keyDown(window, { key: "k", ctrlKey: true });
		const dialog = await screen.findByRole("dialog", { name: copy.find.title });
		expect(
			within(dialog).getByRole("option", {
				name: locale === "en" ? `Add ${transformName}` : `أضف ${transformName}`,
			}),
		).toBeTruthy();
		expect(
			within(dialog).getByRole("option", {
				name: locale === "en" ? `Go to ${transformName}` : `انتقل إلى ${transformName}`,
			}),
		).toBeTruthy();
		fireEvent.keyDown(within(dialog).getByRole("combobox"), { key: "Escape" });
		await waitFor(() => expect(screen.queryByRole("dialog", { name: copy.find.title })).toBeNull());
		fireEvent.click(steps().getByRole("button", { name: reserved }));
		fireEvent.click(screen.getByRole("button", { name: `${copy.duplicate} ⌘D` }));
		await assertSurfaces();
	});
}

test("WebMCP registration helpers register and clean up when document.modelContext is present, and no-op when absent", () => {
	expect(() => registerBuilderAgentTools()()).not.toThrow();
	expect(() => registerDashboardAgentTools()()).not.toThrow();

	const registered: string[] = [];
	const unregistered: string[] = [];
	Object.defineProperty(document, "modelContext", {
		configurable: true,
		value: {
			registerTool(tool: { name: string }, options?: { signal?: AbortSignal }) {
				registered.push(tool.name);
				options?.signal?.addEventListener(
					"abort",
					() => {
						unregistered.push(tool.name);
					},
					{ once: true },
				);
				return Promise.resolve();
			},
			unregisterTool(name: string) {
				unregistered.push(name);
			},
		},
	});

	try {
		const cleanupBuilder = registerBuilderAgentTools();
		expect(registered.length).toBeGreaterThan(0);
		cleanupBuilder();
		expect(unregistered.length).toBe(registered.length);

		registered.length = 0;
		unregistered.length = 0;

		const cleanupDashboard = registerDashboardAgentTools();
		expect(registered.length).toBeGreaterThan(0);
		cleanupDashboard();
		expect(unregistered.length).toBe(registered.length);
	} finally {
		delete (document as Document & { modelContext?: unknown }).modelContext;
	}
});

for (const locale of ["en", "ar"] as const) {
	test(`PetraRunPanel shows Petra Squadmate in planning and running states in ${locale}`, () => {
		const { rerender, container } = render(
			<PetraRunPanel
				locale={locale}
				phase="planning"
				steps={[{ id: "insert", label: builderCopy[locale].petraSteps.insert, status: "pending" }]}
				reducedMotion={false}
				onStop={() => {}}
				onReplay={() => {}}
				onClose={() => {}}
			/>,
		);
		expect(container.querySelector('.builder-petra-log__status [data-state="planning"]')).toBeTruthy();

		rerender(
			<PetraRunPanel
				locale={locale}
				phase="running"
				steps={[{ id: "insert", label: builderCopy[locale].petraSteps.insert, status: "active" }]}
				reducedMotion={false}
				onStop={() => {}}
				onReplay={() => {}}
				onClose={() => {}}
			/>,
		);
		expect(container.querySelector('.builder-petra-log__status [data-state="running"]')).toBeTruthy();
	});
}
