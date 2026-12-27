"use client";

import { FormNameContext, useIsStreaming, useRenderNode, useTriggerAction } from "@openuidev/react-lang";
import { createElement, type ReactNode, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { renderKeyed } from "../../openui/render-keyed.js";
import { UnfinishedContext } from "../../openui/unfinished.js";
import { Button } from "../Button/Button.js";
import { Form } from "./Form.js";
import { FormOpenUISpec } from "./Form.openui.schema.js";

export const FormOpenUI: OpenUIComponentDefinition = defineComponent({
	...FormOpenUISpec,
	component: function OpenUIForm({ props }) {
		const renderNode = useRenderNode();
		const triggerAction = useTriggerAction();
		const isStreaming = useIsStreaming();
		const unfinished = useContext(UnfinishedContext);
		const disabled = props.disabled || isStreaming;
		return createElement(
			FormNameContext.Provider,
			{ value: props.name },
			createElement(
				Form,
				{
					name: props.name,
					"aria-label": props.name,
					className: "ts-form--openui",
					disabled,
					onSubmit: () => triggerAction(props.submitLabel, props.name, props.action),
				},
				renderKeyed(props.children, renderNode as (child: unknown) => ReactNode),
				createElement(Button, { type: "submit", disabled: disabled || unfinished }, props.submitLabel),
			),
		);
	},
});

registerComponent(FormOpenUI);
