import { useFormName, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { SplitButton } from "./SplitButton.js";

const itemSchema = z.object({
	label: z.string().min(1).describe("Menu option label"),
	value: z.string().min(1).describe("Option value emitted on selection"),
	destructive: z.boolean().default(false).describe("Marks a destructive option"),
	disabled: z.boolean().default(false).describe("Disables this option"),
	separatorBefore: z.boolean().default(false).describe("Draws a separator before this option"),
	confirm: z
		.string()
		.min(1)
		.optional()
		.describe("Sentence naming the effect; requires a person's confirmation before an agent runs this option"),
});

const propsSchema = z.object({
	label: z.string().min(1).describe("Primary button label"),
	items: z.array(itemSchema).min(1).max(6).describe("Secondary menu options"),
	variant: z.enum(["solid", "soft"]).default("solid"),
	menuLabel: z.string().min(1).optional().describe("Accessible label for the dropdown trigger"),
	disabled: z.boolean().default(false),
});

function OpenUISplitButton({ props }: { props: z.infer<typeof propsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const { label, items, variant, menuLabel, disabled } = propsSchema.parse(props);

	return createElement(SplitButton, {
		label,
		items,
		variant,
		menuLabel,
		locale,
		disabled: disabled || isStreaming,
		onPrimaryClick: () => {
			triggerAction(label, formName ?? "SplitButton", { type: "SplitButtonPrimary", params: { label } });
		},
		onAction: (value) => {
			const item = items.find((entry) => entry.value === value);
			triggerAction(item?.label ?? value, formName ?? "SplitButton", {
				type: "SplitButtonOption",
				params: { value },
			});
		},
	});
}

export const SplitButtonOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "SplitButton",
	description: "A primary action button paired with an attached dropdown menu of up to six secondary options.",
	props: propsSchema,
	component: OpenUISplitButton,
});

registerComponent(SplitButtonOpenUI);
