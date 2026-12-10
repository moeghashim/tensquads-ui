"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { StatusIcon } from "./StatusIcon.js";
import { StatusIconOpenUISpec } from "./StatusIcon.openui.schema.js";

export const StatusIconOpenUI: OpenUIComponentDefinition = defineComponent({
	...StatusIconOpenUISpec,
	component: function OpenUIStatusIcon({ props }) {
		const locale = useContext(OpenUILocaleContext);
		return createElement(StatusIcon, { ...props, locale });
	},
});

registerComponent(StatusIconOpenUI);
