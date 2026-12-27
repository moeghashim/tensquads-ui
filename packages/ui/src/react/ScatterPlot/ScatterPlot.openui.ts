"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ScatterPlot } from "./ScatterPlot.js";
import { ScatterPlotOpenUISpec, scatterPlotPropsSchema } from "./ScatterPlot.openui.schema.js";

function ScatterPlotOpenUIView({ props }: { props: z.infer<typeof scatterPlotPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const parsed = scatterPlotPropsSchema.safeParse(props);
	if (!parsed.success) {
		if (streaming) return null;
		throw parsed.error;
	}
	const data = parsed.data;
	return createElement(ScatterPlot, {
		key: JSON.stringify(data.selectedId),
		points: data.points,
		xLabel: data.xLabel,
		yLabel: data.yLabel,
		xDomain: data.xDomain ?? undefined,
		yDomain: data.yDomain ?? undefined,
		highlight: data.highlight ?? undefined,
		defaultSelectedId: data.selectedId,
		label: data.label ?? undefined,
		locale,
	});
}

export const ScatterPlotOpenUI: OpenUIComponentDefinition = defineComponent({
	...ScatterPlotOpenUISpec,
	component: ScatterPlotOpenUIView,
});

registerComponent(ScatterPlotOpenUI);
