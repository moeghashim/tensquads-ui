"use client";

import { createElement, Fragment } from "react";
import type { z } from "zod/v4";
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
import { BreadcrumbsOpenUISpec, breadcrumbsPropsSchema } from "./Breadcrumbs.openui.schema.js";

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
	...BreadcrumbsOpenUISpec,
	component: ({ props }) => {
		const parsed = breadcrumbsPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedBreadcrumbs, { props: parsed.data }) : null;
	},
});

registerComponent(BreadcrumbsOpenUI);
