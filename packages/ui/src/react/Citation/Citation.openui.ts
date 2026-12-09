"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Citation } from "./Citation.js";
import { CitationOpenUISpec } from "./Citation.openui.schema.js";

export const CitationOpenUI: OpenUIComponentDefinition = defineComponent({
	...CitationOpenUISpec,
	component: function OpenUICitation({ props }) {
		const locale = useContext(OpenUILocaleContext);
		return createElement(Citation, { ...props, locale });
	},
});

registerComponent(CitationOpenUI);
