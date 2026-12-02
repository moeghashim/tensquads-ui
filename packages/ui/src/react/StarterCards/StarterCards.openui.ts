import { useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { StarterCards } from "./StarterCards.js";

const starterItemSchema = z.object({
	id: z.string().min(1).optional(),
	title: z.string().min(1).describe("Short starter prompt title"),
	description: z.string().min(1).optional().describe("One-line description of the task"),
	prompt: z.string().min(1).optional().describe("Prompt sent as the next user turn when selected"),
	icon: z.enum(["bar-chart", "inbox", "shield", "file-text", "code", "clock"]).optional(),
});

const propsSchema = z.object({
	items: z.array(starterItemSchema).min(1).describe("Starter prompt cards"),
	label: z.string().min(1).optional().describe("Accessible name for the starter cards group"),
});

export const StarterCardsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "StarterCards",
	description: "A grid of starting prompt cards for an empty chat that send the chosen prompt as a chat action turn.",
	props: propsSchema,
	component: function OpenUIStarterCards({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const isStreaming = useIsStreaming();
		const triggerAction = useTriggerAction();
		return createElement(StarterCards, {
			items: props.items,
			label: props.label,
			locale,
			disabled: isStreaming,
			onSelect: (prompt, item) =>
				triggerAction(prompt, "StarterCards", {
					type: "starter",
					params: { title: item.title, prompt },
				}),
		});
	},
});

registerComponent(StarterCardsOpenUI);
