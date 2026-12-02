import { createChange, createFocusRecovery, definePrimitive } from "@ui-sdk/core";
import type { Locale } from "../../schemas/index.js";
import type { TaskQueueAction, TaskQueueItem, TaskQueueProps, TaskQueueState } from "./TaskQueue.js";

function isRunningGroup(state: TaskQueueState): boolean {
	return state === "running" || state === "paused";
}

function promoteQueued(list: TaskQueueItem[], concurrency: number): TaskQueueItem[] {
	const limit = Math.max(1, Math.floor(concurrency));
	let active = list.filter((item) => isRunningGroup(item.state)).length;
	if (active >= limit) return list;
	return list.map((item) => {
		if (item.state === "queued" && active < limit) {
			active += 1;
			return { ...item, state: "running" as const };
		}
		return item;
	});
}

function reorderQueuedTasks(list: readonly TaskQueueItem[], fromIndex: number, toIndex: number): TaskQueueItem[] {
	const queuedIndices: number[] = [];
	for (let i = 0; i < list.length; i += 1) {
		if (list[i]?.state === "queued") queuedIndices.push(i);
	}
	const queuedItems = queuedIndices.map((idx) => list[idx]!);
	const [moved] = queuedItems.splice(fromIndex, 1);
	queuedItems.splice(toIndex, 0, moved!);
	const next = [...list];
	for (let i = 0; i < queuedIndices.length; i += 1) {
		next[queuedIndices[i]!] = queuedItems[i]!;
	}
	return next;
}

function applyTaskQueueAction(
	tasks: readonly TaskQueueItem[],
	action: TaskQueueAction,
	id: string,
	concurrency: number,
	destination?: number,
): TaskQueueItem[] | null {
	const item = tasks.find((task) => task.id === id);
	if (!item) return null;
	let next: TaskQueueItem[];
	const queued = tasks.filter((task) => task.state === "queued");
	if (action === "reorder") {
		const from = queued.findIndex((task) => task.id === id);
		if (
			from < 0 ||
			destination === undefined ||
			!Number.isInteger(destination) ||
			destination < 0 ||
			destination >= queued.length ||
			from === destination
		)
			return null;
		next = reorderQueuedTasks(tasks, from, destination);
	} else if (action === "cancel") {
		if (!isRunningGroup(item.state)) return null;
		next = promoteQueued(
			tasks.map((task) => (task.id === id ? { ...task, state: "canceled" } : task)),
			concurrency,
		);
	} else if (action === "retry") {
		if (item.state !== "failed" && item.state !== "canceled") return null;
		next = promoteQueued(
			[...tasks.filter((task) => task.id !== id), { ...item, state: "queued", progress: 0 }],
			concurrency,
		);
	} else {
		if (action !== "pause" && action !== "resume") return null;
		if (item.state !== (action === "pause" ? "running" : "paused")) return null;
		next = tasks.map((task) =>
			task.id === id ? { ...task, state: action === "pause" ? "paused" : "running" } : task,
		);
	}
	return next;
}

type QueueOptions = Pick<TaskQueueProps, "tasks" | "defaultTasks" | "onTasksChange" | "disabled"> & {
	concurrency: number;
	locale: Locale;
};

