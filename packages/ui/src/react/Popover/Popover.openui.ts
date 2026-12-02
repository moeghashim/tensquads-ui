import { createElement, useEffect, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";

const popoverPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the popover"),
	title: z.string().min(1).describe("Popover title"),
	description: z.string().min(1).describe("Short explanation shown in the popover"),
	closeLabel: z.string().min(1).describe("Label for the close button"),
});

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
	name: "Popover",
	description: "An anchored floating panel for inline controls and quick edits.",
	props: popoverPropsSchema,
	component: PopoverOpenUIView,
});

registerComponent(PopoverOpenUI);
