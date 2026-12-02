"use client";

import { createElement, Fragment } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import {
	Breadcrumbs,
	BreadcrumbsEllipsis,
	BreadcrumbsItem,
	BreadcrumbsLink,
	BreadcrumbsList,
	BreadcrumbsPage,
	BreadcrumbsSeparator,
} from "./Breadcrumbs.js";

const breadcrumbItemSchema = z.object({
	label: z.string().min(1),
	href: z.string().min(1).optional(),
	current: z.boolean().optional(),
});

const breadcrumbsPropsSchema = z.object({
	label: z.string().min(1).default("Breadcrumb").describe("Accessible name for the breadcrumb navigation"),
	items: z.array(breadcrumbItemSchema).min(1).describe("Ordered trail items from root to current page"),
});

function StreamedBreadcrumbs({ props }: { props: z.infer<typeof breadcrumbsPropsSchema> }) {
	return createElement(
		Breadcrumbs,
		{ "aria-label": props.label },
		createElement(
			BreadcrumbsList,
			null,
			...props.items.map((item, index) => {
				const isLast = index === props.items.length - 1;
				const isCurrent = item.current ?? isLast;
				const content = isCurrent
					? createElement(BreadcrumbsPage, null, item.label)
					: item.href
						? createElement(BreadcrumbsLink, { href: item.href }, item.label)
						: createElement(BreadcrumbsEllipsis, null, item.label);
				return createElement(
					Fragment,
					{ key: `${item.label}-${item.href ?? (isCurrent ? "current" : "item")}` },
					index > 0 ? createElement(BreadcrumbsSeparator) : null,
					createElement(BreadcrumbsItem, null, content),
				);
			}),
		),
	);
}

export const BreadcrumbsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Breadcrumbs",
	description: "Hierarchical page trail with aria-current on the active page and RTL-mirrored separators.",
	props: breadcrumbsPropsSchema,
	component: ({ props }) => {
		const parsed = breadcrumbsPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedBreadcrumbs, { props: parsed.data }) : null;
	},
});

registerComponent(BreadcrumbsOpenUI);
