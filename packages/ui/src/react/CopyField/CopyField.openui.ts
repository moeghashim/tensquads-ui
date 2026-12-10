"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CopyField } from "./CopyField.js";
import { CopyFieldOpenUISpec } from "./CopyField.openui.schema.js";

export const CopyFieldOpenUI: OpenUIComponentDefinition = defineComponent({
	...CopyFieldOpenUISpec,
	component: function OpenUICopyField({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const { copyLabel, copiedLabel, ...rest } = props;
		return createElement(CopyField, {
			...rest,
			locale,
			labels: copyLabel || copiedLabel ? { copy: copyLabel, copied: copiedLabel } : undefined,
		});
	},
});

registerComponent(CopyFieldOpenUI);
