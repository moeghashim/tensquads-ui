"use client";

import { useRenderNode } from "@openuidev/react-lang";
import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Card } from "./Card.js";
import { CardOpenUISpec } from "./Card.openui.schema.js";

export const CardOpenUI: OpenUIComponentDefinition = defineComponent({
	...CardOpenUISpec,
	component: function OpenUICard({ props }) {
		const renderNode = useRenderNode();
		const { children, layout, ...cardProps } = props;
		const body = renderNode(children);
		return createElement(
			Card,
			cardProps,
			layout === "stat-grid" ? createElement("div", { className: "ts-stat-grid" }, body) : body,
		);
	},
});

registerComponent(CardOpenUI);
