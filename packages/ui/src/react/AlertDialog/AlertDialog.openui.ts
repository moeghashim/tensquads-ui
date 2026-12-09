"use client";

import { createElement, useEffect, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";
import { AlertDialogOpenUISpec, type alertDialogPropsSchema } from "./AlertDialog.openui.schema.js";

type AlertDialogParts = typeof import("./AlertDialog.js");
const loadAlertDialogParts = (import.meta as ImportMeta & { env?: { SSR?: boolean } }).env?.SSR
	? undefined
	: () => import("./AlertDialog.js");

function AlertDialogOpenUIView({ props }: { props: z.infer<typeof alertDialogPropsSchema> }) {
	const [parts, setParts] = useState<AlertDialogParts>();
	const [loadError, setLoadError] = useState("");
	useEffect(() => {
		let active = true;
		void loadAlertDialogParts?.()
			.then((module) => {
				if (active) setParts(module as AlertDialogParts);
			})
			.catch(() => {
				if (active) setLoadError("AlertDialog could not be loaded.");
			});
		return () => {
			active = false;
		};
	}, []);
	if (!parts) return loadError ? createElement("p", { role: "status" }, loadError) : null;
	const {
		AlertDialog,
		AlertDialogBackdrop,
		AlertDialogClose,
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogTitle,
		AlertDialogTrigger,
	} = parts;
	return createElement(
		AlertDialog,
		null,
		createElement(
			AlertDialogTrigger,
			{ render: createElement(Button, { variant: props.destructive ? "danger" : "outline" }) },
			props.triggerLabel,
		),
		createElement(AlertDialogBackdrop, null),
		createElement(
			AlertDialogContent,
			null,
			createElement(AlertDialogTitle, null, props.title),
			createElement(AlertDialogDescription, null, props.description),
			createElement(
				"div",
				{ "data-slot": "alert-dialog-actions" },
				createElement(AlertDialogClose, { render: createElement(Button, { variant: "soft" }) }, props.cancelLabel),
				createElement(
					AlertDialogClose,
					{
						value: "confirm",
						"data-agent-confirm": props.destructive ? (props.agentConfirm ?? props.title) : props.agentConfirm,
						render: createElement(Button, { variant: props.destructive ? "danger" : "solid" }),
					},
					props.confirmLabel,
				),
			),
		),
	);
}

export const AlertDialogOpenUI: OpenUIComponentDefinition = defineComponent({
	...AlertDialogOpenUISpec,
	component: AlertDialogOpenUIView,
});

registerComponent(AlertDialogOpenUI);
