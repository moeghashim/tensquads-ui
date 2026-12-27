"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { WorkflowCard } from "./WorkflowCard.js";
import { propsSchema, WorkflowCardOpenUISpec } from "./WorkflowCard.openui.schema.js";

export const WorkflowCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...WorkflowCardOpenUISpec,
	component: function OpenUIWorkflowCard({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		return createElement(WorkflowCard, { ...parsed.data, locale });
	},
});

registerComponent(WorkflowCardOpenUI);
