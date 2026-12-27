"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { StageTrack } from "./StageTrack.js";
import { StageTrackOpenUISpec, stageTrackPropsSchema } from "./StageTrack.openui.schema.js";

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
	...StageTrackOpenUISpec,
	component: StageTrackOpenUIView,
});

registerComponent(StageTrackOpenUI);
