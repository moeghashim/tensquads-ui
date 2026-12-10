"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CodeBlock } from "./CodeBlock.js";
import { CodeBlockOpenUISpec } from "./CodeBlock.openui.schema.js";

export const CodeBlockOpenUI: OpenUIComponentDefinition = defineComponent({
	...CodeBlockOpenUISpec,
	component: function OpenUICodeBlock({ props }) {
		const locale = useContext(OpenUILocaleContext);
		return createElement(CodeBlock, { ...props, locale });
	},
});

registerComponent(CodeBlockOpenUI);
