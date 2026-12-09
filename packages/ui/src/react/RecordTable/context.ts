"use client";

import { createContext, useContext } from "react";
import type { Locale } from "../../schemas/index.js";
import type { ColumnFilter, RecordColumn, RecordTableDensity } from "./types.js";

export type RecordTableContextValue<T = unknown> = {
	columns: RecordColumn<T>[];
	locale: Locale;
	density: RecordTableDensity;
	setDensity: (next: RecordTableDensity | ((prev: RecordTableDensity) => RecordTableDensity)) => void;
	filters: ColumnFilter[];
	setFilters: (next: ColumnFilter[] | ((prev: ColumnFilter[]) => ColumnFilter[])) => void;
	columnOrder: string[];
	setColumnOrder: (next: string[] | ((prev: string[]) => string[])) => void;
	hiddenColumns: string[];
	setHiddenColumns: (next: string[] | ((prev: string[]) => string[])) => void;
};

export const RecordTableContext = createContext<RecordTableContextValue<unknown> | null>(null);

export function useRecordTableContext<T = unknown>(): RecordTableContextValue<T> | null {
	return useContext(RecordTableContext) as RecordTableContextValue<T> | null;
}