export const taskQueue = definePrimitive({
	name: "task-queue",
	options: {
		tasks: "list",
		defaultTasks: "list",
		onTasksChange: "action",
		concurrency: "number",
		locale: "string",
		disabled: "boolean",
	},
	controlled: ["tasks"],
	state: (options: QueueOptions) => ({
		tasks: options.tasks ?? options.defaultTasks ?? [],
		showAllFinished: false,
		pending: false,
		disabled: Boolean(options.disabled),
		concurrency: options.concurrency,
		draggedId: null as string | null,
		dropTargetId: null as string | null,
		announcement: "",
	}),
	sync: (options) => ({
		...(options.tasks !== undefined ? { tasks: options.tasks } : {}),
		disabled: Boolean(options.disabled),
		...(options.disabled ? { draggedId: null, dropTargetId: null } : {}),
	}),
	api: (context) => {
		const change = createChange(context);
		const recovery = createFocusRecovery<{ id: string }>({
			fallback: (lost) => {
				const root = context.element("root");
				if (!root) return;
				return (
					Array.from(root.querySelectorAll<HTMLButtonElement>("button[data-task-id]")).find(
						(button) => button.dataset.taskId === lost.props.id,
					) ??
					root.querySelector<HTMLButtonElement>("button") ??
					root
				);
			},
		});
		let lastConcurrency = context.options().concurrency;
		context.onOptions((options) => {
			if (options.concurrency === lastConcurrency) return;
			lastConcurrency = options.concurrency;
			if (!context.store.get().pending) context.store.set({ concurrency: options.concurrency });
		});
		let alive = true;
		context.onDestroy(() => {
			alive = false;
		});
		const commit = (action: TaskQueueAction, id: string, message: string, destination?: number) => {
			const state = context.store.get();
			if (state.pending || state.disabled) return;
			const previous = state.tasks;
			const proposed = applyTaskQueueAction(previous, action, id, state.concurrency, destination);
			if (!proposed) return;
			const accept = (accepted: unknown) => {
				if (!alive || accepted === false || context.store.get().tasks !== previous) return;
				if (context.options().tasks === undefined) context.store.set({ tasks: proposed });
				context.store.set({ announcement: message });
			};
			const unlock = () => {
				if (alive) context.store.set({ pending: false });
			};
			context.store.set({ pending: true, draggedId: null, dropTargetId: null });
			try {
				const result = context.options().onTasksChange?.(proposed, action, id);
				if (result instanceof Promise) {
					void result.then(accept, () => {}).finally(unlock);
				} else {
					accept(result);
					unlock();
				}
			} catch {
				unlock();
			}
		};
		const message = (action: TaskQueueAction, item: TaskQueueItem, position?: number, total?: number) => {
			if (context.options().locale === "ar") {
				const number = (n: number) => new Intl.NumberFormat("ar-EG-u-nu-arab").format(n);
				if (action === "reorder")
					return `تم نقل ${item.title} إلى الموقع ${number(position!)} من ${number(total!)}`;
				return {
					pause: `تم إيقاف ${item.title} مؤقتًا`,
					resume: `تم استئناف ${item.title}`,
					cancel: `تم إلغاء ${item.title}`,
					retry: `تمت إعادة ${item.title} إلى القائمة`,
				}[action];
			}
			if (action === "reorder") return `Moved ${item.title} to position ${position} of ${total}`;
			return {
				pause: `Paused ${item.title}`,
				resume: `Resumed ${item.title}`,
				cancel: `Canceled ${item.title}`,
				retry: `Retried ${item.title}`,
			}[action];
		};
		const act = (action: TaskQueueAction, id: string, destination?: number) => {
			const state = context.store.get();
			const tasks = state.tasks;
			const item = tasks.find((task) => task.id === id);
			if (!item || state.pending || state.disabled) return;
			const queued = tasks.filter((task) => task.state === "queued");
			commit(
				action,
				id,
				message(action, item, destination === undefined ? undefined : destination + 1, queued.length),
				destination,
			);
		};
		return {
			recovery,
			act,
			showFinished: () => !context.store.get().pending && change("showAllFinished", true, { reason: "press" }),
			drag: (draggedId: string | null, dropTargetId: string | null = null) =>
				!context.store.get().pending &&
				!context.store.get().disabled &&
				context.store.set({ draggedId, dropTargetId }),
		};
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({ "aria-busy": state.pending ? "true" : undefined, tabindex: "-1" }),
			state: (state, { api }) => ({ ...state, act: api.act, showFinished: api.showFinished }),
		}),
		"running-item": slot<{ id: string }>({
			props: { id: "string" },
			bind: (el, part) => part.api.recovery.bind(el, part),
		}),
		"finished-item": slot<{ id: string }>({
			props: { id: "string" },
			bind: (el, part) => part.api.recovery.bind(el, part),
		}),
		expansion: slot<{ id: string }>({
			props: { id: "string" },
			bind: (el, part) => part.api.recovery.bind(el, part),
		}),
		grip: slot<{ taskId: string }>({
			props: { taskId: "string" },
			attrs: (state, { props }) => ({
				type: "button",
				"aria-disabled": state.pending || state.disabled ? "true" : undefined,
				"data-task-grip": "",
				"data-task-id": props.taskId,
			}),
			on: {
				keydown: (event, { api, store }) => {
					const grip =
						event.target instanceof Element
							? event.target.closest<HTMLButtonElement>("button[data-task-grip]")
							: null;
					if (!grip) return;
					const state = store.get();
					if (state.pending || state.disabled) return;
					const queued = state.tasks.filter((task) => task.state === "queued");
					const index = queued.findIndex((task) => task.id === grip.dataset.taskId);
					const destinations: Readonly<Record<string, number>> = {
						ArrowUp: index - 1,
						ArrowDown: index + 1,
						Home: 0,
						End: queued.length - 1,
					};
					const destination = destinations[event.key];
					if (destination === undefined) return;
					event.preventDefault();
					api.act("reorder", grip.dataset.taskId!, destination);
				},
			},
		}),
		"queued-item": slot<{ id: string }>({
			props: { id: "string" },
			bind: (el, part) => part.api.recovery.bind(el, part),
			attrs: (state, { props }) => ({
				draggable: state.pending || state.disabled ? "false" : "true",
				"data-dragging": state.draggedId === props.id ? "" : undefined,
				"data-drop-target": state.dropTargetId === props.id && state.draggedId !== props.id ? "" : undefined,
			}),
			on: {
				dragstart: (event, { api, props, store }) => {
					const state = store.get();
					if (state.pending || state.disabled) {
						event.preventDefault();
						return;
					}
					api.drag(props.id);
					event.dataTransfer!.effectAllowed = "move";
					event.dataTransfer!.setData("text/plain", props.id);
				},
				dragover: (event, { api, store, props }) => {
					const state = store.get();
					if (state.pending || state.disabled) return;
					event.preventDefault();
					event.dataTransfer!.dropEffect = "move";
					api.drag(state.draggedId, props.id);
				},
				dragleave: (_event, { api, store }) => api.drag(store.get().draggedId),
				drop: (event, { api, store, props }) => {
					const state = store.get();
					if (state.pending || state.disabled) return;
					event.preventDefault();
					const id = state.draggedId ?? event.dataTransfer!.getData("text/plain");
					api.drag(null);
					api.act(
						"reorder",
						id,
						state.tasks.filter((task) => task.state === "queued").findIndex((task) => task.id === props.id),
					);
				},
				dragend: (_event, { api }) => api.drag(null),
			},
		}),
	}),
	agent: { actions: ["act", "showFinished"] },
});
