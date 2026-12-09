import { createElement, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import type { Locale } from "../../schemas/index.js";
import { RecordTable } from "./RecordTable.js";
import type { RecordColumn, SortState } from "./types.js";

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

const RowSchema = z.object({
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

type StreamRow = z.infer<typeof RowSchema>;

export const RecordTableOpenUI: OpenUIComponentDefinition = defineComponent({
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
	component: function OpenUIRecordTable({ props }) {
		const incomingSort = props.sort ?? null;
		const [localSort, setLocalSort] = useState<{ incoming: SortState; value: SortState }>({
			incoming: incomingSort,
			value: incomingSort,
		});
		if (
			localSort.incoming?.columnId !== incomingSort?.columnId ||
			localSort.incoming?.direction !== incomingSort?.direction
		) {
			setLocalSort({ incoming: incomingSort, value: incomingSort });
		}
		const columns: RecordColumn<StreamRow>[] = props.columns.map((col) => ({
			id: col.id,
			header: col.header,
			type: col.type,
			aggregate: col.aggregate,
			currency: col.currency,
			currencyInHeader: col.currencyInHeader,
			status: col.status,
			align: col.align,
			options: col.options,
			accessor: (row) => row.cells[col.id] ?? null,
		}));
		const locale: Locale = props.locale ?? "en";
		return createElement(RecordTable<StreamRow>, {
			"aria-label": props.label,
			data: props.rows,
			getRowId: (row) => row.id,
			columns,
			sort: localSort.value,
			onSortChange: (value) => setLocalSort({ incoming: incomingSort, value }),
			locale,
			density: props.density,
			selectable: false,
			interactiveTotals: false,
		} as Parameters<typeof RecordTable<StreamRow>>[0]);
	},
});

registerComponent(RecordTableOpenUI);
