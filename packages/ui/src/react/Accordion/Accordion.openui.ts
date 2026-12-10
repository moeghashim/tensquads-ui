"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "./Accordion.js";
import { AccordionOpenUISpec, accordionPropsSchema } from "./Accordion.openui.schema.js";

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
	...AccordionOpenUISpec,
	component: ({ props }) => {
		const parsed = accordionPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedAccordion, { props: parsed.data }) : null;
	},
});

registerComponent(AccordionOpenUI);
