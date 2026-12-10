import { z } from "zod/v4";

const ColumnSchema = z.object({
	id: z.string(),
	header: z.string(),
	type: z.enum(["text", "number", "currency", "url", "person", "tag", "date", "boolean"]),
	aggregate: z.enum(["none", "count", "empty", "filled", "percentFilled", "sum", "avg", "min", "max"]).optional(),
	currency: z.string().optional(),
	currencyInHeader: z.boolean().optional(),
	status: z.boolean().optional(),
	align: z.enum(["start", "end", "center"]).optional(),
	options: z
		.array(
			z.object({
				value: z.string(),
				label: z.string().optional(),
				tone: z.enum(["default", "success", "warning", "danger", "info"]).optional(),
			}),
		)
		.optional(),
});
export const RowSchema = z.object({
	id: z.string(),
	cells: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
});
const SortSchema = z
	.object({
		columnId: z.string(),
		direction: z.enum(["asc", "desc"]),
	})
	.nullable()
	.optional();

export const RecordTableOpenUISpec = {
	name: "RecordTable",
	description:
		"A Calm-styled read-only record grid with comfortable or compact density, typed columns, status badges, currency headers, sorting, and optional totals.",
	props: z.object({
		label: z.string(),
		columns: z.array(ColumnSchema),
		rows: z.array(RowSchema),
		sort: SortSchema,
		locale: z.enum(["en", "ar"]).optional(),
		density: z.enum(["comfortable", "compact"]).optional(),
	}),
};
