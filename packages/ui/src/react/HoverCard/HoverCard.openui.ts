"use client";

import { createElement, useEffect, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { HoverCardOpenUISpec, type hoverCardPropsSchema } from "./HoverCard.openui.schema.js";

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
	...HoverCardOpenUISpec,
	component: HoverCardOpenUIView,
});

registerComponent(HoverCardOpenUI);
