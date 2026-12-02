import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActionHandler } from "../../openui/action-handler.js";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
import { TaskQueue, type TaskQueueItem } from "./TaskQueue.js";
import { taskQueue } from "./task-queue.js";

afterEach(() => {
	cleanup();
});

const sampleTasks: TaskQueueItem[] = [
	{
		id: "t1",
		agent: "zurich",
		title: "Reconcile Mada settlements",
		step: "Matching 112 payouts",
		state: "running",
		progress: 68,
	},
	{
		id: "t2",
		agent: "giza",
		title: "Sync stock across channels",
		step: "Updating Salla counts",
		state: "running",
		progress: 41,
	},
	{ id: "t3", agent: "rio", title: "Generate studio product photos", meta: "Rio · 12 SKUs", state: "queued" },
	{ id: "t4", agent: "pisa", title: "Prepare Aramex manifest", meta: "Pisa · 26 orders", state: "queued" },
	{ id: "t5", agent: "kyoto", title: "Draft return policy replies", meta: "Kyoto · 7 threads", state: "queued" },
	{ id: "t6", agent: "pisa", title: "Send order dispatch updates", meta: "Pisa · Done in 48 s", state: "done" },
	{ id: "t7", agent: "zurich", title: "Export ZATCA VAT summary", meta: "Zurich · Failed", state: "failed" },
	{ id: "t8", agent: "giza", title: "Import supplier price sheet", meta: "Giza · Canceled", state: "canceled" },
	{ id: "t9", agent: "rio", title: "Translate campaign headings", meta: "Rio · Done in 32 s", state: "done" },
];

