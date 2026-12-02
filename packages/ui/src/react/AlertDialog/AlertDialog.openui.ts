import { createElement, useEffect, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";

const alertDialogPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the alert dialog"),
	title: z.string().min(1).describe("Alert dialog question"),
	description: z.string().min(1).describe("Explanation of what confirming will do"),
	cancelLabel: z.string().min(1).describe("Label for the safe cancel action"),
	confirmLabel: z.string().min(1).describe("Label for the confirm action"),
	destructive: z.boolean().default(true).describe("Use a destructive style and require person confirmation"),
	agentConfirm: z.string().optional().describe("Sentence naming the effect for person confirmation"),
});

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
	name: "AlertDialog",
	description: "A modal confirmation dialog that waits for an explicit answer before continuing.",
	props: alertDialogPropsSchema,
	component: AlertDialogOpenUIView,
});

registerComponent(AlertDialogOpenUI);
