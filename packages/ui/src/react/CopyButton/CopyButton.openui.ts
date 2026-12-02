import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CopyButton } from "./CopyButton.js";

const propsSchema = z.object({
	value: z.string().min(1).describe("Text copied to the clipboard"),
	label: z.string().min(1).optional().describe("Button label before copying"),
	copiedLabel: z.string().min(1).optional().describe("Button label after copying"),
	iconOnly: z.boolean().default(false).describe("Render only the copy icon"),
	variant: z.enum(["solid", "soft", "outline", "ghost", "danger"]).default("ghost"),
	size: z.enum(["sm", "md", "lg"]).default("sm"),
});

export const CopyButtonOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "CopyButton",
	description:
		"A button that copies a string to the clipboard with a fixed-width icon swap and polite status announcement.",
	props: propsSchema,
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
