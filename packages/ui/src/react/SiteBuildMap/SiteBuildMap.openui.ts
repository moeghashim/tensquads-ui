"use client";

import { createElement, useContext, useRef } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { SiteBuildMap } from "./SiteBuildMap.js";
import { SiteBuildMapOpenUISpec, siteBuildMapPropsSchema } from "./SiteBuildMap.openui.schema.js";

function SiteBuildMapOpenUIView({ props }: { props: z.infer<typeof siteBuildMapPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof siteBuildMapPropsSchema> | null>(null);
	const parsed = siteBuildMapPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(SiteBuildMap, {
		sections: data.sections.map((section) => ({
			id: section.id,
			label: section.label,
			shortLabel: section.shortLabel ?? undefined,
			state: section.state,
			kind: section.kind ?? undefined,
		})),
		address: data.address ?? undefined,
		status: data.status ?? undefined,
		locale,
	});
}

export const SiteBuildMapOpenUI: OpenUIComponentDefinition = defineComponent({
	...SiteBuildMapOpenUISpec,
	component: SiteBuildMapOpenUIView,
});

registerComponent(SiteBuildMapOpenUI);
