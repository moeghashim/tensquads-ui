import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema, AgentStateSchema } from "../../schemas/index.js";
import { StageTrack } from "./StageTrack.js";

const stageSchema = z.object({
	id: z.string().min(1).describe("Stable stage identifier"),
	label: z.string().min(1).describe("Short stage label"),
	owner: AgentSlugSchema.optional().describe("Optional squadmate slug who owns the stage"),
});

const stageTrackPropsSchema = z.object({
	stages: z.array(stageSchema).min(1).describe("Ordered list of stages"),
	activeStageId: z.string().min(1).describe("Identifier of the current active stage"),
	title: z.string().min(1).optional().describe("Optional heading for the current stage"),
	ownerTag: z.string().min(1).optional().describe("Optional owner label shown in an info badge"),
	activeState: AgentStateSchema.optional().describe("Optional loop state for the active stage owner"),
});

function StageTrackOpenUIView({ props }: { props: z.infer<typeof stageTrackPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const parsed = stageTrackPropsSchema.safeParse(props);
	if (!parsed.success) {
		if (streaming) return null;
		throw parsed.error;
	}
	const { stages, activeStageId, title, ownerTag, activeState } = parsed.data;
	return createElement(StageTrack, {
		stages,
		activeStageId,
		title,
		ownerTag,
		activeState,
		locale,
	});
}

export const StageTrackOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "StageTrack",
	description:
		"An ordered stage progress track with squadmate owners, filled completed segments, and an active stage.",
	props: stageTrackPropsSchema,
	component: StageTrackOpenUIView,
});

registerComponent(StageTrackOpenUI);
