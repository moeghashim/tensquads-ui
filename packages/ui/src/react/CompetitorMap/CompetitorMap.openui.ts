"use client";

import { createElement, useContext, useRef } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CompetitorMap } from "./CompetitorMap.js";
import { CompetitorMapOpenUISpec, competitorMapPropsSchema } from "./CompetitorMap.openui.schema.js";

function CompetitorMapOpenUIView({ props }: { props: z.infer<typeof competitorMapPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof competitorMapPropsSchema> | null>(null);
	const parsed = competitorMapPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(CompetitorMap, {
		key: JSON.stringify(data.selectedId),
		places: data.places,
		spot: data.spot,
		radius: data.radius,
		defaultSelectedId: data.selectedId,
		areaLabel: data.areaLabel ?? undefined,
		label: data.label ?? undefined,
		locale,
	});
}

export const CompetitorMapOpenUI: OpenUIComponentDefinition = defineComponent({
	...CompetitorMapOpenUISpec,
	component: CompetitorMapOpenUIView,
});

registerComponent(CompetitorMapOpenUI);
