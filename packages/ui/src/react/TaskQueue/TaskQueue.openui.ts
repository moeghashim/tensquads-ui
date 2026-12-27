"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import type { z } from "zod/v4";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import type { Locale } from "../../schemas/index.js";
import { TaskQueue } from "./TaskQueue.js";
import { propsSchema, TaskQueueOpenUISpec } from "./TaskQueue.openui.schema.js";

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
	...TaskQueueOpenUISpec,
	component: function OpenUITaskQueue({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		const unsent = useUnsent(parsed.success && parsed.data.tasks.some((task) => task.state !== "done"));
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		// While the tasks arrive, an empty queue would say something false.
		if (streaming && !parsed.data.tasks.length) return null;
		return createElement(
			"div",
			// The title comes after the tasks. Until then the default title is not shown.
			{ "data-title-pending": streaming && parsed.data.title === undefined ? "" : undefined },
			createElement(SyncedTaskQueue, { data: parsed.data, locale, onAction, disabled: streaming || unsent }),
		);
	},
});

registerComponent(TaskQueueOpenUI);
