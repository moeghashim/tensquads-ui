import { z } from "zod/v4";

export const DataTableOpenUISpec = {
	name: "DataTable",
	description:
		"A selectable table of records with labelled columns. Each row has its own id, and cells are strings under the column keys.",
	props: z.object({
		caption: z.string(),
		columns: z.array(
			z.object({
				key: z.string(),
				label: z.string(),
				align: z.enum(["start", "end"]).optional(),
				width: z.string().optional(),
				mono: z.boolean().optional(),
			}),
		),
		rows: z.array(z.object({ id: z.string(), cells: z.record(z.string(), z.string()) })),
	}),
};
