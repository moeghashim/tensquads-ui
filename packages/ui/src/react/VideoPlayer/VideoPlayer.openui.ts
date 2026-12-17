"use client";
import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { VideoPlayer } from "./VideoPlayer.js";
import { propsSchema, VideoPlayerOpenUISpec } from "./VideoPlayer.openui.schema.js";
export const VideoPlayerOpenUI: OpenUIComponentDefinition = defineComponent({
	...VideoPlayerOpenUISpec,
	component: function OpenUIVideoPlayer({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const parsed = propsSchema.safeParse(props);
		return createElement(VideoPlayer, { locale, ...(parsed.success ? parsed.data : { src: "" }) });
	},
});
registerComponent(VideoPlayerOpenUI);
