"use client";

import { createElement, type ReactNode, useContext, useId } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { FormNameContext, useRenderNode, useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { renderKeyed } from "../../openui/render-keyed.js";
import { UNSENT_LINES, useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { Button } from "../Button/Button.js";
import { Form } from "./Form.js";
import { FormOpenUISpec } from "./Form.openui.schema.js";

export const FormOpenUI: OpenUIComponentDefinition = defineComponent({
	...FormOpenUISpec,
	component: function OpenUIForm({ props }) {
		const renderNode = useRenderNode();
		const triggerAction = useTriggerAction();
		const controlsDisabled = useControlsDisabled();
		const unsent = useUnsent("local");
		const locale = useContext(OpenUILocaleContext);
		const noteId = useId();
		const disabled = props.disabled || controlsDisabled;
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