describe("TaskQueue", () => {
	it.each(["en", "ar"] as const)("synchronizes streamed input and retains accepted actions in %s", (locale) => {
		const stream = (tasks: TaskQueueItem[]) => `root = TaskQueue(${JSON.stringify(tasks)})`;
		const tasks = sampleTasks.slice(0, 1);
		const { rerender } = render(<TensquadsRenderer stream={stream(tasks)} locale={locale} />);
		const pause = locale === "ar" ? "إيقاف مؤقت" : "Pause";
		const resume = locale === "ar" ? "استئناف" : "Resume";
		fireEvent.click(screen.getByRole("button", { name: `${pause}: ${tasks[0]!.title}` }));
		expect(screen.getByRole("button", { name: `${resume}: ${tasks[0]!.title}` })).toBeInTheDocument();
		rerender(<TensquadsRenderer stream={stream(tasks)} locale={locale} />);
		expect(screen.getByRole("button", { name: `${resume}: ${tasks[0]!.title}` })).toBeInTheDocument();
		const updated = [{ ...tasks[0]!, progress: 90 }, sampleTasks[2]!];
		rerender(<TensquadsRenderer stream={stream(updated)} locale={locale} />);
		expect(screen.getByRole("progressbar", { name: tasks[0]!.title })).toHaveAttribute("aria-valuenow", "90");
		expect(screen.getByText(sampleTasks[2]!.title)).toBeInTheDocument();
		expect(screen.getByRole("button", { name: `${pause}: ${tasks[0]!.title}` })).toBeInTheDocument();
		rerender(<TensquadsRenderer stream={stream([{ ...tasks[0]!, state: "done" }])} locale={locale} />);
		expect(screen.queryByRole("progressbar")).toBeNull();
		rerender(<TensquadsRenderer stream={stream(tasks)} locale={locale} />);
		expect(screen.getByRole("button", { name: `${pause}: ${tasks[0]!.title}` })).toBeInTheDocument();
	});

	it.each(["keyboard", "drag"] as const)("emits reconstructible queue order for %s moves", (method) => {
		const onAction = vi.fn();
		const { container } = render(
			<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(sampleTasks)})`} onAction={onAction} />,
		);
		if (method === "keyboard")
			fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex/ }), { key: "ArrowUp" });
		else {
			const rows = container.querySelectorAll('[data-slot="task-queue-queued-item"]');
			const dataTransfer = { effectAllowed: "", dropEffect: "", setData: vi.fn(), getData: () => "t4" };
			fireEvent.dragStart(rows[1]!, { dataTransfer });
			fireEvent.drop(rows[0]!, { dataTransfer });
		}
		expect(onAction).toHaveBeenLastCalledWith(
			expect.objectContaining({
				params: expect.objectContaining({
					action: "reorder",
					order: ["t1", "t2", "t4", "t3", "t5", "t6", "t7", "t8", "t9"],
				}),
			}),
		);
	});

	it("accepts asynchronous OpenUI actions and discards superseded requests", async () => {
		let resolve!: (accepted: boolean) => void;
		const onAction = vi.fn(
			() =>
				new Promise<boolean>((done) => {
					resolve = done;
				}),
		);
		const stream = (progress: number) =>
			`root = TaskQueue(${JSON.stringify([{ ...sampleTasks[0]!, progress }, sampleTasks[2]!])}, 1)`;
		const { rerender } = render(<TensquadsRenderer stream={stream(68)} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Reconcile Mada settlements" }));
		expect(screen.getByRole("progressbar", { name: "Reconcile Mada settlements" })).toBeInTheDocument();
		await act(async () => {
			resolve(true);
		});
		expect(screen.queryByRole("progressbar", { name: "Reconcile Mada settlements" })).toBeNull();
		expect(screen.getByRole("progressbar", { name: "Generate studio product photos" })).toBeInTheDocument();
		rerender(<TensquadsRenderer stream={stream(80)} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Reconcile Mada settlements" }));
		rerender(<TensquadsRenderer stream={stream(90)} onAction={onAction} />);
		await act(async () => {
			resolve(true);
		});
		expect(screen.getByRole("progressbar", { name: "Reconcile Mada settlements" })).toHaveAttribute(
			"aria-valuenow",
			"90",
		);
		expect(screen.getByRole("button", { name: /Reorder Generate studio/ })).toBeInTheDocument();
	});
	describe.each(["React", "OpenUI"] as const)("%s approval with changed concurrency", (surface) => {
		it.each(["cancel", "retry"] as const)(
			"locks %s to the emitted result and ignores concurrency changes during approval",
			async (action) => {
				const tasks =
					action === "cancel"
						? [sampleTasks[0]!, sampleTasks[1]!, sampleTasks[2]!]
						: [sampleTasks[0]!, sampleTasks[2]!, sampleTasks[6]!];
				let approve!: (accepted: boolean) => void;
				const handler = vi.fn(
					(_value: TaskQueueItem[] | Parameters<ActionHandler>[0]) =>
						new Promise<boolean>((resolve) => {
							approve = resolve;
						}),
				);
				const queue = (concurrency: number) =>
					surface === "React" ? (
						<TaskQueue defaultTasks={tasks} concurrency={concurrency} onTasksChange={handler} />
					) : (
						<TensquadsRenderer
							stream={`root = TaskQueue(${JSON.stringify(tasks)}, ${concurrency})`}
							onAction={handler}
						/>
					);
				const { rerender } = render(queue(2));
				fireEvent.click(
					screen.getByRole("button", {
						name: action === "cancel" ? "Cancel: Reconcile Mada settlements" : "Retry: Export ZATCA VAT summary",
					}),
				);
				expect(handler).toHaveBeenCalledOnce();
				const emitted: TaskQueueItem[] =
					surface === "React"
						? (handler.mock.calls[0]![0] as TaskQueueItem[])
						: ((handler.mock.calls[0]![0] as Parameters<ActionHandler>[0]).params.tasks as TaskQueueItem[]);
				const expected =
					action === "cancel"
						? [{ ...tasks[0]!, state: "canceled" }, tasks[1]!, { ...tasks[2]!, state: "running" }]
						: [tasks[0]!, { ...tasks[1]!, state: "running" }, { ...tasks[2]!, state: "queued", progress: 0 }];
				expect(emitted).toEqual(expected);
				expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
				for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-disabled", "true");
				rerender(queue(1));
				expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
				await act(async () => {
					approve(true);
				});
				expect(screen.getByRole("region")).not.toHaveAttribute("aria-busy", "true");
				expect(screen.getAllByRole("progressbar")).toHaveLength(2);
				expect(screen.getByRole("progressbar", { name: "Generate studio product photos" })).toBeInTheDocument();
				expect(
					screen.getByRole("progressbar", {
						name: action === "cancel" ? "Sync stock across channels" : "Reconcile Mada settlements",
					}),
				).toBeInTheDocument();
				expect(emitted.filter((task) => task.state === "running").length).toBeLessThanOrEqual(2);
				for (const task of emitted) {
					if (task.state === "queued")
						expect(screen.getByRole("button", { name: new RegExp(`Reorder ${task.title}`) })).toBeInTheDocument();
					else expect(screen.getByText(task.title).closest("li")).toHaveAttribute("data-state", task.state);
				}
				expect(handler).toHaveBeenCalledOnce();
				for (const button of screen.getAllByRole("button"))
					expect(button).not.toHaveAttribute("aria-disabled", "true");
			},
		);
	});

	it.each(["cancel", "retry"] as const)(
		"commits the identical %s array and ignores pending concurrency options",
		async (action) => {
			const tasks =
				action === "cancel"
					? [sampleTasks[0]!, sampleTasks[1]!, sampleTasks[2]!]
					: [sampleTasks[0]!, sampleTasks[2]!, sampleTasks[6]!];
			let approve!: (accepted: boolean) => void;
			const onTasksChange = vi.fn(
				(_tasks: TaskQueueItem[]) =>
					new Promise<boolean>((resolve) => {
						approve = resolve;
					}),
			);
			const options = {
				id: "queue-approval",
				defaultTasks: tasks,
				concurrency: 2,
				locale: "en" as const,
				onTasksChange,
			};
			const queue = taskQueue(options);
			try {
				queue.api.act(action, action === "cancel" ? "t1" : "t7");
				const emitted = onTasksChange.mock.calls[0]![0];
				queue.setOptions({ ...options, concurrency: 1 });
				expect(queue.get().concurrency).toBe(2);
				expect(queue.get().pending).toBe(true);
				queue.api.act("pause", "t1");
				expect(onTasksChange).toHaveBeenCalledOnce();
				await act(async () => {
					approve(true);
				});
				expect(queue.get().tasks).toBe(emitted);
				expect(queue.get().pending).toBe(false);
				expect(queue.get().tasks.filter((task) => task.state === "running")).toHaveLength(2);
				queue.setOptions({ ...options, concurrency: 1 });
				expect(queue.get().concurrency).toBe(2);
				queue.setOptions({ ...options, concurrency: 3 });
				expect(queue.get().concurrency).toBe(3);
			} finally {
				queue.destroy();
			}
		},
	);

	it("preserves accepted OpenUI interactions when only concurrency changes", () => {
		const tasks = [sampleTasks[0]!, sampleTasks[2]!];
		const queue = (concurrency: number) => (
			<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(tasks)}, ${concurrency})`} />
		);
		const { rerender } = render(queue(1));
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Reconcile Mada settlements" }));
		rerender(queue(2));
		expect(screen.getByRole("button", { name: "Retry: Reconcile Mada settlements" })).toBeInTheDocument();
		expect(screen.getByRole("progressbar", { name: "Generate studio product photos" })).toBeInTheDocument();
	});

	describe.each(["React", "OpenUI"] as const)("%s promotion progress", (surface) => {
		it.each(["cancel", "retry"] as const)("preserves queued progress after %s", (action) => {
			const queued: TaskQueueItem[] = [
				{ id: "unknown", agent: "rio", title: "Unknown progress", state: "queued" },
				{ id: "null", agent: "pisa", title: "Null progress", state: "queued", progress: null },
				{ id: "known", agent: "giza", title: "Known progress", state: "queued", progress: 37 },
			];
			const target: TaskQueueItem = {
				id: "target",
				agent: "zurich",
				title: "Target task",
				state: action === "cancel" ? "running" : "failed",
				progress: 68,
			};
			const tasks = [target, ...queued];
			const handler = vi.fn((_value: TaskQueueItem[] | Parameters<ActionHandler>[0]) => true);
			render(
				surface === "React" ? (
					<TaskQueue defaultTasks={tasks} concurrency={4} onTasksChange={handler} />
				) : (
					<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(tasks)}, 4)`} onAction={handler} />
				),
			);
			fireEvent.click(
				screen.getByRole("button", { name: `${action === "cancel" ? "Cancel" : "Retry"}: Target task` }),
			);
			expect(handler).toHaveBeenCalledOnce();
			const emitted =
				surface === "React"
					? (handler.mock.calls[0]![0] as TaskQueueItem[])
					: ((handler.mock.calls[0]![0] as Parameters<ActionHandler>[0]).params.tasks as TaskQueueItem[]);
			expect(emitted.find((task) => task.id === "unknown")).toEqual({ ...queued[0], state: "running" });
			expect(emitted.find((task) => task.id === "unknown")).not.toHaveProperty("progress");
			expect(emitted.find((task) => task.id === "null")).toEqual({ ...queued[1], state: "running" });
			expect(emitted.find((task) => task.id === "known")).toEqual({ ...queued[2], state: "running" });
			for (const title of ["Unknown progress", "Null progress"]) {
				const bar = screen.getByRole("progressbar", { name: title });
				expect(bar).toHaveAttribute("data-indeterminate");
				expect(bar).not.toHaveAttribute("aria-valuenow");
				expect(bar.querySelector('[data-slot="progress-value"]')).toBeNull();
			}
			expect(screen.getByRole("progressbar", { name: "Known progress" })).toHaveAttribute("aria-valuenow", "37");
			if (action === "retry") {
				expect(emitted.find((task) => task.id === "target")).toEqual({ ...target, state: "running", progress: 0 });
				expect(screen.getByRole("progressbar", { name: "Target task" })).toHaveAttribute("aria-valuenow", "0");
			}
		});
	});

	it("emits cancellation and retry promotion states", () => {
		const onAction = vi.fn();
		const tasks = [sampleTasks[0]!, sampleTasks[2]!, sampleTasks[6]!];
		render(<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(tasks)}, 1)`} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Reconcile Mada settlements" }));
		expect(onAction.mock.calls.at(-1)![0].params.tasks).toEqual([
			{ ...tasks[0], state: "canceled" },
			{ ...tasks[1], state: "running" },
			tasks[2],
		]);
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Generate studio product photos" }));
		fireEvent.click(screen.getByRole("button", { name: "Retry: Export ZATCA VAT summary" }));
		expect(onAction.mock.calls.at(-1)![0].params.tasks).toEqual([
			{ ...tasks[0], state: "canceled" },
			{ ...tasks[1], state: "canceled" },
			{ ...tasks[2], state: "running", progress: 0 },
		]);
	});

	describe.each(["pause", "resume", "cancel", "retry", "reorder"] as const)("%s acceptance", (action) => {
		const tasks = [sampleTasks[0]!, sampleTasks[1]!, sampleTasks[2]!, sampleTasks[3]!, sampleTasks[6]!].map(
			(task, index) => (index === 0 && action === "resume" ? { ...task, state: "paused" as const } : task),
		);
		const trigger = () => {
			if (action === "reorder")
				fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex/ }), { key: "ArrowUp" });
			else
				fireEvent.click(
					screen.getByRole("button", {
						name:
							action === "retry"
								? "Retry: Export ZATCA VAT summary"
								: `${action[0]!.toUpperCase()}${action.slice(1)}: Reconcile Mada settlements`,
					}),
				);
		};
		const snapshot = (container: HTMLElement) =>
			Array.from(container.querySelectorAll("[data-state], .ts-task-queue__qrow-title"), (element) => [
				element.getAttribute("data-state"),
				element.textContent,
			]);
		it.each(["false", "throw", "async false", "reject"])(
			"keeps state and announcements unchanged on %s",
			async (mode) => {
				const onAction: ActionHandler = vi.fn(() => {
					if (mode === "throw") throw new Error("Refused");
					if (mode === "reject") return Promise.reject(new Error("Refused"));
					if (mode === "async false") return Promise.resolve(false);
					return false;
				});
				const { container } = render(
					<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(tasks)})`} onAction={onAction} />,
				);
				const before = snapshot(container);
				await act(async () => {
					trigger();
				});
				expect(onAction).toHaveBeenCalledOnce();
				expect(screen.getByRole("region")).not.toHaveAttribute("aria-busy", "true");
				for (const button of screen.getAllByRole("button"))
					expect(button).not.toHaveAttribute("aria-disabled", "true");
				expect(snapshot(container)).toEqual(before);
				expect(screen.getByRole("status")).toBeEmptyDOMElement();
			},
		);
		it("waits for asynchronous acceptance", async () => {
			let resolve!: (accepted: boolean) => void;
			const onTasksChange = vi.fn(
				() =>
					new Promise<boolean>((done) => {
						resolve = done;
					}),
			);
			const { container } = render(<TaskQueue defaultTasks={tasks} onTasksChange={onTasksChange} />);
			const before = snapshot(container);
			trigger();
			expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
			for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-disabled", "true");
			fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex/ }), { key: "ArrowUp" });
			const rows = container.querySelectorAll('[data-slot="task-queue-queued-item"]');
			const dataTransfer = { effectAllowed: "", dropEffect: "", setData: vi.fn(), getData: () => "t4" };
			fireEvent.dragStart(rows[1]!, { dataTransfer });
			fireEvent.drop(rows[0]!, { dataTransfer });
			expect(onTasksChange).toHaveBeenCalledOnce();
			expect(snapshot(container)).toEqual(before);
			expect(screen.getByRole("status")).toBeEmptyDOMElement();
			await act(async () => {
				resolve(true);
			});
			expect(snapshot(container)).not.toEqual(before);
			expect(screen.getByRole("status")).not.toBeEmptyDOMElement();
		});
	});

	it("exposes queue transitions through its primitive to an agent", async () => {
		const agent = createAgent();
		render(<TaskQueue defaultTasks={sampleTasks} />);
		await act(async () => {
			const result = await agent.act({ steps: [{ ref: "Agent tasks", action: "act", args: ["cancel", "t1"] }] });
			expect(result.ok).toBe(true);
		});
		expect(screen.queryByRole("progressbar", { name: "Reconcile Mada settlements" })).toBeNull();
		expect(screen.getByRole("progressbar", { name: "Generate studio product photos" })).toBeInTheDocument();
	});

	it("renders running progress bars, pauses/resumes, and cancels with concurrency promotion", () => {
		const onTasksChange = vi.fn();
		render(<TaskQueue defaultTasks={sampleTasks} concurrency={2} onTasksChange={onTasksChange} />);

		expect(screen.getByRole("progressbar", { name: "Reconcile Mada settlements" })).toHaveAttribute(
			"aria-valuenow",
			"68",
		);

		fireEvent.click(screen.getByRole("button", { name: "Pause: Reconcile Mada settlements" }));
		expect(onTasksChange).toHaveBeenLastCalledWith(expect.any(Array), "pause", "t1");
		expect(screen.getByText("Paused")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Resume: Reconcile Mada settlements" }));
		expect(onTasksChange).toHaveBeenLastCalledWith(expect.any(Array), "resume", "t1");

		// Canceling a running task promotes the first queued task ("t3") to running up to concurrency=2
		fireEvent.click(screen.getByRole("button", { name: "Cancel: Sync stock across channels" }));
		const [nextTasks, action, id] = onTasksChange.mock.calls.at(-1)!;
		expect(action).toBe("cancel");
		expect(id).toBe("t2");
		expect(nextTasks.find((t: TaskQueueItem) => t.id === "t2")?.state).toBe("canceled");
		expect(nextTasks.find((t: TaskQueueItem) => t.id === "t3")?.state).toBe("running");
		expect(nextTasks.filter((t: TaskQueueItem) => t.state === "running")).toHaveLength(2);
	});

	describe.each(["React", "OpenUI"] as const)("%s keyboard focus during approval", (surface) => {
		it.each(["accept", "veto", "reject"] as const)(
			"keeps the grip focused and can move again after %s",
			async (outcome) => {
				let settle!: () => void;
				const handler = vi.fn(
					(_value: TaskQueueItem[] | Parameters<ActionHandler>[0]) =>
						new Promise<boolean>((resolve, reject) => {
							settle = () =>
								outcome === "reject" ? reject(new Error("Host refused")) : resolve(outcome === "accept");
						}),
				);
				const { container } = render(
					surface === "React" ? (
						<TaskQueue defaultTasks={sampleTasks} onTasksChange={handler} />
					) : (
						<TensquadsRenderer stream={`root = TaskQueue(${JSON.stringify(sampleTasks)})`} onAction={handler} />
					),
				);
				const grip = screen.getByRole("button", { name: /Reorder Draft return policy replies/ });
				grip.focus();
				fireEvent.keyDown(grip, { key: "ArrowUp" });
				expect(grip).toHaveFocus();
				expect(grip).not.toBeDisabled();
				expect(grip).toHaveAttribute("aria-disabled", "true");
				fireEvent.keyDown(grip, { key: "ArrowUp" });
				expect(handler).toHaveBeenCalledOnce();
				await act(async () => {
					settle();
				});
				expect(grip).toHaveFocus();
				expect(grip).not.toHaveAttribute("aria-disabled", "true");
				fireEvent.keyDown(grip, { key: "ArrowUp" });
				expect(handler).toHaveBeenCalledTimes(2);
				expect(grip).toHaveFocus();
				await act(async () => {
					settle();
				});
				expect(
					Array.from(container.querySelectorAll(".ts-task-queue__qrow-title"), (item) => item.textContent),
				).toEqual(
					outcome === "accept"
						? ["Draft return policy replies", "Generate studio product photos", "Prepare Aramex manifest"]
						: ["Generate studio product photos", "Prepare Aramex manifest", "Draft return policy replies"],
				);
			},
		);
	});

	it.each(["pause", "resume", "cancel", "retry"] as const)(
		"preserves a focus destination after asynchronous %s",
		async (action) => {
			let approve!: (accepted: boolean) => void;
			const onTasksChange = () =>
				new Promise<boolean>((resolve) => {
					approve = resolve;
				});
			const tasks =
				action === "resume"
					? sampleTasks.map((task) => (task.id === "t1" ? { ...task, state: "paused" as const } : task))
					: sampleTasks;
			render(<TaskQueue defaultTasks={tasks} onTasksChange={onTasksChange} finishedLimit={20} />);
			const button = screen.getByRole("button", {
				name:
					action === "retry"
						? "Retry: Export ZATCA VAT summary"
						: `${action[0]!.toUpperCase()}${action.slice(1)}: Reconcile Mada settlements`,
			});
			button.focus();
			fireEvent.click(button);
			expect(button).toHaveFocus();
			expect(button).not.toBeDisabled();
			expect(button).toHaveAttribute("aria-disabled", "true");
			await act(async () => {
				approve(true);
				await new Promise((resolve) => setTimeout(resolve, 0));
			});
			if (action === "cancel")
				expect(screen.getByRole("button", { name: "Retry: Reconcile Mada settlements" })).toHaveFocus();
			else if (action === "retry")
				expect(screen.getByRole("button", { name: /Reorder Export ZATCA VAT summary/ })).toHaveFocus();
			else expect(button).toHaveFocus();
		},
	);

	it("recovers focus when finished expansion removes its button", async () => {
		render(<TaskQueue defaultTasks={sampleTasks} />);
		const button = screen.getByRole("button", { name: "Show 1 more" });
		button.focus();
		await act(async () => {
			fireEvent.click(button);
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(screen.getByRole("button", { name: "Pause: Reconcile Mada settlements" })).toHaveFocus();
	});

	it("reorders queued tasks by keyboard (ArrowUp, ArrowDown, Home, End) and preserves focus", () => {
		const onTasksChange = vi.fn();
		const { container } = render(<TaskQueue defaultTasks={sampleTasks} onTasksChange={onTasksChange} />);

		const queuedTitles = () =>
			Array.from(container.querySelectorAll(".ts-task-queue__qrow-title"), (el) => el.textContent);
		expect(queuedTitles()).toEqual([
			"Generate studio product photos",
			"Prepare Aramex manifest",
			"Draft return policy replies",
		]);

		const aramexGrip = screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ });
		aramexGrip.focus();
		fireEvent.keyDown(aramexGrip, { key: "ArrowUp" });
		expect(queuedTitles()).toEqual([
			"Prepare Aramex manifest",
			"Generate studio product photos",
			"Draft return policy replies",
		]);
		expect(onTasksChange).toHaveBeenLastCalledWith(expect.any(Array), "reorder", "t4");
		expect(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ })).toHaveFocus();

		fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ }), { key: "End" });
		expect(queuedTitles()).toEqual([
			"Generate studio product photos",
			"Draft return policy replies",
			"Prepare Aramex manifest",
		]);
		expect(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ })).toHaveFocus();

		fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ }), { key: "Home" });
		expect(queuedTitles()).toEqual([
			"Prepare Aramex manifest",
			"Generate studio product photos",
			"Draft return policy replies",
		]);
		expect(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ })).toHaveFocus();

		fireEvent.keyDown(screen.getByRole("button", { name: /Reorder Prepare Aramex manifest/ }), { key: "ArrowDown" });
		expect(queuedTitles()).toEqual([
			"Generate studio product photos",
			"Prepare Aramex manifest",
			"Draft return policy replies",
		]);
	});

	it("reorders queued tasks by drag and drop", () => {
		const onTasksChange = vi.fn();
		const { container } = render(<TaskQueue defaultTasks={sampleTasks} onTasksChange={onTasksChange} />);
		const rows = container.querySelectorAll('[data-slot="task-queue-queued-item"]');
		const dataTransfer = {
			effectAllowed: "",
			dropEffect: "",
			setData: vi.fn(),
			getData: vi.fn(() => "t5"),
		};
		fireEvent.dragStart(rows[2]!, { dataTransfer });
		fireEvent.dragOver(rows[0]!, { dataTransfer });
		fireEvent.drop(rows[0]!, { dataTransfer });
		fireEvent.dragEnd(rows[2]!, { dataTransfer });

		expect(onTasksChange).toHaveBeenCalledWith(expect.any(Array), "reorder", "t5");
		const queuedTitles = Array.from(container.querySelectorAll(".ts-task-queue__qrow-title"), (el) => el.textContent);
		expect(queuedTitles).toEqual([
			"Draft return policy replies",
			"Generate studio product photos",
			"Prepare Aramex manifest",
		]);
	});

	it("retries failed or canceled tasks and expands finished list with Show N more", () => {
		const onTasksChange = vi.fn();
		render(<TaskQueue defaultTasks={sampleTasks} finishedLimit={3} onTasksChange={onTasksChange} />);

		expect(screen.queryByText("Translate campaign headings")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Show 1 more" }));
		expect(screen.getByText("Translate campaign headings")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Retry: Export ZATCA VAT summary" }));
		const [nextTasks, action, id] = onTasksChange.mock.calls.at(-1)!;
		expect(action).toBe("retry");
		expect(id).toBe("t7");
		expect(nextTasks.find((t: TaskQueueItem) => t.id === "t7")?.state).toBe("queued");
	});

	it.each(["en", "ar"] as const)(
		"counts actual running and done states in the %s header while retaining list groups",
		(locale) => {
			const tasks: TaskQueueItem[] = [
				{ id: "active", agent: "rio", title: "Active task", state: "running" },
				{ id: "paused", agent: "rio", title: "Paused task", state: "paused" },
				{ id: "queued", agent: "rio", title: "Queued task", state: "queued" },
				{ id: "done", agent: "rio", title: "Completed task", state: "done" },
				{ id: "failed", agent: "rio", title: "Failed task", state: "failed" },
				{ id: "canceled", agent: "rio", title: "Canceled task", state: "canceled" },
			];
			const { container, rerender } = render(<TaskQueue tasks={tasks} locale={locale} />);
			expect(
				screen.getByText(
					locale === "ar" ? "١ قيد العمل · ١ في الانتظار · ١ مكتملة" : "1 running · 1 queued · 1 done",
				),
			).toBeInTheDocument();
			expect(container.querySelectorAll('[data-slot="task-queue-running-item"]')).toHaveLength(2);
			expect(container.querySelectorAll('[data-slot="task-queue-finished-item"]')).toHaveLength(3);
			rerender(
				<TaskQueue
					tasks={tasks.filter(
						(task) => task.state === "paused" || task.state === "failed" || task.state === "canceled",
					)}
					locale={locale}
				/>,
			);
			expect(
				screen.getByText(
					locale === "ar" ? "٠ قيد العمل · ٠ في الانتظار · ٠ مكتملة" : "0 running · 0 queued · 0 done",
				),
			).toBeInTheDocument();
			expect(screen.getByText("Paused task")).toBeInTheDocument();
			expect(screen.getByText("Failed task")).toBeInTheDocument();
			expect(screen.getByText("Canceled task")).toBeInTheDocument();
		},
	);

	it("renders empty state and Arabic localized copy", () => {
		const { rerender } = render(<TaskQueue tasks={[]} locale="ar" />);
		expect(screen.getByText("القائمة فارغة")).toBeInTheDocument();

		rerender(<TaskQueue tasks={sampleTasks} locale="ar" finishedLimit={3} />);
		expect(screen.getByText("قيد التنفيذ")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "عرض ١ إضافية" })).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)(
		"renders indeterminate progress for running tasks without progress in %s",
		(locale) => {
			const tasks: TaskQueueItem[] = [
				{
					id: "undef",
					agent: "zurich",
					title: locale === "ar" ? "فحص الاتصال" : "Checking gateway",
					state: "running",
				},
				{
					id: "null",
					agent: "giza",
					title: locale === "ar" ? "مزامنة الفهرس" : "Syncing catalog",
					state: "running",
					progress: null,
				},
				{
					id: "det",
					agent: "rio",
					title: locale === "ar" ? "تحديث الصور" : "Updating photos",
					state: "running",
					progress: 68,
				},
			];
			render(<TaskQueue tasks={tasks} locale={locale} />);

			for (const item of tasks.slice(0, 2)) {
				const bar = screen.getByRole("progressbar", { name: item.title });
				expect(bar).toHaveClass("ts-progress", "ts-task-queue__progress");
				expect(bar).toHaveAttribute("data-indeterminate");
				expect(bar).not.toHaveAttribute("aria-valuenow");
				const indicator = bar.querySelector('[data-slot="progress-indicator"]');
				expect(indicator).toHaveClass("ts-progress__indicator", "ts-task-queue__indicator");
				expect(indicator).toHaveAttribute("data-indeterminate");
				expect(bar.querySelector('[data-slot="progress-value"]')).toBeNull();
			}

			const determinate = screen.getByRole("progressbar", { name: tasks[2]!.title });
			expect(determinate).toHaveAttribute("aria-valuenow", "68");
			expect(determinate).not.toHaveAttribute("data-indeterminate");
			expect(determinate.querySelector('[data-slot="progress-value"]')).toHaveTextContent(
				locale === "ar" ? "٦٨٪" : "68%",
			);
		},
	);

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s without error", (locale) => {
		const stream = readFileSync(
			resolve(process.cwd(), `packages/ui/src/react/TaskQueue/TaskQueue.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		render(<TensquadsRenderer stream={stream} locale={locale} onError={onError} />);
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		expect(
			screen.getByRole("region", {
				name: locale === "ar" ? "مساحة عمل المتجر · مهام الفريق" : "Store workspace · Agent tasks",
			}),
		).toBeInTheDocument();
	});

	it.each(["streaming", "locked"] as const)(
		"disables actions with aria-disabled and blocks dispatch when %s",
		(mode) => {
			const onAction = vi.fn();
			const stream = `root = TaskQueue(${JSON.stringify(sampleTasks)})`;
			const { container } = render(
				mode === "streaming" ? (
					<TensquadsRenderer stream={stream} isStreaming onAction={onAction} />
				) : (
					<ChatReply reply={`\`\`\`openui\n${stream}\n\`\`\``} locked onAction={onAction} />
				),
			);

			const pauseButton = screen.getByRole("button", { name: "Pause: Reconcile Mada settlements" });
			const cancelButton = screen.getByRole("button", { name: "Cancel: Reconcile Mada settlements" });
			const retryButton = screen.getByRole("button", { name: "Retry: Export ZATCA VAT summary" });
			const gripButton = screen.getByRole("button", { name: /Reorder Prepare Aramex/ });

			for (const control of [pauseButton, cancelButton, retryButton, gripButton]) {
				expect(control).not.toBeDisabled();
				expect(control).toHaveAttribute("aria-disabled", "true");
				control.focus();
				expect(control).toHaveFocus();
			}

			fireEvent.click(pauseButton);
			fireEvent.click(cancelButton);
			fireEvent.click(retryButton);
			fireEvent.keyDown(gripButton, { key: "ArrowUp" });

			const rows = container.querySelectorAll('[data-slot="task-queue-queued-item"]');
			expect(rows[1]).toHaveAttribute("draggable", "false");
			const dataTransfer = { effectAllowed: "", dropEffect: "", setData: vi.fn(), getData: () => "t4" };
			fireEvent.dragStart(rows[1]!, { dataTransfer });
			fireEvent.drop(rows[0]!, { dataTransfer });

			expect(onAction).not.toHaveBeenCalled();
		},
	);
});
