import { createElement, useEffect, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";

const drawerPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the drawer"),
	title: z.string().min(1).describe("Drawer title"),
	description: z.string().min(1).describe("Short explanation shown under the title"),
	body: z.string().min(1).describe("Drawer body text"),
	closeLabel: z.string().min(1).describe("Label for the close button"),
	side: z.enum(["inline-end", "inline-start", "bottom"]).default("inline-end").describe("Edge the drawer opens from"),
});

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
	name: "Drawer",
	description: "A sliding side panel on desktop that becomes a bottom sheet on phones.",
	props: drawerPropsSchema,
	component: DrawerOpenUIView,
});

registerComponent(DrawerOpenUI);
