"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { LiveRuns } from "./LiveRuns.js";
import { LiveRunsOpenUISpec, propsSchema } from "./LiveRuns.openui.schema.js";

export const LiveRunsOpenUI: OpenUIComponentDefinition = defineComponent({
	...LiveRunsOpenUISpec,
	component: function OpenUILiveRuns({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		const unsent = useUnsent(parsed.success && parsed.data.runs.some((run) => run.state === "needs"));
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		// While the runs arrive, an empty list would say something false.
		if (streaming && !parsed.data.runs.length) return null;
		return createElement(LiveRuns, {
			...parsed.data,
			locale,
			disabled: streaming || unsent,
			onOpen: async (run) => {
				if (streaming) return;
				try {
					await onAction?.({
						type: "OpenRun",
						params: { runId: run.id, title: run.title },
						humanFriendlyMessage: locale === "ar" ? `فتح ${run.title}` : `Open ${run.title}`,
						formName: "LiveRuns",
						formState: {},
					});
				} catch {}
			},
		});
	},
});

registerComponent(LiveRunsOpenUI);
