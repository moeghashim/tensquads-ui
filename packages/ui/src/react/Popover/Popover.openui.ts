"use client";

import { createElement, useEffect, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";
import { PopoverOpenUISpec, type popoverPropsSchema } from "./Popover.openui.schema.js";

type PopoverParts = typeof import("./Popover.js");
const loadPopoverParts = (import.meta as ImportMeta & { env?: { SSR?: boolean } }).env?.SSR
	? undefined
	: () => import("./Popover.js");

function PopoverOpenUIView({ props }: { props: z.infer<typeof popoverPropsSchema> }) {
	const [parts, setParts] = useState<PopoverParts>();
	const [loadError, setLoadError] = useState("");
	useEffect(() => {
		let active = true;
		void loadPopoverParts?.()
			.then((module) => {
				if (active) setParts(module as PopoverParts);
			})
			.catch(() => {
				if (active) setLoadError("Popover could not be loaded.");
			});
		return () => {
			active = false;
		};
	}, []);
	if (!parts) return loadError ? createElement("p", { role: "status" }, loadError) : null;
	const { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } = parts;
	return createElement(
		Popover,
		null,
		createElement(PopoverTrigger, { render: createElement(Button, { variant: "soft" }) }, props.triggerLabel),
		createElement(
			PopoverContent,
			null,
			createElement(PopoverTitle, null, props.title),
			createElement(PopoverDescription, null, props.description),
			createElement(
				"div",
				{ "data-slot": "popover-actions" },
				createElement(
					PopoverClose,
					{ render: createElement(Button, { variant: "solid", size: "sm" }) },
					props.closeLabel,
				),
			),
		),
	);
}

export const PopoverOpenUI: OpenUIComponentDefinition = defineComponent({
	...PopoverOpenUISpec,
	component: PopoverOpenUIView,
});

registerComponent(PopoverOpenUI);
