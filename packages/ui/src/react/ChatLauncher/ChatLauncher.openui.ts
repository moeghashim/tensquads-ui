"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ChatLauncher } from "./ChatLauncher.js";
import { ChatLauncherOpenUISpec } from "./ChatLauncher.openui.schema.js";

export const ChatLauncherOpenUI: OpenUIComponentDefinition = defineComponent({
	...ChatLauncherOpenUISpec,
	component: function OpenUIChatLauncher({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		return createElement(ChatLauncher, {
			...props,
			locale: props.locale ?? contextLocale ?? "en",
		});
	},
});

registerComponent(ChatLauncherOpenUI);
