import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { CopyField } from "./CopyField.js";

const propsSchema = z.object({
	label: z.string().min(1).describe("Field label describing the value"),
	value: z.string().min(1).describe("Read-only text value to copy (such as a URL or key)"),
	description: z.string().min(1).optional().describe("Optional helper text below the field"),
	copyLabel: z.string().min(1).optional().describe("Label for the copy button"),
	copiedLabel: z.string().min(1).optional().describe("Label shown after copying"),
});

export const CopyFieldOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "CopyField",
	description: "A labeled read-only monospace field with an integrated CopyButton for endpoints, secrets, and IDs.",
	props: propsSchema,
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
