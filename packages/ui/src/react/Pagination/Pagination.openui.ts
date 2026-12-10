"use client";

import { createElement, Fragment } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from "./Pagination.js";
import { PaginationOpenUISpec, paginationPropsSchema } from "./Pagination.openui.schema.js";

function StreamedPagination({ props }: { props: z.infer<typeof paginationPropsSchema> }) {
	return createElement(
		Pagination,
		{ "aria-label": props.label, pageCount: props.pageCount, defaultPage: props.defaultPage ?? 1 },
		createElement(PaginationList, {
			children: ({ items }) =>
				createElement(
					Fragment,
					null,
					createElement(
						PaginationItem,
						null,
						createElement(PaginationPrevious, { "aria-label": props.previousLabel }),
					),
					...items.map((item) =>
						createElement(
							PaginationItem,
							{ key: item },
							typeof item === "number"
								? createElement(PaginationLink, { page: item })
								: createElement(PaginationEllipsis),
						),
					),
					createElement(PaginationItem, null, createElement(PaginationNext, { "aria-label": props.nextLabel })),
				),
		}),
	);
}

export const PaginationOpenUI: OpenUIComponentDefinition = defineComponent({
	...PaginationOpenUISpec,
	component: ({ props }) => {
		const parsed = paginationPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedPagination, { props: parsed.data }) : null;
	},
});

registerComponent(PaginationOpenUI);
