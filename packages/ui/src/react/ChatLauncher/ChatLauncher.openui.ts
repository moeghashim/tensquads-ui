"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ChatLauncher } from "./ChatLauncher.js";
import { ChatLauncherOpenUISpec } from "./ChatLauncher.openui.schema.js";

export const ChatLauncherOpenUI: OpenUIComponentDefinition = defineComponent({
	...ChatLauncherOpenUISpec,
	component: function OpenUIChatLauncher({ props }) {
		return createElement(ChatLauncher, props);
	},
});

registerComponent(ChatLauncherOpenUI);
