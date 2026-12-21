"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { WebsiteBuildFrame } from "./WebsiteBuildFrame.js";
import { WebsiteBuildFrameOpenUISpec, websiteBuildFramePropsSchema } from "./WebsiteBuildFrame.openui.schema.js";

function WebsiteBuildFrameOpenUIView({ props }: { props: z.infer<typeof websiteBuildFramePropsSchema> }) {
	const pageLocale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof websiteBuildFramePropsSchema> | null>(null);
	const parsed = websiteBuildFramePropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(WebsiteBuildFrame, {
		key: `${data.device}:${data.locale}`,
		address: data.address,
		sections: data.sections.map((section) => ({
			id: section.id,
			tag: section.tag,
			tagTone: section.tagTone,
			title: section.title,
			stepLabel: section.stepLabel ?? undefined,
			body: section.body ?? undefined,
			why: section.why,
			state: section.state,
			variant: section.variant,
		})),
		defaultDevice: data.device,
		defaultFrameLocale: data.locale,
		locale: pageLocale,
		status: data.status,
		agent: data.agent,
		showSteps: data.showSteps,
		followBuild: data.followBuild,
	});
}

export const WebsiteBuildFrameOpenUI: OpenUIComponentDefinition = defineComponent({
	...WebsiteBuildFrameOpenUISpec,
	component: WebsiteBuildFrameOpenUIView,
});

registerComponent(WebsiteBuildFrameOpenUI);
