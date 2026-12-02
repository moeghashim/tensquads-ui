import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import { z } from "zod/v4";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema, type Locale } from "../../schemas/index.js";
import { TaskQueue } from "./TaskQueue.js";
import { applyTaskQueueAction } from "./task-queue.js";

const taskSchema = z.object({
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	step: z.string().optional(),
	meta: z.string().optional(),
	state: z.enum(["running", "paused", "queued", "done", "failed", "canceled"]),
	progress: z.number().min(0).max(100).nullable().optional(),
});

const propsSchema = z.object({
	tasks: z.array(taskSchema),
	concurrency: z.number().int().positive().optional(),
	finishedLimit: z.number().int().positive().optional(),
	title: z.string().min(1).optional(),
	emptyTitle: z.string().min(1).optional(),
	emptyDescription: z.string().min(1).optional(),
});

function SyncedTaskQueue({
	data,
	locale,
	onAction,
}: {
	data: z.infer<typeof propsSchema>;
	locale: Locale;
	onAction: ActionHandler | undefined;
}) {
	const incomingTasks = JSON.stringify(data.tasks);
	const concurrency = data.concurrency ?? 2;
	const signature = JSON.stringify([incomingTasks, concurrency]);
	const [local, setLocal] = useState({ incomingTasks, signature, tasks: data.tasks });
	const currentTasks = local.incomingTasks === incomingTasks ? local.tasks : data.tasks;
	const current = useRef({ incomingTasks, signature, tasks: currentTasks, concurrency });
	current.current = { incomingTasks, signature, tasks: currentTasks, concurrency };
	if (local.signature !== signature) setLocal({ incomingTasks, signature, tasks: currentTasks });
	return createElement(TaskQueue, {
		...data,
		tasks: currentTasks,
		locale,
		onTasksChange: (tasks, action, id) => {
			const destination =
				action === "reorder"
					? tasks.filter((task) => task.state === "queued").findIndex((task) => task.id === id)
					: undefined;
			const accept = (accepted: unknown) => {
				const latest = current.current;
				if (accepted === false || latest.incomingTasks !== incomingTasks) return false;
				const next = applyTaskQueueAction(latest.tasks, action, id, latest.concurrency, destination);
				if (!next) return false;
				setLocal({ incomingTasks: latest.incomingTasks, signature: latest.signature, tasks: next });
				return true;
			};
			const result = onAction?.({
				type: "TaskQueueChange",
				params: { action, id, count: tasks.length, order: tasks.map((task) => task.id), tasks },
				humanFriendlyMessage: `${action} ${id}`,
				formName: "TaskQueue",
				formState: {},
			});
			return result instanceof Promise ? result.then(accept) : accept(result);
		},
	});
}

export const TaskQueueOpenUI = defineComponent({
	name: "TaskQueue",
	description:
		"A squadmate task queue split into running tasks with progress and pause or cancel controls, a reorderable queue, and finished tasks where failed or canceled work can retry.",
	props: propsSchema,
	component: function OpenUITaskQueue({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		return createElement(SyncedTaskQueue, { data: parsed.data, locale, onAction });
	},
});

registerComponent(TaskQueueOpenUI);
