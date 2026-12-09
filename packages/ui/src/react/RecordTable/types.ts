// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { ReactNode } from "react";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import type { BadgeTone } from "../Badge/Badge.js";

export type ColumnType = "text" | "number" | "currency" | "url" | "person" | "tag" | "date" | "boolean" | "agent";

export type AgentCellState = "queued" | "running" | "done" | "failed";

export type InputKind = "text" | "email" | "tel" | "url" | "numeric" | "decimal";

export type CellSaveStatus = "saving" | "saved";

export type Aggregate = "none" | "count" | "empty" | "filled" | "percentFilled" | "sum" | "avg" | "min" | "max";

export type CellValue = string | number | boolean | null | undefined;

export type ColumnOption = {
	value: string;
	label?: string;
	tone?: BadgeTone;
};

export type ColumnAlign = "start" | "end" | "center";

export type RecordTableDensity = "comfortable" | "compact";

export type RecordColumn<T> = {
	id: string;
	header: string;
	type: ColumnType;
	accessor: (row: T) => CellValue;
	width?: number;
	editable?: boolean;
	inputType?: InputKind;
	aggregate?: Aggregate;
	currency?: string;
	currencyInHeader?: boolean;
	status?: boolean;
	thumbnail?: boolean | ((row: T) => string | null | undefined);
	options?: ColumnOption[];
	cell?: (row: T) => ReactNode;
	detail?: (row: T) => string;
	detailMono?: boolean;
	format?: (value: number) => string;
	align?: ColumnAlign;
	squadmate?: AgentSlug;
	agentState?: (row: T) => AgentCellState;
	running?: boolean;
	onRun?: () => void;
	onPause?: () => void;
	onCellRetry?: (rowId: string, columnId: string) => void;
};

export type CellRef = {
	rowId: string;
	columnId: string;
};

export type SortState = {
	columnId: string;
	direction: "asc" | "desc";
} | null;

export type FilterOperator =
	| "contains"
	| "notContains"
	| "is"
	| "isNot"
	| "eq"
	| "gt"
	| "lt"
	| "before"
	| "after"
	| "empty"
	| "notEmpty"
	| "isTrue"
	| "isFalse";

export type ColumnFilter = {
	id: string;
	columnId: string;
	operator: FilterOperator;
	value: string;
};

export type RowMenuTarget = {
	rowId: string;
	rowIds: string[];
	columnId: string | null;
};

export type SelectionBarTarget = {
	rowIds: string[];
};

export type RecordTableFilterBarProps<T = unknown> = {
	columns?: RecordColumn<T>[];
	filters?: ColumnFilter[];
	defaultFilters?: ColumnFilter[];
	onFiltersChange?: (filters: ColumnFilter[]) => void;
	locale?: Locale;
	className?: string;
};

export type RecordTableColumnsButtonProps<T = unknown> = {
	columns?: RecordColumn<T>[];
	columnOrder?: string[];
	defaultColumnOrder?: string[];
	onColumnOrderChange?: (order: string[]) => void;
	hiddenColumns?: string[];
	defaultHiddenColumns?: string[];
	onHiddenColumnsChange?: (ids: string[]) => void;
	density?: RecordTableDensity;
	defaultDensity?: RecordTableDensity;
	onDensityChange?: (density: RecordTableDensity) => void;
	locale?: Locale;
	className?: string;
};

export type RecordTableProps<T> = {
	data: T[];
	getRowId: (row: T) => string;
	columns: RecordColumn<T>[];
	"aria-label"?: string;
	locale?: Locale;
	density?: RecordTableDensity;
	defaultDensity?: RecordTableDensity;
	onDensityChange?: (density: RecordTableDensity) => void;
	className?: string;
	children?: ReactNode;
	sort?: SortState;
	defaultSort?: SortState;
	onSortChange?: (sort: SortState) => void;
	filters?: ColumnFilter[];
	defaultFilters?: ColumnFilter[];
	onFiltersChange?: (filters: ColumnFilter[]) => void;
	onColumnFilter?: (columnId: string) => boolean;
	columnOrder?: string[];
	defaultColumnOrder?: string[];
	onColumnOrderChange?: (order: string[]) => void;
	hiddenColumns?: string[];
	defaultHiddenColumns?: string[];
	onHiddenColumnsChange?: (ids: string[]) => void;
	selection?: string[];
	defaultSelection?: string[];
	onSelectionChange?: (ids: string[]) => void;
	activeCell?: CellRef | null;
	defaultActiveCell?: CellRef | null;
	onActiveCellChange?: (cell: CellRef | null) => void;
	aggregates?: Record<string, Aggregate>;
	defaultAggregates?: Record<string, Aggregate>;
	onAggregatesChange?: (aggregates: Record<string, Aggregate>) => void;
	onCellCommit?: (rowId: string, columnId: string, value: string | boolean) => void;
	onCellRetry?: (rowId: string, columnId: string) => void;
	cellStatus?: Record<string, CellSaveStatus>;
	selectionBar?: (target: SelectionBarTarget) => ReactNode;
	onRowOpen?: (rowId: string) => void;
	rowMenu?: (target: RowMenuTarget) => ReactNode;
	empty?: ReactNode;
	selectable?: boolean;
	maxHeight?: number | string;
};
