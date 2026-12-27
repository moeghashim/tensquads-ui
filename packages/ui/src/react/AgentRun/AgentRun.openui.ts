"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { AgentRun } from "./AgentRun.js";
import { AgentRunOpenUISpec, type agentRunPropsSchema } from "./AgentRun.openui.schema.js";

function AgentRunOpenUIView({ props }: { props: z.infer<typeof agentRunPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const onAction = useContext(ActionHandlerContext);
	const streaming = useIsStreaming();
	const unsent = useUnsent(Boolean(props.action || props.secondaryAction));

	return createElement(AgentRun, {
		agent: props.agent,
		title: props.title,
		state: props.state,
		steps: props.steps,
		elapsed: props.elapsed ?? undefined,
		action: props.action ?? undefined,
		secondaryAction: props.secondaryAction ?? undefined,
		note: props.note ?? undefined,
		error: props.error ?? undefined,
		progress: props.progress === undefined ? undefined : props.progress,
		progressLabel: props.progressLabel ?? undefined,
		statusLabel: props.statusLabel ?? undefined,
		compact: props.compact ?? undefined,
		disabled: streaming || unsent,
		locale,
		onAction: ({ name, label, state, title }) => {
			onAction?.({
				type: name,
				params: { agent: props.agent, title, state, action: name },
				humanFriendlyMessage: label,
				formName: "AgentRun",
				formState: {},
			});
		},
	});
}

export const AgentRunOpenUI: OpenUIComponentDefinition = defineComponent({
	...AgentRunOpenUISpec,
	component: AgentRunOpenUIView,
});

registerComponent(AgentRunOpenUI);
