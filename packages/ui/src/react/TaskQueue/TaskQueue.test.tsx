import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { TaskQueue, type TaskQueueItem } from "./TaskQueue.js";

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

	it("renders empty state and Arabic localized copy", () => {
		const { rerender } = render(<TaskQueue tasks={[]} locale="ar" />);
		expect(screen.getByText("القائمة فارغة")).toBeInTheDocument();

		rerender(<TaskQueue tasks={sampleTasks} locale="ar" finishedLimit={3} />);
		expect(screen.getByText("قيد التنفيذ")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "عرض ١ إضافية" })).toBeInTheDocument();
	});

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
});
