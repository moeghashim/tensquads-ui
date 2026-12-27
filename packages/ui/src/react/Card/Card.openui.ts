"use client";

import { createElement, type ReactNode } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { useRenderNode } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { renderKeyed } from "../../openui/render-keyed.js";
import { Card } from "./Card.js";
import { CardOpenUISpec } from "./Card.openui.schema.js";

/** Components that draw their own surface. */
const SURFACED = new Set([
	"ApprovalCard",
	"BulkGeneration",
	"Card",
	"GoalCard",
	"LiveRuns",
	"RunWaterfall",
	"StarterCards",
	"TaskQueue",
	"WorkflowCard",
]);

function typeName(child: unknown): string | undefined {
	return child && typeof child === "object" && "typeName" in child ? String(child.typeName) : undefined;
}

export const CardOpenUI: OpenUIComponentDefinition = defineComponent({
	...CardOpenUISpec,
	component: function OpenUICard({ props }) {
		const renderNode = useRenderNode() as (child: unknown) => ReactNode;
		const { children, layout, ...cardProps } = props;
		if (layout !== "stat-grid") {
			return createElement(Card, { ...cardProps, className: "ts-card--openui" }, renderKeyed(children, renderNode));
		}
		// A titled group: tiles share rows, anything else takes a full row on its own surface.
		const items = renderKeyed(children, renderNode, (node, child) => {
			const type = typeName(child);
			return type === "StatTile"
				? node
				: createElement(
						"div",
						{ className: "ts-card__row", "data-surface": SURFACED.has(type ?? "") ? undefined : "" },
						node,
					);
		});
		return createElement(
			Card,
			{ ...cardProps, className: "ts-card--openui ts-card--group" },
			createElement("div", { className: "ts-stat-grid" }, items),
		);
	},
});

registerComponent(CardOpenUI);
