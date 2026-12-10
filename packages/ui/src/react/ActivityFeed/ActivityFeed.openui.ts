"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { ActivityFeed } from "./ActivityFeed.js";

const activityFeedStepSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the step"),
	label: z.string().min(1).describe("Short description of the step"),
	state: z.enum(["queued", "running", "done"]).describe("Current state of the step"),
	count: z.number().finite().nullable().optional().describe("Optional live count for the step"),
	countLabel: z.string().nullable().optional().describe("Optional unit or label shown beside the count"),
	detail: z.string().nullable().optional().describe("Optional secondary detail line such as a source"),
});

const activityFeedPropsSchema = z.object({
	heading: z.string().min(1).describe("Heading for the activity feed"),
	steps: z
		.array(activityFeedStepSchema)
		.min(1)
		.describe("Ordered activity steps whose states and counts update as work progresses"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Optional squadmate slug shown in the matching state"),
	subtitle: z.string().nullable().optional().describe("Optional subtitle shown under the heading"),
});

function ActivityFeedOpenUIView({ props }: { props: z.infer<typeof activityFeedPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof activityFeedPropsSchema> | null>(null);
	const parsed = activityFeedPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(ActivityFeed, {
		heading: data.heading,
		steps: data.steps.map((step) => ({
			id: step.id,
			label: step.label,
			state: step.state,
			count: step.count ?? undefined,
			countLabel: step.countLabel ?? undefined,
			detail: step.detail ?? undefined,
		})),
		squadmate: data.squadmate ?? undefined,
		subtitle: data.subtitle ?? undefined,
		locale,
	});
}

export const ActivityFeedOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "ActivityFeed",
	description:
		"A host-driven live activity feed of queued, running, and done steps with rolling counts, state labels, and an optional squadmate.",
	props: activityFeedPropsSchema,
	component: ActivityFeedOpenUIView,
});

registerComponent(ActivityFeedOpenUI);
