"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { GridCell, GridFocusReason } from "@ui-sdk/core";
import {
	Children,
	type ComponentType,
	type CSSProperties,
	isValidElement,
	type KeyboardEvent,
	type ReactElement,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import { Checkbox, CheckboxIndicator } from "../Checkbox/Checkbox.js";
import { animateLayoutChanges, measureLayout } from "../internal/motion/layout.js";
import { Menu, MenuContent, MenuContextTrigger } from "../Menu/Menu.js";
import { createPopoverController, Popover, PopoverContent } from "../Popover/Popover.js";
import { agentStateLabel, CellThumbnail, DefaultCell, formatCellText, resolveAgentState } from "./cells.js";
import { RecordTableColumnsButton } from "./columns-panel.js";
import { RecordTableContext, type RecordTableContextValue } from "./context.js";
import { useDragSelect } from "./drag-select.js";
import { CellSaveMark, type EditMove, isImeComposing, OptionPicker, TextEditor } from "./editors.js";
import { FilterChipsBar, FilterEditor, RecordTableFilterBar } from "./filters.js";
import { AggregateRow } from "./footer.js";
import { type HeaderAction, HeaderCell } from "./header.js";
import { useControllableState } from "./hooks.js";
import {
	columnAlign,
	firstLetterFor,
	isEmpty,
	kindOf,
	matchesFilter,
	nextSortState,
	rawEditorValue,
	resolveMovableOrder,
	sortRows,
	textEditable,
	valuelessOperators,
} from "./logic.js";
import { GridCellPart, GridRoot } from "./parts.js";
import { useColumnReorder } from "./reorder.js";
import { SelectionBar } from "./selection-bar.js";
import type {
	AgentCellState,
	Aggregate,
	CellRef,
	ColumnFilter,
	FilterOperator,
	RecordColumn,
	RecordTableColumnsButtonProps,
	RecordTableDensity,
	RecordTableFilterBarProps,
	RecordTableProps,
	RowMenuTarget,
	SortState,
} from "./types.js";
import { ROW_HEIGHT_COMFORTABLE, ROW_HEIGHT_COMPACT, useRowVirtualizer, VirtualRows } from "./virtual.js";

export type * from "./types.js";

const CHECK_COL_WIDTH = 40;
const DEFAULT_COL_WIDTH = 150;
const DEFAULT_AGENT_COL_WIDTH = 310;
const NARROW_PIN_FIRST_MAX_WIDTH = 184;

function columnWidth<T>(col: RecordColumn<T>): number {
	return col.width ?? (col.type === "agent" ? DEFAULT_AGENT_COL_WIDTH : DEFAULT_COL_WIDTH);
}

type EditingCell = {
	rowId: string;
	columnId: string;
	initial: string;
};

type FilterPopoverPayload = {
	columnId: string;
	filterId?: string;
	allowSelect?: boolean;
};

function Footer({ children }: { children: ReactNode }) {
	return <>{children}</>;
}

type InternalRecordTableProps<T> = RecordTableProps<T> & {
	/** Internal prop used by the read-only OpenUI wrapper to render static totals without menus. */
	interactiveTotals?: boolean;
};

function RecordTableRoot<T>({
	data,
	getRowId,
	columns: allColumns,
	"aria-label": ariaLabel,
	locale = "en",
	density: densityProp,
	defaultDensity = "comfortable",
	onDensityChange,
	className,
	children,
	sort: sortProp,
	defaultSort = null,
	onSortChange,
	filters: filtersProp,
	defaultFilters = [],
	onFiltersChange,
	onColumnFilter,
	columnOrder: columnOrderProp,
	defaultColumnOrder,
	onColumnOrderChange,
	hiddenColumns: hiddenColumnsProp,
	defaultHiddenColumns = [],
	onHiddenColumnsChange,
	selection: selectionProp,
	defaultSelection = [],
	onSelectionChange,
	activeCell: activeProp,
	defaultActiveCell = null,
	onActiveCellChange,
	aggregates: aggregatesProp,
	defaultAggregates = {},
	onAggregatesChange,
	onCellCommit,
	onCellRetry,
	cellStatus,
	selectionBar,
	onRowOpen,
	rowMenu,
	empty,
	selectable = true,
	maxHeight,
	interactiveTotals = true,
}: InternalRecordTableProps<T>): ReactElement {
	const [density, setDensity] = useControllableState<RecordTableDensity>({
		value: densityProp,
		defaultValue: defaultDensity,
		onChange: onDensityChange,
	});
	const [engaged, setEngaged] = useState(false);
	const [sort, setSort] = useControllableState<SortState>({
		value: sortProp,
		defaultValue: defaultSort,
		onChange: onSortChange,
	});
	const [filters, setFilters] = useControllableState<ColumnFilter[]>({
		value: filtersProp,
		defaultValue: defaultFilters,
		onChange: onFiltersChange,
	});
	const [columnOrder, setColumnOrder] = useControllableState<string[]>({
		value: columnOrderProp,
		defaultValue: defaultColumnOrder ?? allColumns.map((c) => c.id),
		onChange: onColumnOrderChange,
	});
	const [hiddenColumns, setHiddenColumns] = useControllableState<string[]>({
		value: hiddenColumnsProp,
		defaultValue: defaultHiddenColumns,
		onChange: onHiddenColumnsChange,
	});
	const [committedSelection, setSelection] = useControllableState<string[]>({
		value: selectionProp,
		defaultValue: defaultSelection,
		onChange: onSelectionChange,
	});
	const [dragSelection, setDragSelection] = useState<string[] | null>(null);
	const selection = dragSelection ?? committedSelection;
	const [active, setActive] = useControllableState<CellRef | null>({
		value: activeProp,
		defaultValue: defaultActiveCell,
		onChange: onActiveCellChange,
	});
	const [aggregates, setAggregates] = useControllableState<Record<string, Aggregate>>({
		value: aggregatesProp,
		defaultValue: defaultAggregates,
		onChange: onAggregatesChange,
	});

	const tableId = useId();
	const scrollRef = useRef<HTMLDivElement | null>(null);
	const headerRowRef = useRef<HTMLTableRowElement | null>(null);
	const pendingHeaderLayoutRef = useRef<ReturnType<typeof measureLayout> | null>(null);
	const thCleanupsRef = useRef<Map<string, () => void>>(new Map());
	const lastCheckedRowRef = useRef<string | null>(null);
	const shiftCheckRef = useRef(false);
	const lastPointerTargetRef = useRef<RowMenuTarget | null>(null);
	const [filterCounter, setFilterCounter] = useState(1);
	const [filterPop] = useState(() => createPopoverController<FilterPopoverPayload>());
	const [editing, setEditing] = useState<EditingCell | null>(null);
	const [controlCell, setControlCell] = useState<{
		area: "header" | "footer" | "selection";
		col: number;
		active: CellRef | null | undefined;
	} | null>(null);
	const [scrolledInline, setScrolledInline] = useState(false);
	const [menuTarget, setMenuTarget] = useState<RowMenuTarget | null>(null);
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const [agentAnnouncement, setAgentAnnouncement] = useState("");
	const prevAgentStatesRef = useRef<Map<string, AgentCellState> | null>(null);

	const pinned = allColumns[0];
	const fullMovableOrder = useMemo(() => resolveMovableOrder(allColumns, columnOrder), [allColumns, columnOrder]);
	const hiddenSet = useMemo(
		() => new Set(hiddenColumns.filter((id) => id !== pinned?.id)),
		[hiddenColumns, pinned?.id],
	);
	const visibleMovableIds = useMemo(
		() => fullMovableOrder.filter((id) => !hiddenSet.has(id)),
		[fullMovableOrder, hiddenSet],
	);
	const columnLabels = useMemo(() => Object.fromEntries(allColumns.map((c) => [c.id, c.header])), [allColumns]);

	const commitVisibleOrder = useCallback(
		(nextVisible: string[]) => {
			if (headerRowRef.current) {
				pendingHeaderLayoutRef.current = measureLayout(headerRowRef.current);
			}
			const queue = [...nextVisible];
			const merged = fullMovableOrder.map((id) => (hiddenSet.has(id) ? id : (queue.shift() ?? id)));
			setColumnOrder(pinned ? [pinned.id, ...merged] : merged);
		},
		[fullMovableOrder, hiddenSet, pinned, setColumnOrder],
	);

	const {
		state: headerDragState,
		order: draftVisibleMovable,
		reorder: headerReorder,
	} = useColumnReorder({
		value: visibleMovableIds,
		labels: columnLabels,
		offset: pinned ? 1 : 0,
		locale,
		orientation: "horizontal",
		preview: true,
		onCommit: commitVisibleOrder,
	});

	const columns = useMemo(() => {
		const byId = new Map(allColumns.map((c) => [c.id, c]));
		return [
			...(pinned ? [pinned] : []),
			...draftVisibleMovable.map((id) => byId.get(id)).filter((c): c is RecordColumn<T> => Boolean(c)),
		];
	}, [allColumns, pinned, draftVisibleMovable]);

	const visibleOrderSignature = columns.map((c) => c.id).join(",");
	useLayoutEffect(() => {
		void visibleOrderSignature;
		const first = pendingHeaderLayoutRef.current;
		pendingHeaderLayoutRef.current = null;
		if (first && headerRowRef.current) {
			animateLayoutChanges(headerRowRef.current, first);
		}
	}, [visibleOrderSignature]);

	const slots = Children.toArray(children).filter(isValidElement) as ReactElement<{ children: ReactNode }>[];
	const footerSlot = slots.find((slot) => slot.type === Footer);

	const rows = useMemo(() => {
		const colById = new Map(allColumns.map((c) => [c.id, c]));
		const liveFilters = filters.filter((f) => {
			const type = colById.get(f.columnId)?.type;
			return (
				valuelessOperators.has(f.operator) ||
				(type === "tag" || type === "person" ? f.value !== "" : f.value.trim() !== "")
			);
		});
		const hostFiltered = new Map<string, boolean>();
		const localFilters = liveFilters.filter((f) => {
			let handled = hostFiltered.get(f.columnId);
			if (handled === undefined) {
				handled = Boolean(onColumnFilter?.(f.columnId));
				hostFiltered.set(f.columnId, handled);
			}
			return !handled;
		});
		const filtered = localFilters.length
			? data.filter((row) =>
					localFilters.every((f) => {
						const col = colById.get(f.columnId);
						return col ? matchesFilter(row, col, f) : true;
					}),
				)
			: data;
		if (!sort) return filtered;
		const col = colById.get(sort.columnId);
		if (!col) return filtered;
		return sortRows(filtered, col, sort.direction, locale);
	}, [data, allColumns, filters, onColumnFilter, sort, locale]);

	const ids = useMemo(() => rows.map(getRowId), [rows, getRowId]);
	const rowIndexMap = useMemo(() => new Map(ids.map((id, index) => [id, index])), [ids]);
	const selSet = useMemo(() => new Set(selection), [selection]);
	const selectedRowIds = useMemo(() => ids.filter((id) => selSet.has(id)), [ids, selSet]);

	if (editing && (!rowIndexMap.has(editing.rowId) || !columns.some((c) => c.id === editing.columnId))) {
		setEditing(null);
	}

	const allSelected = rows.length > 0 && selection.length >= rows.length && ids.every((id) => selSet.has(id));
	const someSelected = selection.length > 0 && ids.some((id) => selSet.has(id));

	const activeRowIdx = active ? (rowIndexMap.get(active.rowId) ?? -1) : -1;
	const activeColIdx = active ? columns.findIndex((c) => c.id === active.columnId) : -1;

	const rowHeight = density === "compact" ? ROW_HEIGHT_COMPACT : ROW_HEIGHT_COMFORTABLE;
	const headerHeight = density === "compact" ? 36 : 40;
	const hasTotals =
		rows.length > 0 && columns.some((col) => (aggregates[col.id] ?? col.aggregate ?? "none") !== "none");
	const totalGridRows = rows.length ? rows.length + 1 + (hasTotals ? 1 : 0) : 1;

	const { virtual, connect: connectVirtual } = useRowVirtualizer({
		count: rows.length,
		keepIndex: rows.length ? Math.max(0, activeRowIdx) : null,
		rowHeight,
	});

	const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
	const setScrollNode = useCallback((el: HTMLDivElement | null) => {
		scrollRef.current = el;
		setScrollEl(el);
	}, []);

	useLayoutEffect(() => {
		if (!scrollEl) return;
		const measureViewport = () => {
			scrollEl.style.setProperty("--ts-rt-viewport-inline", `${scrollEl.clientWidth}px`);
		};
		measureViewport();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measureViewport);
		observer.observe(scrollEl);
		return () => observer.disconnect();
	}, [scrollEl]);

	useEffect(() => {
		if (!scrollEl) return;
		return connectVirtual(scrollEl);
	}, [scrollEl, connectVirtual]);

	const handleScroll = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		setScrolledInline(Math.abs(el.scrollLeft) > 1);
	}, []);

	const dragSelect = useDragSelect({
		ids: () => ids,
		selection: () => selection,
		setSelection,
		preview: setDragSelection,
		viewport: () => scrollRef.current,
		onAnchorChange: (rowId) => {
			lastCheckedRowRef.current = rowId;
		},
	});

	const handleGridReveal = useCallback(
		(cell: GridCell) => {
			if (typeof scrollRef.current?.scrollTo === "function") {
				if (cell.row > 0 && cell.row <= rows.length) virtual.scrollToIndex(cell.row - 1);
			}
		},
		[virtual, rows.length],
	);

	const extendSelectionRange = useCallback(
		(fromIdx: number, toIdx: number) => {
			const storedAnchor =
				lastCheckedRowRef.current !== null ? rowIndexMap.get(lastCheckedRowRef.current) : undefined;
			const anchorIdx = storedAnchor ?? fromIdx;
			if (storedAnchor === undefined && ids[anchorIdx] !== undefined) {
				lastCheckedRowRef.current = ids[anchorIdx]!;
			}
			const start = Math.min(anchorIdx, toIdx);
			const end = Math.max(anchorIdx, toIdx);
			setSelection((prev) => {
				const next = new Set(prev);
				for (let i = start; i <= end; i += 1) {
					const id = ids[i];
					if (id) next.add(id);
				}
				return ids.filter((id) => next.has(id));
			});
		},
		[ids, rowIndexMap, setSelection],
	);

	const handleGridMove = useCallback(
		(cell: GridCell, details?: { from: GridCell | null; reason: GridFocusReason; shift: boolean }) => {
			setEngaged(true);
			if (cell.row === 0 || (hasTotals && cell.row === rows.length + 1)) {
				setControlCell({ area: cell.row === 0 ? "header" : "footer", col: cell.col, active: activeProp });
				return;
			}
			const rowId = ids[cell.row - 1];
			const col = columns[Math.max(0, cell.col - (selectable ? 1 : 0))];
			if (!rowId || !col) return;
			const nextActive = { rowId, columnId: col.id };
			setControlCell(selectable && cell.col === 0 ? { area: "selection", col: 0, active: nextActive } : null);
			setActive(nextActive);

			if (selectable && cell.col === 0 && details?.shift && details.reason !== "item-press") {
				const toIdx = cell.row - 1;
				const fromIdx =
					details.from && details.from.row >= 1 && details.from.row <= rows.length ? details.from.row - 1 : toIdx;
				extendSelectionRange(fromIdx, toIdx);
			}
		},
		[ids, columns, rows.length, hasTotals, selectable, activeProp, setActive, extendSelectionRange],
	);

	const toggleRowSelection = useCallback(
		(rowId: string, rowIdx: number, nextChecked?: boolean, shiftKey = false) => {
			const anchorIndex =
				lastCheckedRowRef.current === null ? undefined : rowIndexMap.get(lastCheckedRowRef.current);
			setSelection((prev) => {
				const next = new Set(prev);
				const shouldSelect = nextChecked !== undefined ? nextChecked : !next.has(rowId);
				if (shiftKey && anchorIndex !== undefined) {
					const start = Math.min(anchorIndex, rowIdx);
					const end = Math.max(anchorIndex, rowIdx);
					for (let i = start; i <= end; i += 1) {
						const id = ids[i];
						if (!id) continue;
						if (shouldSelect) next.add(id);
						else next.delete(id);
					}
				} else {
					if (shouldSelect) next.add(rowId);
					else next.delete(rowId);
				}
				return [...next];
			});
			lastCheckedRowRef.current = rowId;
		},
		[ids, rowIndexMap, setSelection],
	);

	const focusDataCell = useCallback(
		(ri: number, ci: number, selectionCell = false) => {
			if (rows.length === 0 || columns.length === 0) return;
			const rr = Math.max(0, Math.min(ri, rows.length - 1));
			const cc = Math.max(0, Math.min(ci, columns.length - 1));
			const rowId = ids[rr];
			const col = columns[cc];
			if (!rowId || !col) return;
			const nextActive = { rowId, columnId: col.id };
			setEngaged(true);
			setControlCell(selectionCell ? { area: "selection", col: 0, active: nextActive } : null);
			setActive(nextActive);
			handleGridReveal({ row: rr + 1, col: selectionCell ? 0 : cc + (selectable ? 1 : 0) });
			const revealAndFocus = (container: HTMLElement, target: HTMLElement) => {
				target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
				const cellRect = target.getBoundingClientRect();
				const viewRect = container.getBoundingClientRect();
				if (viewRect.width > 0 && cellRect.width > 0) {
					if (cellRect.right > viewRect.right) {
						container.scrollLeft += cellRect.right - viewRect.right;
					} else if (cellRect.left < viewRect.left) {
						container.scrollLeft -= viewRect.left - cellRect.left;
					}
				}
				target.focus({ preventScroll: true });
			};
			const findAndFocus = () => {
				const container = scrollRef.current;
				if (!container) return false;
				const rowEls = container.querySelectorAll<HTMLElement>("tr[data-row-id]");
				for (const tr of rowEls) {
					if (tr.dataset.rowId !== rowId) continue;
					if (selectionCell) {
						const check = tr.querySelector<HTMLElement>('td[data-grid-col="0"]');
						if (check) revealAndFocus(container, check);
						return !!check;
					}
					const cells = tr.querySelectorAll<HTMLElement>("td[data-col]");
					for (const td of cells) {
						if (td.dataset.col === col.id) {
							revealAndFocus(container, td);
							return true;
						}
					}
				}
				return false;
			};
			if (!findAndFocus()) {
				requestAnimationFrame(() => {
					findAndFocus();
				});
			}
		},
		[rows.length, columns, ids, setActive, handleGridReveal, selectable],
	);

	const startEdit = useCallback(
		(row: T, col: RecordColumn<T>, initialOverride?: string) => {
			if (!col.editable || col.type === "agent") return;
			const rowId = getRowId(row);
			if (col.type === "boolean") {
				onCellCommit?.(rowId, col.id, col.accessor(row) !== true);
				return;
			}
			setEditing({
				rowId,
				columnId: col.id,
				initial:
					initialOverride ??
					(col.options && (col.type === "tag" || col.type === "person")
						? ""
						: rawEditorValue(col.accessor(row), col.type, kindOf(col))),
			});
		},
		[getRowId, onCellCommit],
	);

	const finishEdit = useCallback(
		(rowId: string, ri: number, ci: number, col: RecordColumn<T>, value: string | null, move: EditMove) => {
			setEditing(null);
			if (value !== null) {
				onCellCommit?.(rowId, col.id, value);
			}
			if (move === "down") focusDataCell(ri + 1, ci);
			else if (move === "end") focusDataCell(ri, ci + 1);
			else if (move === "start") focusDataCell(ri, ci - 1);
			else if (move === "stay") focusDataCell(ri, ci);
		},
		[onCellCommit, focusDataCell],
	);

	const openFilterPopover = useCallback(
		(columnId: string, anchor: HTMLElement | null, filterId?: string, allowSelect?: boolean) => {
			requestAnimationFrame(() => {
				void filterPop.open({
					payload: { columnId, filterId, allowSelect },
					anchor: anchor ?? undefined,
				});
			});
		},
		[filterPop],
	);

	const applyFilter = useCallback(
		(columnId: string, operator: FilterOperator, value: string, filterId?: string) => {
			if (filterId) {
				setFilters((prev) => prev.map((f) => (f.id === filterId ? { ...f, columnId, operator, value } : f)));
			} else {
				const nextId = `${tableId}-f-${filterCounter}`;
				setFilterCounter((n) => n + 1);
				setFilters((prev) => [...prev, { id: nextId, columnId, operator, value }]);
			}
		},
		[tableId, filterCounter, setFilters],
	);

	const handleHeaderAction = useCallback(
		(col: RecordColumn<T>, action: HeaderAction) => {
			if (action === "asc" || action === "desc") {
				setSort({ columnId: col.id, direction: action });
			} else if (action === "filter") {
				const th = scrollRef.current?.querySelector<HTMLElement>(`th[data-th="${CSS.escape(col.id)}"]`) ?? null;
				openFilterPopover(col.id, th);
			} else if (action === "hide") {
				if (col.id === pinned?.id) return;
				setHiddenColumns((prev) => (prev.includes(col.id) ? prev : [...prev, col.id]));
			}
		},
		[pinned?.id, setSort, openFilterPopover, setHiddenColumns],
	);

	const targetFor = useCallback(
		(rowId: string, columnId: string | null): RowMenuTarget => ({
			rowId,
			columnId,
			rowIds: selSet.has(rowId) ? ids.filter((id) => selSet.has(id)) : [rowId],
		}),
		[ids, selSet],
	);

	const onPointerDownCapture = useCallback(
		(e: ReactMouseEvent) => {
			const el = e.target instanceof Element ? e.target : null;
			if (!el || !scrollRef.current?.contains(el)) return;
			const tr = el.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId)) {
				lastPointerTargetRef.current = null;
				return;
			}
			const col = el.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			lastPointerTargetRef.current = targetFor(tr.dataset.rowId, col);
		},
		[rowIndexMap, targetFor],
	);

	const onContextMenuCapture = useCallback(
		(e: ReactMouseEvent) => {
			const el = e.target instanceof Element ? e.target : null;
			if (!el || !scrollRef.current?.contains(el)) {
				e.stopPropagation();
				return;
			}
			const tr = el.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId) || el.closest("input, textarea")) {
				e.stopPropagation();
				return;
			}
			const col = el.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			setMenuAnchor(null);
			setMenuTarget(targetFor(tr.dataset.rowId, col));
		},
		[rowIndexMap, targetFor],
	);

	const onKeyDownCapture = useCallback(
		(e: KeyboardEvent) => {
			if (!((e.shiftKey && e.key === "F10") || e.key === "ContextMenu")) return;
			const el = e.target instanceof HTMLElement ? e.target : null;
			if (!el || !scrollRef.current?.contains(el)) {
				e.stopPropagation();
				return;
			}
			const tr = el.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId)) {
				e.stopPropagation();
				return;
			}
			e.preventDefault();
			const col = el.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			setMenuAnchor(el);
			setMenuTarget(targetFor(tr.dataset.rowId, col));
		},
		[rowIndexMap, targetFor],
	);

	const agentColumns = useMemo(() => columns.filter((col) => col.type === "agent"), [columns]);
	const hasAgentColumns = agentColumns.length > 0;
	const agentCoverageByCol = useMemo(() => {
		const map = new Map<string, { filled: number; total: number }>();
		for (const col of agentColumns) {
			let filled = 0;
			for (const row of rows) {
				if (!isEmpty(col.accessor(row))) filled += 1;
			}
			map.set(col.id, { filled, total: rows.length });
		}
		return map;
	}, [agentColumns, rows]);

	useEffect(() => {
		if (!hasAgentColumns) {
			prevAgentStatesRef.current = null;
			return;
		}
		const nextStates = new Map<string, AgentCellState>();
		const changes: string[] = [];
		const prevStates = prevAgentStatesRef.current;
		const firstCol = columns[0];
		for (const row of rows) {
			const rowId = getRowId(row);
			const rowName = firstCol ? formatCellText(row, firstCol, locale) : rowId;
			for (const col of agentColumns) {
				const key = `${rowId}:${col.id}`;
				const next = resolveAgentState(row, col);
				nextStates.set(key, next);
				if (prevStates !== null) {
					const prev = prevStates.get(key);
					if (prev !== undefined && prev !== next) {
						const stateWord = agentStateLabel(next, locale);
						changes.push(
							locale === "ar"
								? `${rowName}، ${col.header}: ${stateWord}`
								: `${rowName}, ${col.header}: ${stateWord}`,
						);
					}
				}
			}
		}
		prevAgentStatesRef.current = nextStates;
		if (changes.length > 0) {
			const summary =
				changes.length <= 3
					? changes.join(locale === "ar" ? "؛ " : "; ")
					: locale === "ar"
						? `${changes.slice(0, 2).join("؛ ")} و${changes.length - 2} تحديثات أخرى`
						: `${changes.slice(0, 2).join("; ")} and ${changes.length - 2} more updates`;
			setAgentAnnouncement(summary);
		}
	}, [hasAgentColumns, rows, columns, agentColumns, getRowId, locale]);

	const resolvedLabel = ariaLabel ?? (locale === "ar" ? "السجلات" : "Records");
	const selectAllLabel = locale === "ar" ? "تحديد كل الصفوف" : "Select all rows";
	const colCount = columns.length + (selectable ? 1 : 0);
	const checkWidth = selectable ? CHECK_COL_WIDTH : 0;
	const firstColWidth = columns[0] ? columnWidth(columns[0]) : 0;
	const narrowFirstColWidth = Math.min(firstColWidth, NARROW_PIN_FIRST_MAX_WIDTH);
	const pinnedInlineStart = checkWidth + firstColWidth;
	const pinnedInlineStartNarrow = checkWidth + narrowFirstColWidth;
	const totalWidth = checkWidth + columns.reduce((sum, col) => sum + columnWidth(col), 0);
	const totalWidthNarrow = totalWidth - (firstColWidth - narrowFirstColWidth);
	const scrollStyle = {
		...(maxHeight !== undefined ? { maxBlockSize: maxHeight } : undefined),
		"--ts-rt-pinned-inline-start": `${pinnedInlineStart}px`,
		"--ts-rt-pinned-inline-start-narrow": `${pinnedInlineStartNarrow}px`,
		"--ts-rt-sticky-block-start": `${headerHeight}px`,
		"--ts-rt-sticky-block-end": `${hasTotals ? headerHeight : 0}px`,
	} as CSSProperties;
	const pageSize = Math.max(
		5,
		scrollEl && scrollEl.clientHeight > headerHeight * 2
			? Math.floor((scrollEl.clientHeight - headerHeight * 2) / rowHeight)
			: 10,
	);

	const currentControlCell =
		activeProp === undefined ||
		controlCell?.active === activeProp ||
		(activeProp !== null &&
			controlCell?.active?.rowId === activeProp.rowId &&
			controlCell?.active?.columnId === activeProp.columnId)
			? controlCell
			: null;
	if (controlCell && !currentControlCell) setControlCell(null);

	const gridRow =
		currentControlCell?.area === "header" || rows.length === 0
			? 0
			: currentControlCell?.area === "footer" && hasTotals
				? rows.length + 1
				: Math.max(0, activeRowIdx) + 1;
	const gridCol = currentControlCell
		? Math.min(currentControlCell.col, colCount - 1)
		: Math.max(0, activeColIdx) + (selectable ? 1 : 0);

	const ctxValue = useMemo<RecordTableContextValue<unknown>>(
		() => ({
			columns: allColumns as RecordColumn<unknown>[],
			locale,
			density,
			setDensity,
			filters,
			setFilters,
			columnOrder,
			setColumnOrder,
			hiddenColumns,
			setHiddenColumns,
		}),
		[
			allColumns,
			locale,
			density,
			setDensity,
			filters,
			setFilters,
			columnOrder,
			setColumnOrder,
			hiddenColumns,
			setHiddenColumns,
		],
	);

	const tableContent = (
		<div ref={setScrollNode} className="ts-rt-scroll" onScroll={handleScroll} style={scrollStyle}>
			<table
				// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: Semantic table with interactive APG grid navigation.
				role="grid"
				aria-label={resolvedLabel}
				aria-rowcount={totalGridRows}
				aria-colcount={colCount}
				aria-multiselectable={selectable || undefined}
				className="ts-rt-table"
				data-density={density}
				data-scrolled-inline={scrolledInline ? "" : undefined}
				data-selectable={selectable ? "true" : "false"}
				style={
					{
						"--ts-rt-table-min-inline": `${totalWidth}px`,
						"--ts-rt-table-min-inline-narrow": `${totalWidthNarrow}px`,
					} as CSSProperties
				}
			>
				<colgroup>
					{selectable && <col className="ts-rt-col-check" style={{ inlineSize: CHECK_COL_WIDTH }} />}
					{columns.map((col, ci) => (
						<col
							key={col.id}
							className={ci === 0 ? "ts-rt-col-first" : undefined}
							style={
								ci === 0
									? ({ "--ts-rt-col-width": `${columnWidth(col)}px` } as CSSProperties)
									: { inlineSize: columnWidth(col) }
							}
						/>
					))}
				</colgroup>
				<thead>
					<tr ref={headerRowRef} aria-rowindex={1}>
						{selectable && (
							<GridCellPart
								id={`${tableId}-header-check`}
								row={0}
								col={0}
								render={({ role: _role, ...props }) => <th {...props} scope="col" />}
								aria-colindex={1}
								className="ts-rt-th ts-rt-pin-check"
							>
								<span className="ts-rt-check-cell">
									<Checkbox
										render={(props) => <button {...props} tabIndex={-1} />}
										checked={allSelected ? true : someSelected ? "indeterminate" : false}
										aria-label={selectAllLabel}
										onCheckedChange={(checked) => {
											const on = checked === true;
											setSelection((prev) => {
												const next = new Set(prev);
												for (const id of ids) {
													if (on) next.add(id);
													else next.delete(id);
												}
												return [...next];
											});
										}}
									>
										<CheckboxIndicator />
									</Checkbox>
								</span>
							</GridCellPart>
						)}
						{columns.map((col, ci) => {
							const isPinned = ci === 0;
							const aggKind: Aggregate = aggregates[col.id] ?? col.aggregate ?? "none";
							return (
								<HeaderCell
									key={col.id}
									tableId={tableId}
									column={col}
									colIndex={ci}
									selectable={selectable}
									pinned={isPinned}
									sort={sort}
									aggregate={aggKind}
									locale={locale}
									interactive={interactiveTotals}
									grabbed={headerDragState.moving?.key === col.id}
									dragging={headerReorder.dragging(headerDragState, col.id)}
									bindReorder={
										!isPinned && interactiveTotals
											? (el) => {
													thCleanupsRef.current.get(col.id)?.();
													thCleanupsRef.current.delete(col.id);
													if (el) {
														const cleanup = headerReorder.bind(el, {
															key: col.id,
															props: { id: col.id },
														});
														thCleanupsRef.current.set(col.id, cleanup);
													}
												}
											: undefined
									}
									onPointerDown={
										!isPinned && interactiveTotals
											? (e) => {
													headerReorder.pointerdown(e.nativeEvent, col.id);
												}
											: undefined
									}
									onDirectSort={() => setSort(nextSortState(sort, col.id))}
									onAction={(action) => handleHeaderAction(col, action)}
									onAggregateChange={(kind) => {
										setAggregates((prev) => ({ ...prev, [col.id]: kind }));
									}}
									agentCoverage={agentCoverageByCol.get(col.id)}
								/>
							);
						})}
					</tr>
				</thead>
				<tbody>
					{rows.length === 0 ? (
						<tr className="ts-rt-empty-row">
							<td colSpan={colCount} className="ts-rt-empty-cell">
								<div className="ts-rt-empty-inner">
									{empty ?? (
										<p className="ts-rt-empty-fallback">{locale === "ar" ? "لا توجد سجلات" : "No records"}</p>
									)}
								</div>
							</td>
						</tr>
					) : (
						<VirtualRows
							virtual={virtual}
							count={rows.length}
							span={colCount}
							rowHeight={rowHeight}
							getRowKey={(ri) => ids[ri] ?? String(ri)}
							renderRow={(ri) => {
								const row = rows[ri];
								if (row === undefined) return null;
								const rowId = getRowId(row);
								const selected = selectable && selSet.has(rowId);
								const firstColText = columns[0] ? formatCellText(row, columns[0], locale) : "";
								const selectRowLabel =
									locale === "ar"
										? firstColText
											? `تحديد ${firstColText}`
											: `تحديد الصف ${ri + 1}`
										: firstColText
											? `Select ${firstColText}`
											: `Select row ${ri + 1}`;
								return (
									<tr
										key={rowId}
										data-ri={ri}
										data-row-id={rowId}
										data-selected={selected ? "" : undefined}
										data-ctx={menuTarget?.rowIds.includes(rowId) ? "" : undefined}
										aria-rowindex={ri + 2}
										aria-selected={selectable ? selected : undefined}
										className="ts-rt-tr"
									>
										{selectable && (
											<GridCellPart
												id={`${tableId}-${rowId}-check`}
												row={ri + 1}
												col={0}
												aria-colindex={1}
												className="ts-rt-td ts-rt-pin-check ts-rt-check-td"
												onPointerDown={(e) => {
													shiftCheckRef.current = e.shiftKey;
													dragSelect.onPointerDown(e, ri);
												}}
												onMouseDown={(e) => {
													shiftCheckRef.current = e.shiftKey;
												}}
												onKeyDown={(e) => {
													if (!e.shiftKey || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
													const nextIdx =
														e.key === "ArrowDown"
															? Math.min(rows.length - 1, ri + 1)
															: Math.max(0, ri - 1);
													if (nextIdx === ri) return;
													e.preventDefault();
													extendSelectionRange(ri, nextIdx);
													focusDataCell(nextIdx, 0, true);
												}}
											>
												<span className="ts-rt-check-cell">
													<Checkbox
														render={(props) => <button {...props} tabIndex={-1} />}
														checked={selected}
														aria-label={selectRowLabel}
														onCheckedChange={(checked) => {
															const shift = shiftCheckRef.current;
															shiftCheckRef.current = false;
															toggleRowSelection(rowId, ri, checked === true, shift);
														}}
													>
														<CheckboxIndicator />
													</Checkbox>
												</span>
											</GridCellPart>
										)}
										{columns.map((col, ci) => {
											const align = columnAlign(col);
											const isAgent = col.type === "agent";
											const isEditable = Boolean(col.editable && !isAgent);
											const isPicker =
												isEditable && Boolean(col.options && (col.type === "tag" || col.type === "person"));
											const agentState = isAgent ? resolveAgentState(row, col) : null;
											const handleRetry = isAgent
												? () => {
														if (col.onCellRetry) col.onCellRetry(rowId, col.id);
														else onCellRetry?.(rowId, col.id);
													}
												: undefined;
											const isEditing = editing?.rowId === rowId && editing.columnId === col.id;
											const status = cellStatus?.[`${rowId}:${col.id}`];
											const tdClass = [
												"ts-rt-td",
												ci === 0 && "ts-rt-pin-first",
												align === "end" && "ts-rt-td--end",
												align === "center" && "ts-rt-td--center",
											]
												.filter(Boolean)
												.join(" ");
											const cellVal = col.accessor(row);
											const emptyLabel =
												!isAgent && isEmpty(cellVal)
													? `${col.header}: ${locale === "ar" ? "فارغ" : "empty"}`
													: undefined;
											const editorLabel =
												locale === "ar"
													? firstColText
														? `${col.header} لـ ${firstColText}`
														: col.header
													: firstColText
														? `${col.header} for ${firstColText}`
														: col.header;
											return (
												<GridCellPart
													key={col.id}
													id={`${tableId}-${rowId}:${col.id}`}
													row={ri + 1}
													col={ci + (selectable ? 1 : 0)}
													data-col={col.id}
													data-cell={`${ri}:${ci}`}
													data-editable={isEditable ? "" : undefined}
													data-picker={isPicker ? "" : undefined}
													data-editing={isEditing ? "" : undefined}
													aria-colindex={ci + (selectable ? 2 : 1)}
													aria-label={isEditing ? undefined : emptyLabel}
													className={tdClass}
													onClick={(e) => {
														setEngaged(true);
														if (!isEditable || isEditing) return;
														const targetEl = e.target instanceof Element ? e.target : null;
														if (!targetEl || !e.currentTarget.contains(targetEl)) return;
														if (targetEl.closest("[data-row-open]")) return;
														setActive({ rowId, columnId: col.id });
														startEdit(row, col);
													}}
													onKeyDown={(e) => {
														if (
															isEditing ||
															e.target !== e.currentTarget ||
															e.defaultPrevented ||
															isImeComposing(e)
														)
															return;
														if (
															isAgent &&
															agentState === "failed" &&
															(e.key === "Enter" || e.key === " ")
														) {
															e.preventDefault();
															handleRetry?.();
															return;
														}
														if (e.key === " ") {
															if (isEditable && col.type === "boolean") {
																e.preventDefault();
																startEdit(row, col);
																return;
															}
															if (selectable) {
																e.preventDefault();
																toggleRowSelection(rowId, ri);
															}
															return;
														}
														if (e.key === "Enter") {
															if (isEditable) {
																e.preventDefault();
																startEdit(row, col);
															} else if (ci === 0 && onRowOpen) {
																e.preventDefault();
																onRowOpen(rowId);
															}
															return;
														}
														if (e.key === "F2" && isEditable) {
															e.preventDefault();
															startEdit(row, col);
															return;
														}
														if (
															e.key.length === 1 &&
															!e.metaKey &&
															!e.ctrlKey &&
															!e.altKey &&
															isEditable &&
															(textEditable(col.type) || col.type === "tag" || col.type === "person")
														) {
															e.preventDefault();
															startEdit(row, col, e.key);
														}
													}}
												>
													{isEditing ? (
														col.options && (col.type === "tag" || col.type === "person") ? (
															<OptionPicker
																key={`${rowId}:${col.id}`}
																options={col.options}
																initial={editing.initial}
																value={isEmpty(cellVal) ? null : String(cellVal)}
																variant={col.type === "person" ? "person" : "tag"}
																isStatus={Boolean(col.status)}
																locale={locale}
																header={col.header}
																onValueChange={(val, move = "stay") =>
																	finishEdit(rowId, ri, ci, col, val, move)
																}
																onDismiss={(move = "stay") =>
																	finishEdit(rowId, ri, ci, col, null, move)
																}
															/>
														) : (
															<TextEditor
																key={`${rowId}:${col.id}`}
																initial={editing.initial}
																kind={kindOf(col)}
																columnType={col.type}
																align={align}
																label={editorLabel}
																locale={locale}
																onDone={(val, move) => finishEdit(rowId, ri, ci, col, val, move)}
															/>
														)
													) : (
														<div className="ts-rt-cell">
															{align === "end" && <CellSaveMark status={status} locale={locale} />}
															{ci === 0 ? (
																<div className="ts-rt-product">
																	{!col.cell && col.thumbnail && firstColText && (
																		<CellThumbnail
																			src={
																				typeof col.thumbnail === "function"
																					? col.thumbnail(row)
																					: null
																			}
																			fallback={firstLetterFor(firstColText)}
																		/>
																	)}
																	<div className="ts-rt-product__copy">
																		{onRowOpen && !(isAgent && agentState === "failed") ? (
																			<button
																				type="button"
																				tabIndex={-1}
																				className="ts-rt-title-chip"
																				data-row-open={rowId}
																				onClick={(e) => {
																					e.stopPropagation();
																					setEngaged(true);
																					setActive({ rowId, columnId: col.id });
																					onRowOpen(rowId);
																				}}
																			>
																				<DefaultCell
																					row={row}
																					col={col}
																					locale={locale}
																					rowLabel={firstColText || undefined}
																					hideThumbnail
																					onRetry={handleRetry}
																				/>
																			</button>
																		) : (
																			<span className="ts-rt-title-chip ts-rt-title-chip--static">
																				<DefaultCell
																					row={row}
																					col={col}
																					locale={locale}
																					rowLabel={firstColText || undefined}
																					hideThumbnail
																					onRetry={handleRetry}
																				/>
																			</span>
																		)}
																		{col.detail?.(row) ? (
																			<span
																				className={
																					col.detailMono
																						? "ts-rt-detail ts-rt-detail--mono"
																						: "ts-rt-detail"
																				}
																			>
																				{col.detail(row)}
																			</span>
																		) : null}
																	</div>
																</div>
															) : (
																<DefaultCell
																	row={row}
																	col={col}
																	locale={locale}
																	rowLabel={firstColText || undefined}
																	onRetry={handleRetry}
																/>
															)}
															{isPicker && (
																<span className="ts-rt-picker-chevron" aria-hidden="true">
																	<svg
																		className="ts-rt-icon"
																		width={13}
																		height={13}
																		viewBox="0 0 16 16"
																		fill="none"
																		stroke="currentColor"
																		strokeWidth="1.5"
																		strokeLinecap="round"
																		strokeLinejoin="round"
																		aria-hidden="true"
																	>
																		<path d={ICON_PATHS.chevron} />
																	</svg>
																</span>
															)}
															{align !== "end" && <CellSaveMark status={status} locale={locale} />}
														</div>
													)}
												</GridCellPart>
											);
										})}
									</tr>
								);
							}}
						/>
					)}
				</tbody>
				{hasTotals && (
					<AggregateRow
						tableId={tableId}
						columns={columns}
						rows={rows}
						aggregates={aggregates}
						locale={locale}
						selectable={selectable}
						interactive={interactiveTotals}
						onChange={(colId, kind) => {
							setAggregates((prev) => ({ ...prev, [colId]: kind }));
						}}
					/>
				)}
			</table>
		</div>
	);

	return (
		<RecordTableContext.Provider value={ctxValue}>
			<GridRoot
				aria-label={resolvedLabel}
				rows={totalGridRows}
				cols={colCount}
				pageSize={pageSize}
				activeRow={gridRow}
				activeCol={gridCol}
				showActive={engaged}
				onFocusCapture={(event) => {
					const target = event.target as HTMLElement;
					if (!scrollRef.current?.contains(target)) return;
					if (target.closest('[data-slot="record-table-editor"]')) return;
					const cell = target.closest<HTMLElement>("[data-grid-row]");
					if (cell) handleGridMove({ row: Number(cell.dataset.gridRow), col: Number(cell.dataset.gridCol) });
				}}
				onMove={handleGridMove}
				onReveal={handleGridReveal}
				data-slot="record-table"
				data-density={density}
				className={["ts-record-table", className].filter(Boolean).join(" ")}
			>
				{interactiveTotals && filters.length > 0 && (
					<FilterChipsBar
						filters={filters}
						columns={allColumns}
						locale={locale}
						onEdit={(filter, anchor) => openFilterPopover(filter.columnId, anchor, filter.id)}
						onAdd={(anchor) => {
							const firstCol = allColumns[0];
							if (firstCol) openFilterPopover(firstCol.id, anchor, undefined, true);
						}}
						onRemove={(id) => setFilters((prev) => prev.filter((f) => f.id !== id))}
						onClear={() => setFilters([])}
					/>
				)}
				{selectable && selectionBar && (
					<SelectionBar
						rowIds={selectedRowIds}
						locale={locale}
						onClear={() => setSelection([])}
						renderContent={selectionBar}
					/>
				)}
				{rowMenu ? (
					<Menu
						open={menuTarget !== null}
						onOpenChange={(open) => {
							if (!open) {
								setMenuTarget(null);
								setMenuAnchor(null);
							} else if (
								!menuTarget &&
								lastPointerTargetRef.current &&
								rowIndexMap.has(lastPointerTargetRef.current.rowId)
							) {
								setMenuAnchor(null);
								setMenuTarget(
									targetFor(lastPointerTargetRef.current.rowId, lastPointerTargetRef.current.columnId),
								);
							}
						}}
					>
						<MenuContextTrigger
							className="ts-rt-ctx"
							onPointerDownCapture={onPointerDownCapture}
							onContextMenuCapture={onContextMenuCapture}
							onKeyDownCapture={onKeyDownCapture}
						>
							{tableContent}
						</MenuContextTrigger>
						<MenuContent anchor={menuAnchor ?? undefined}>{menuTarget && rowMenu(menuTarget)}</MenuContent>
					</Menu>
				) : (
					tableContent
				)}
				{footerSlot && <div className="ts-rt-addrow">{footerSlot}</div>}
				{hasAgentColumns && (
					<div
						className="ts-rt-sr"
						role="status"
						aria-live="polite"
						aria-atomic="true"
						data-slot="record-table-agent-live"
					>
						{agentAnnouncement}
					</div>
				)}
				{interactiveTotals && (
					<Popover controller={filterPop}>
						<PopoverContent<FilterPopoverPayload> align="start" sideOffset={6} className="ts-rt-filter-pop">
							{({ payload }) => {
								if (!payload) return null;
								const col = allColumns.find((c) => c.id === payload.columnId) ?? allColumns[0];
								if (!col) return null;
								const existing = payload.filterId ? filters.find((f) => f.id === payload.filterId) : undefined;
								return (
									<FilterEditor
										key={`${col.id}-${payload.filterId ?? "new"}`}
										columns={allColumns}
										column={col}
										initial={existing}
										locale={locale}
										allowColumnSelect={payload.allowSelect}
										onApply={(columnId, op, val) => {
											applyFilter(columnId, op, val, payload.filterId);
											filterPop.close();
										}}
									/>
								);
							}}
						</PopoverContent>
					</Popover>
				)}
			</GridRoot>
		</RecordTableContext.Provider>
	);
}

export type RecordTableComponent = (<T>(props: RecordTableProps<T>) => ReactElement) & {
	Footer: ComponentType<{ children: ReactNode }>;
	FilterBar: <T = unknown>(props: RecordTableFilterBarProps<T>) => ReactElement | null;
	ColumnsButton: <T = unknown>(props: RecordTableColumnsButtonProps<T>) => ReactElement | null;
};

export const RecordTable: RecordTableComponent = Object.assign(RecordTableRoot, {
	Footer,
	FilterBar: RecordTableFilterBar,
	ColumnsButton: RecordTableColumnsButton,
}) as RecordTableComponent;
