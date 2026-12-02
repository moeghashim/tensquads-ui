import { createElement, useEffect, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";

const hoverCardPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible link label that opens the preview"),
	href: z.string().min(1).describe("Target URL for the link"),
	title: z.string().min(1).describe("Preview heading"),
	description: z.string().min(1).describe("Short read-only preview summary"),
});

type HoverCardParts = typeof import("./HoverCard.js");
const loadHoverCardParts = (import.meta as ImportMeta & { env?: { SSR?: boolean } }).env?.SSR
	? undefined
	: () => import("./HoverCard.js");

function HoverCardOpenUIView({ props }: { props: z.infer<typeof hoverCardPropsSchema> }) {
	const [parts, setParts] = useState<HoverCardParts>();
	const [loadError, setLoadError] = useState("");
	useEffect(() => {
		let active = true;
		void loadHoverCardParts?.()
			.then((module) => {
				if (active) setParts(module as HoverCardParts);
			})
			.catch(() => {
				if (active) setLoadError("HoverCard could not be loaded.");
			});
		return () => {
			active = false;
		};
	}, []);
	if (!parts) return loadError ? createElement("p", { role: "status" }, loadError) : null;
	const { HoverCard, HoverCardContent, HoverCardTrigger } = parts;
	return createElement(
		HoverCard,
		null,
		createElement(HoverCardTrigger, { href: props.href }, props.triggerLabel),
		createElement(
			HoverCardContent,
			null,
			createElement("strong", null, props.title),
			createElement("p", null, props.description),
		),
	);
}

export const HoverCardOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "HoverCard",
	description: "A read-only preview shown when hovering or focusing a link.",
	props: hoverCardPropsSchema,
	component: HoverCardOpenUIView,
});

registerComponent(HoverCardOpenUI);
