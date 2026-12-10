"use client";

import { createElement, useEffect, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";
import { DrawerOpenUISpec, type drawerPropsSchema } from "./Drawer.openui.schema.js";

type DrawerParts = typeof import("./Drawer.js");
const loadDrawerParts = (import.meta as ImportMeta & { env?: { SSR?: boolean } }).env?.SSR
	? undefined
	: () => import("./Drawer.js");

function DrawerOpenUIView({ props }: { props: z.infer<typeof drawerPropsSchema> }) {
	const [parts, setParts] = useState<DrawerParts>();
	const [loadError, setLoadError] = useState("");
	useEffect(() => {
		let active = true;
		void loadDrawerParts?.()
			.then((module) => {
				if (active) setParts(module as DrawerParts);
			})
			.catch(() => {
				if (active) setLoadError("Drawer could not be loaded.");
			});
		return () => {
			active = false;
		};
	}, []);
	if (!parts) return loadError ? createElement("p", { role: "status" }, loadError) : null;
	const { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } = parts;
	return createElement(
		Drawer,
		{ side: props.side },
		createElement(DrawerTrigger, { render: createElement(Button, { variant: "outline" }) }, props.triggerLabel),
		createElement(DrawerBackdrop, null),
		createElement(
			DrawerContent,
			null,
			createElement(DrawerTitle, null, props.title),
			createElement(DrawerDescription, null, props.description),
			createElement("div", { "data-slot": "drawer-body" }, props.body),
			createElement(
				"div",
				{ "data-slot": "drawer-actions" },
				createElement(DrawerClose, { render: createElement(Button, { variant: "solid" }) }, props.closeLabel),
			),
		),
	);
}

export const DrawerOpenUI: OpenUIComponentDefinition = defineComponent({
	...DrawerOpenUISpec,
	component: DrawerOpenUIView,
});

registerComponent(DrawerOpenUI);
