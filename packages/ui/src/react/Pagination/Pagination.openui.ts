"use client";

import { createElement, Fragment } from "react";
import { z } from "zod/v4";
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

const paginationPropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the pagination landmark"),
	pageCount: z.number().int().min(1).describe("Total number of pages"),
	defaultPage: z.number().int().min(1).optional().describe("Initial active page"),
	previousLabel: z.string().min(1).default("Previous page").describe("Accessible label for previous button"),
	nextLabel: z.string().min(1).default("Next page").describe("Accessible label for next button"),
});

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
	name: "Pagination",
	description: "Page navigation with a sliding active pill and RTL-mirrored step controls.",
	props: paginationPropsSchema,
	component: ({ props }) => {
		const parsed = paginationPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedPagination, { props: parsed.data }) : null;
	},
});

registerComponent(PaginationOpenUI);
