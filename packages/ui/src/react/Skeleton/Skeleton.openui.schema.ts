import { z } from "zod/v4";

export const skeletonPropsSchema = z.object({
	variant: z.enum(["text", "title", "circle", "rect"]).default("text").describe("Placeholder shape"),
	lines: z.number().int().min(1).max(6).optional().describe("Number of text lines when variant is text"),
	width: z.string().min(1).nullable().optional().describe("Optional CSS inline-size, such as 80% or 12rem"),
	height: z.string().min(1).nullable().optional().describe("Optional CSS block-size, such as 4rem"),
	label: z.string().min(1).nullable().optional().describe("Optional accessible loading label"),
});

export const SkeletonOpenUISpec = {
	name: "Skeleton",
	description: "A loading placeholder bar, circle, or block with reduced-motion support.",
	props: skeletonPropsSchema,
};
