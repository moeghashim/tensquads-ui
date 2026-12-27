"use client";

import { FormNameContext, useIsStreaming, useRenderNode, useTriggerAction } from "@openuidev/react-lang";
import { createElement, type ReactNode, useContext, useId } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { renderKeyed } from "../../openui/render-keyed.js";
import { isUnsent, UNSENT_LINES, UnsentContext } from "../../openui/unfinished.js";
import { Button } from "../Button/Button.js";
import { Form } from "./Form.js";
import { FormOpenUISpec } from "./Form.openui.schema.js";

export const FormOpenUI: OpenUIComponentDefinition = defineComponent({
	...FormOpenUISpec,
	component: function OpenUIForm({ props }) {
		const renderNode = useRenderNode();
		const triggerAction = useTriggerAction();
		const isStreaming = useIsStreaming();
		const unsent = isUnsent(useContext(UnsentContext), props.name);
		const locale = useContext(OpenUILocaleContext);
		const noteId = useId();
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
				createElement(
					Button,
					{ type: "submit", disabled: disabled || unsent, "aria-describedby": unsent ? noteId : undefined },
					props.submitLabel,
				),
				unsent && createElement("p", { id: noteId, className: "ts-form__unsent" }, UNSENT_LINES.form[locale]),
			),
		);
	},
});

registerComponent(FormOpenUI);
