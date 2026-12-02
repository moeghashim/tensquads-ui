import { useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Suggestions } from "./Suggestions.js";

const itemSchema = z.object({
	id: z.string().min(1).optional(),
	label: z.string().min(1).describe("Visible pill label"),
	prompt: z.string().min(1).optional().describe("Prompt sent as the next user turn when selected"),
});

const propsSchema = z.object({
	items: z.array(itemSchema).min(1).describe("Follow-up suggestion pills"),
	label: z.string().min(1).optional().describe("Accessible name for the suggestion group"),
});

export const SuggestionsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Suggestions",
	description: "A row of follow-up prompt pills that send the chosen prompt as a chat action turn.",
	props: propsSchema,
	component: function OpenUISuggestions({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const isStreaming = useIsStreaming();
		const triggerAction = useTriggerAction();
		return createElement(Suggestions, {
			items: props.items,
			label: props.label,
			locale,
			disabled: isStreaming,
			onSelect: (prompt, item) =>
				triggerAction(prompt, "Suggestions", {
					type: "suggestion",
					params: { label: item.label, prompt },
				}),
		});
	},
});

registerComponent(SuggestionsOpenUI);
