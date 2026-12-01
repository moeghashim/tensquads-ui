import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { TaskQueue } from "./TaskQueue.js";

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
		return createElement(TaskQueue, {
			defaultTasks: parsed.data.tasks,
			concurrency: parsed.data.concurrency,
			finishedLimit: parsed.data.finishedLimit,
			title: parsed.data.title,
			emptyTitle: parsed.data.emptyTitle,
			emptyDescription: parsed.data.emptyDescription,
			locale,
			onTasksChange: (nextTasks, action, id) => {
				void onAction?.({
					type: "TaskQueueChange",
					params: { action, id, count: nextTasks.length },
					humanFriendlyMessage: `${action} ${id}`,
					formName: "TaskQueue",
					formState: {},
				});
			},
		});
	},
});

registerComponent(TaskQueueOpenUI);
