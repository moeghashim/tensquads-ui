import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { AgentRun } from "./AgentRun.js";

const stepSchema = z.object({
	id: z.string().min(1).optional(),
	label: z.string().min(1),
	status: z.enum(["done", "active", "paused", "failed", "pending"]),
});

const actionSchema = z.object({
	label: z.string().min(1),
	name: z.string().min(1).optional(),
	icon: z.enum(["pause", "play", "ship", "retry", "none"]).optional(),
});

const agentRunPropsSchema = z.object({
	agent: AgentSlugSchema.describe("Squadmate slug running the task"),
	title: z.string().min(1).describe("Short run title"),
	state: z.enum(["working", "paused", "done", "failed"]).describe("Current run state"),
	steps: z.array(stepSchema).min(1).describe("Ordered run steps with status"),
	elapsed: z.string().nullable().optional().describe("Formatted elapsed duration such as 00:18"),
	action: actionSchema.nullable().optional().describe("Primary run action button"),
	secondaryAction: actionSchema.nullable().optional().describe("Optional secondary action button"),
	note: z.string().nullable().optional().describe("Reason shown when a run is paused"),
	error: z.string().nullable().optional().describe("Error detail shown when a run fails"),
	progress: z.number().min(0).max(100).nullable().optional().describe("Optional explicit progress percentage"),
	progressLabel: z.string().nullable().optional().describe("Optional progress summary text"),
	statusLabel: z.string().nullable().optional().describe("Optional custom state badge label"),
	compact: z.boolean().nullable().optional().describe("Compact layout for narrow containers"),
});

function AgentRunOpenUIView({ props }: { props: z.infer<typeof agentRunPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const onAction = useContext(ActionHandlerContext);
	const streaming = useIsStreaming();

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
		disabled: streaming,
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
	name: "AgentRun",
	description: "A live run card showing a squadmate's steps, elapsed time, state, and optional action.",
	props: agentRunPropsSchema,
	component: AgentRunOpenUIView,
});

registerComponent(AgentRunOpenUI);
