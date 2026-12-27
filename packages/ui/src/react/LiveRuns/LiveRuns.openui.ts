"use client";

import { createElement, useContext, useState } from "react";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useHideEmpty, useUnsent } from "../../openui/unfinished.js";
import { filterRuns, LiveRuns, type LiveRunsFilter } from "./LiveRuns.js";
import { LiveRunsOpenUISpec, propsSchema } from "./LiveRuns.openui.schema.js";

export const LiveRunsOpenUI: OpenUIComponentDefinition = defineComponent({
	...LiveRunsOpenUISpec,
	component: function OpenUILiveRuns({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const controlsDisabled = useControlsDisabled();
		const parsed = propsSchema.safeParse(props);
		const [selected, onFilterChange] = useState<LiveRunsFilter>();
		const filter = selected ?? parsed.data?.defaultFilter ?? "all";
		const visible = filterRuns(parsed.data?.runs ?? [], filter);
		const hidden = useHideEmpty(selected === undefined && !visible.length);
		const unsent = useUnsent(visible.some((run) => run.state === "needs"));
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		if (hidden) return null;
		return createElement(LiveRuns, {
			...parsed.data,
			filter,
			onFilterChange,
			locale,
			disabled: controlsDisabled || unsent,
			onOpen: async (run) => {
				if (controlsDisabled) return;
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
