"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming, useRenderNode } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { BuildStatus } from "./BuildStatus.js";
import { BuildStatusOpenUISpec, buildStatusPropsSchema } from "./BuildStatus.openui.schema.js";

function BuildStatusOpenUIView({ props }: { props: z.infer<typeof buildStatusPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const renderNode = useRenderNode();
	const parsed = buildStatusPropsSchema.safeParse(props);
	if (!parsed.success) {
		if (streaming) return null;
		throw parsed.error;
	}
	const { heading, stages, title, status, progress, children } = parsed.data;
	const scene = children && children.length > 0 ? renderNode(children) : undefined;
	return createElement(BuildStatus, { heading, stages, title, status, progress, locale }, scene);
}

export const BuildStatusOpenUI: OpenUIComponentDefinition = defineComponent({
	...BuildStatusOpenUISpec,
	component: BuildStatusOpenUIView,
});

registerComponent(BuildStatusOpenUI);
