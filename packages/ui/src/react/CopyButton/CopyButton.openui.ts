"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CopyButton } from "./CopyButton.js";
import { CopyButtonOpenUISpec } from "./CopyButton.openui.schema.js";

export const CopyButtonOpenUI: OpenUIComponentDefinition = defineComponent({
	...CopyButtonOpenUISpec,
	component: function OpenUICopyButton({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const { label, copiedLabel, ...rest } = props;
		return createElement(CopyButton, {
			...rest,
			locale,
			labels: label || copiedLabel ? { copy: label, copied: copiedLabel } : undefined,
		});
	},
});

registerComponent(CopyButtonOpenUI);
