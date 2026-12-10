"use client";

import { createElement, useContext, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import type { Locale } from "../../schemas/index.js";
import { RecordTable } from "./RecordTable.js";
import { RecordTableOpenUISpec, type RowSchema } from "./RecordTable.openui.schema.js";
import type { RecordColumn, SortState } from "./types.js";

type StreamRow = z.infer<typeof RowSchema>;

export const RecordTableOpenUI: OpenUIComponentDefinition = defineComponent({
	...RecordTableOpenUISpec,
	component: function OpenUIRecordTable({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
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
		const locale: Locale = props.locale ?? contextLocale ?? "en";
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
