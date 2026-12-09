"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "./Accordion.js";

const accordionItemSchema = z.object({
	value: z.string().min(1),
	title: z.string().min(1),
	content: z.string().min(1),
	disabled: z.boolean().optional(),
});

const accordionPropsSchema = z.object({
	items: z.array(accordionItemSchema).min(1).describe("Expandable sections with titles and body text"),
	defaultValue: z.array(z.string().min(1)).optional().describe("Initially open item values"),
	multiple: z.boolean().default(false).describe("Whether more than one section can stay open"),
	label: z.string().min(1).optional().describe("Accessible name for the accordion"),
});

function StreamedAccordion({ props }: { props: z.infer<typeof accordionPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	return createElement(
		Accordion,
		{
			defaultValue: props.defaultValue,
			multiple: props.multiple,
			"aria-label": props.label ?? (locale === "ar" ? "الأقسام" : "Sections"),
		},
		...props.items.map((item) =>
			createElement(
				AccordionItem,
				{ key: item.value, value: item.value, disabled: item.disabled },
				createElement(AccordionHeader, null, createElement(AccordionTrigger, null, item.title)),
				createElement(AccordionPanel, null, item.content),
			),
		),
	);
}

export const AccordionOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Accordion",
	description: "Expandable rows with hairline borders and rotating chevrons for policies or answers.",
	props: accordionPropsSchema,
	component: ({ props }) => {
		const parsed = accordionPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedAccordion, { props: parsed.data }) : null;
	},
});

registerComponent(AccordionOpenUI);
