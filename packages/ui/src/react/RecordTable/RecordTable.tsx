"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { GridCell } from "@ui-sdk/core";
import {
	Children,
	isValidElement,
	type KeyboardEvent,
	type ReactElement,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import { Checkbox, CheckboxIndicator } from "../Checkbox/Checkbox.js";
import { Menu, MenuContent, MenuContextTrigger } from "../Menu/Menu.js";
import { DefaultCell, formatCellText } from "./cells.js";
import { AggregateRow } from "./footer.js";
import { useControllableState } from "./hooks.js";
import { columnAlign, initialsFor, isEmpty, nextSortState, sortRows } from "./logic.js";
import { GridCellPart, GridRoot } from "./parts.js";
import type { Aggregate, CellRef, RecordTableProps, RowMenuTarget, SortState } from "./types.js";
import { ROW_HEIGHT, useRowVirtualizer, VirtualRows } from "./virtual.js";

export type * from "./types.js";

function Footer({ children }: { children: ReactNode }) {
	return <>{children}</>;
}

function SortIcon({ direction }: { direction: "asc" | "desc" }) {
	return (
		<svg
			className="ts-rt-th__sort"
			width={12}
			height={12}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={direction === "asc" ? ICON_PATHS.arrowup : ICON_PATHS.arrowdown} />
		</svg>
	);
}

type InternalRecordTableProps<T> = RecordTableProps<T> & {
	/** Internal prop used by the read-only OpenUI wrapper to render static totals without menus. */
	interactiveTotals?: boolean;
};

function RecordTableRoot<T>({
	data,
	getRowId,
	columns,
	"aria-label": ariaLabel,
	locale = "en",
	className,
	children,
	sort: sortProp,
	defaultSort = null,
	onSortChange,
	selection: selectionProp,
	defaultSelection = [],
	onSelectionChange,
	activeCell: activeProp,
	defaultActiveCell = null,
	onActiveCellChange,
	aggregates: aggregatesProp,
	defaultAggregates = {},
	onAggregatesChange,
	onRowOpen,
	rowMenu,
	empty,
	selectable = true,
	maxHeight,
	interactiveTotals = true,
}: InternalRecordTableProps<T>) {
	const [sort, setSort] = useControllableState<SortState>({
		value: sortProp,
		defaultValue: defaultSort,
		onChange: onSortChange,
	});
	const [selection, setSelection] = useControllableState<string[]>({
		value: selectionProp,
		defaultValue: defaultSelection,
		onChange: onSelectionChange,
	});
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
	const lastCheckedRowRef = useRef<string | null>(null);
	const shiftCheckRef = useRef(false);
	const lastPointerTargetRef = useRef<RowMenuTarget | null>(null);
	const [controlCell, setControlCell] = useState<{
		area: "header" | "footer" | "selection";
		col: number;
		active: CellRef | null | undefined;
	} | null>(null);
	const [scrolledInline, setScrolledInline] = useState(false);
	const [menuTarget, setMenuTarget] = useState<RowMenuTarget | null>(null);
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

	const slots = Children.toArray(children).filter(isValidElement) as ReactElement<{ children: ReactNode }>[];
	const footerSlot = slots.find((slot) => slot.type === Footer);

	const rows = useMemo(() => {
		if (!sort) return data;
		const col = columns.find((c) => c.id === sort.columnId);
		if (!col) return data;
		return sortRows(data, col, sort.direction, locale);
	}, [data, columns, sort, locale]);

	const ids = useMemo(() => rows.map(getRowId), [rows, getRowId]);
	const rowIndexMap = useMemo(() => new Map(ids.map((id, index) => [id, index])), [ids]);
	const selSet = useMemo(() => new Set(selection), [selection]);

	const allSelected = rows.length > 0 && selection.length >= rows.length && ids.every((id) => selSet.has(id));
	const someSelected = selection.length > 0 && ids.some((id) => selSet.has(id));

	const activeRowIdx = active ? (rowIndexMap.get(active.rowId) ?? -1) : -1;
	const activeColIdx = active ? columns.findIndex((c) => c.id === active.columnId) : -1;

	const { virtual, connect: connectVirtual } = useRowVirtualizer({
		count: rows.length,
		keepIndex: rows.length ? Math.max(0, activeRowIdx) : null,
	});

	const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
	const setScrollNode = useCallback((el: HTMLDivElement | null) => {
		scrollRef.current = el;
		setScrollEl(el);
	}, []);

	useEffect(() => {
		if (!scrollEl) return;
		return connectVirtual(scrollEl);
	}, [scrollEl, connectVirtual]);

	const handleScroll = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		setScrolledInline(Math.abs(el.scrollLeft) > 1);
	}, []);

	const handleGridReveal = useCallback(
		(cell: GridCell) => {
			if (typeof scrollRef.current?.scrollTo === "function") {
				if (cell.row > 0 && cell.row <= rows.length) virtual.scrollToIndex(cell.row - 1);
			}
		},
		[virtual, rows.length],
	);

	const handleGridMove = useCallback(
		(cell: GridCell) => {
			if (cell.row === 0 || cell.row === rows.length + 1) {
				setControlCell({ area: cell.row === 0 ? "header" : "footer", col: cell.col, active: activeProp });
				return;
			}
			const rowId = ids[cell.row - 1];
			const col = columns[Math.max(0, cell.col - (selectable ? 1 : 0))];
			if (!rowId || !col) return;
			const nextActive = { rowId, columnId: col.id };
			setControlCell(selectable && cell.col === 0 ? { area: "selection", col: 0, active: nextActive } : null);
			setActive(nextActive);
		},
		[ids, columns, rows.length, selectable, activeProp, setActive],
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
			const tr = el?.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId)) {
				lastPointerTargetRef.current = null;
				return;
			}
			const col = el?.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			lastPointerTargetRef.current = targetFor(tr.dataset.rowId, col);
		},
		[rowIndexMap, targetFor],
	);

	const onContextMenuCapture = useCallback(
		(e: ReactMouseEvent) => {
			const el = e.target instanceof Element ? e.target : null;
			const tr = el?.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId) || el?.closest("input, textarea")) {
				e.stopPropagation();
				return;
			}
			const col = el?.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			setMenuAnchor(null);
			setMenuTarget(targetFor(tr.dataset.rowId, col));
		},
		[rowIndexMap, targetFor],
	);

	const onKeyDownCapture = useCallback(
		(e: KeyboardEvent) => {
			if (!((e.shiftKey && e.key === "F10") || e.key === "ContextMenu")) return;
			const el = e.target instanceof HTMLElement ? e.target : null;
			const tr = el?.closest<HTMLElement>("tr[data-row-id]");
			if (!tr?.dataset.rowId || !rowIndexMap.has(tr.dataset.rowId)) {
				e.stopPropagation();
				return;
			}
			e.preventDefault();
			const col = el?.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
			setMenuAnchor(el);
			setMenuTarget(targetFor(tr.dataset.rowId, col));
		},
		[rowIndexMap, targetFor],
	);

	const resolvedLabel = ariaLabel ?? (locale === "ar" ? "السجلات" : "Records");
	const selectAllLabel = locale === "ar" ? "تحديد كل الصفوف" : "Select all rows";
	const colCount = columns.length + (selectable ? 1 : 0);
	const totalWidth = (selectable ? 40 : 0) + columns.reduce((sum, col) => sum + (col.width ?? 150), 0);
	const pageSize = Math.max(
		5,
		scrollEl && scrollEl.clientHeight > ROW_HEIGHT * 2
			? Math.floor((scrollEl.clientHeight - ROW_HEIGHT * 2) / ROW_HEIGHT)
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
			: currentControlCell?.area === "footer"
				? rows.length + 1
				: Math.max(0, activeRowIdx) + 1;
	const gridCol = currentControlCell
		? Math.min(currentControlCell.col, colCount - 1)
		: Math.max(0, activeColIdx) + (selectable ? 1 : 0);

	const tableContent = (
		<div
			ref={setScrollNode}
			className="ts-rt-scroll"
			onScroll={handleScroll}
			style={maxHeight !== undefined ? { maxBlockSize: maxHeight } : undefined}
		>
			<table
				// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: Semantic table with interactive APG grid navigation.
				role="grid"
				aria-label={resolvedLabel}
				aria-rowcount={rows.length ? rows.length + 2 : 1}
				aria-colcount={colCount}
				aria-multiselectable={selectable || undefined}
				className="ts-rt-table"
				data-scrolled-inline={scrolledInline ? "" : undefined}
				data-selectable={selectable ? "true" : "false"}
				style={{ minInlineSize: totalWidth }}
			>
				<colgroup>
					{selectable && <col style={{ inlineSize: 40 }} />}
					{columns.map((col) => (
						<col key={col.id} style={{ inlineSize: col.width ?? 150 }} />
					))}
				</colgroup>
				<thead>
					<tr aria-rowindex={1}>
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
							const align = columnAlign(col);
							const colSort = sort?.columnId === col.id ? sort.direction : null;
							const ariaSort = colSort === "asc" ? "ascending" : colSort === "desc" ? "descending" : "none";
							const thClass = [
								"ts-rt-th",
								ci === 0 && "ts-rt-pin-first",
								align === "end" && "ts-rt-th--end",
								align === "center" && "ts-rt-th--center",
							]
								.filter(Boolean)
								.join(" ");
							return (
								<GridCellPart
									id={`${tableId}-header-${col.id}`}
									row={0}
									col={ci + (selectable ? 1 : 0)}
									render={({ role: _role, ...props }) => <th {...props} scope="col" />}
									key={col.id}
									data-th={col.id}
									aria-colindex={ci + (selectable ? 2 : 1)}
									aria-sort={ariaSort}
									className={thClass}
								>
									<button
										type="button"
										className="ts-rt-th__btn"
										tabIndex={-1}
										onClick={() => setSort(nextSortState(sort, col.id))}
									>
										<span className="ts-rt-trunc">{col.header}</span>
										{colSort && <SortIcon direction={colSort} />}
									</button>
								</GridCellPart>
							);
						})}
					</tr>
				</thead>
				<tbody>
					{rows.length === 0 ? (
						<tr className="ts-rt-empty-row">
							<td colSpan={colCount} className="ts-rt-empty-cell">
								{empty ?? (
									<p className="ts-rt-empty-fallback">{locale === "ar" ? "لا توجد سجلات" : "No records"}</p>
								)}
							</td>
						</tr>
					) : (
						<VirtualRows
							virtual={virtual}
							count={rows.length}
							span={colCount}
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
												className="ts-rt-td ts-rt-pin-check"
												onPointerDown={(e) => {
													shiftCheckRef.current = e.shiftKey;
												}}
												onMouseDown={(e) => {
													shiftCheckRef.current = e.shiftKey;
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
											const tdClass = [
												"ts-rt-td",
												ci === 0 && "ts-rt-pin-first",
												align === "end" && "ts-rt-td--end",
												align === "center" && "ts-rt-td--center",
											]
												.filter(Boolean)
												.join(" ");
											const cellVal = col.accessor(row);
											const emptyLabel = isEmpty(cellVal)
												? `${col.header}: ${locale === "ar" ? "فارغ" : "empty"}`
												: undefined;
											return (
												<GridCellPart
													key={col.id}
													id={`${tableId}-${ri}:${ci}`}
													row={ri + 1}
													col={ci + (selectable ? 1 : 0)}
													data-col={col.id}
													data-cell={`${ri}:${ci}`}
													aria-colindex={ci + (selectable ? 2 : 1)}
													aria-label={emptyLabel}
													className={tdClass}
													onKeyDown={(e) => {
														if (e.target !== e.currentTarget || e.defaultPrevented) return;
														if (e.key === " " && selectable) {
															e.preventDefault();
															toggleRowSelection(rowId, ri);
														} else if (e.key === "Enter" && ci === 0 && onRowOpen) {
															e.preventDefault();
															onRowOpen(rowId);
														}
													}}
												>
													<div className="ts-rt-cell">
														{ci === 0 ? (
															<div className="ts-rt-product">
																{!col.cell && firstColText && (
																	<span className="ts-rt-tile" aria-hidden="true">
																		{initialsFor(firstColText)}
																	</span>
																)}
																<div className="ts-rt-product__copy">
																	{onRowOpen ? (
																		<button
																			type="button"
																			tabIndex={-1}
																			className="ts-rt-title-chip"
																			data-row-open={rowId}
																			onClick={(e) => {
																				e.stopPropagation();
																				setActive({ rowId, columnId: col.id });
																				onRowOpen(rowId);
																			}}
																		>
																			<DefaultCell row={row} col={col} locale={locale} />
																		</button>
																	) : (
																		<span className="ts-rt-title-chip ts-rt-title-chip--static">
																			<DefaultCell row={row} col={col} locale={locale} />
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
															<DefaultCell row={row} col={col} locale={locale} />
														)}
													</div>
												</GridCellPart>
											);
										})}
									</tr>
								);
							}}
						/>
					)}
				</tbody>
				{rows.length > 0 && (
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
		<GridRoot
			rows={rows.length ? rows.length + 2 : 1}
			cols={colCount}
			pageSize={pageSize}
			activeRow={gridRow}
			activeCol={gridCol}
			onFocusCapture={(event) => {
				const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-grid-row]");
				if (cell) handleGridMove({ row: Number(cell.dataset.gridRow), col: Number(cell.dataset.gridCol) });
			}}
			onMove={handleGridMove}
			onReveal={handleGridReveal}
			data-slot="record-table"
			className={["ts-record-table", className].filter(Boolean).join(" ")}
		>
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
		</GridRoot>
	);
}

export const RecordTable = Object.assign(RecordTableRoot, {
	Footer,
});
