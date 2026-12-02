import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CodeBlock } from "./CodeBlock.js";

const propsSchema = z.object({
	code: z.string().min(1).describe("Plain source code text"),
	language: z.string().min(1).optional().describe("Language badge shown in the header"),
	filename: z.string().min(1).optional().describe("File name shown in the header"),
	showLineNumbers: z.boolean().default(true).describe("Show line numbers beside each line"),
});

export const CodeBlockOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "CodeBlock",
	description: "A left-to-right code block with optional filename, language badge, line numbers, and a copy button.",
	props: propsSchema,
	component: function OpenUICodeBlock({ props }) {
		const locale = useContext(OpenUILocaleContext);
		return createElement(CodeBlock, { ...props, locale });
	},
});

registerComponent(CodeBlockOpenUI);
