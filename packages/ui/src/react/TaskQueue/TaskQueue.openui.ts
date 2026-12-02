import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import { z } from "zod/v4";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema, type Locale } from "../../schemas/index.js";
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

function SyncedTaskQueue({
	data,
	locale,
	onAction,
	disabled,
}: {
	data: z.infer<typeof propsSchema>;
	locale: Locale;
	onAction: ActionHandler | undefined;
	disabled: boolean;
}) {
	const signature = JSON.stringify(data.tasks);
	const [local, setLocal] = useState({ signature, tasks: data.tasks });
	const currentSignature = useRef(signature);
	currentSignature.current = signature;
	if (local.signature !== signature) setLocal({ signature, tasks: data.tasks });
	return createElement(TaskQueue, {
		...data,
		tasks: local.signature === signature ? local.tasks : data.tasks,
		locale,
		disabled,
		onTasksChange: (tasks, action, id) => {
			if (disabled) return false;
			const accept = (accepted: unknown) => {
				if (accepted === false || currentSignature.current !== signature) return false;
				setLocal({ signature, tasks });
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

export const TaskQueueOpenUI: OpenUIComponentDefinition = defineComponent({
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
		return createElement(SyncedTaskQueue, { data: parsed.data, locale, onAction, disabled: streaming });
	},
});

registerComponent(TaskQueueOpenUI);
