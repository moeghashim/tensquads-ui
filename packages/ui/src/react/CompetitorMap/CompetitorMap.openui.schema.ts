import { z } from "zod/v4";

const positionSchema = z.object({
	x: z.number().min(0).max(100).describe("Inline-start percentage on the stylised grid (0 to 100)"),
	y: z.number().min(0).max(100).describe("Block-start percentage on the stylised grid (0 to 100)"),
});
const factSchema = z.object({
	label: z.string().min(1),
	value: z.string().min(1),
});
const noteSchema = z.object({
	label: z.string().min(1),
	value: z.string().min(1),
	tone: z.enum(["default", "success", "danger"]).optional(),
});
const detailsSchema = z.object({
	badge: z.string().min(1).optional(),
	facts: z.array(factSchema).optional(),
	notes: z.array(noteSchema).optional(),
});
const placeSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the competitor"),
	number: z.number().int().positive().describe("Pin number shown on the map"),
	name: z.string().min(1).describe("Competitor name"),
	position: positionSchema,
	dimmed: z.boolean().optional(),
	details: detailsSchema.optional(),
});
const spotSchema = z.object({
	position: positionSchema,
	label: z.string().min(1).describe("Label for the owner's planned spot"),
});
export const competitorMapPropsSchema = z.object({
	places: z.array(placeSchema).min(1).describe("Numbered competitor pins on the stylised grid"),
	spot: spotSchema.describe("The owner's planned spot on the map"),
	radius: z
		.union([z.number(), z.string()])
		.nullable()
		.optional()
		.describe("Dashed radius as a percentage of map height (12 to 48), a label such as '2 km', or null/0 to hide"),
	selectedId: z.string().nullable().optional().describe("Initially selected place id"),
	areaLabel: z.string().nullable().optional().describe("Area caption shown on the map"),
	label: z.string().nullable().optional().describe("Accessible name for the map region"),
});

export const CompetitorMapOpenUISpec = {
	name: "CompetitorMap",
	description:
		"A stylised SVG district map with numbered competitor pins, a dashed radius, the owner's spot, and an optional selected place detail card.",
	props: competitorMapPropsSchema,
};
