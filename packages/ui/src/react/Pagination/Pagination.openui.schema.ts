import { z } from "zod/v4";

export const paginationPropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the pagination landmark"),
	pageCount: z.number().int().min(1).describe("Total number of pages"),
	defaultPage: z.number().int().min(1).optional().describe("Initial active page"),
	previousLabel: z.string().min(1).default("Previous page").describe("Accessible label for previous button"),
	nextLabel: z.string().min(1).default("Next page").describe("Accessible label for next button"),
});

export const PaginationOpenUISpec = {
	name: "Pagination",
	description: "Page navigation with a sliding active pill and RTL-mirrored step controls.",
	props: paginationPropsSchema,
};
