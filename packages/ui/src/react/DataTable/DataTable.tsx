"use client";

import { Button as UiButton } from "@ui-sdk/react/button";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { isolateCurrency } from "../internal/currency.js";
import { initialsFor } from "../internal/initials.js";
import { animateReorderedItems, measureOffsets, stopLayoutMotion } from "../internal/motion/layout.js";

export type DataTableSort = { key: string; direction: "asc" | "desc" };
export type DataTableColumn = {
	key: string;
	label: string;
	align?: "start" | "end";
	width?: string;
	mono?: boolean;
	/** The header is a button that asks the host to sort. */
	sortable?: boolean;
	/** Keeps the column at the inline end while the table scrolls. Use it on the last column. */
	pinned?: "end";
};
export type DataTableRow = { id: string; cells: Record<string, string | ReactNode> };
export type DataTableProps = {
	caption: string;
	columns: DataTableColumn[];
	rows: DataTableRow[];
	selectedId?: string;
	onRowSelect?: (id: string) => void;
	/** The current sort. The host sorts the rows. */
	sort?: DataTableSort | null;
	onSortChange?: (sort: DataTableSort) => void;
};

const INTERACTIVE =
	"a[href],button,input,select,textarea,label,summary,[role=button],[role=link],[role=checkbox],[role=switch],[role=menuitem]," +
	'[role=slider],[data-slot="slider-control"],[role=radio],[role=combobox],[role=textbox],[role=spinbutton],' +
	"[role=tab],[role=option]," +
	"[role=menuitemcheckbox],[role=menuitemradio],[contenteditable]:not([contenteditable=false])";

/** True when the event comes from a control in the row, or from a popup that a control opened. */
function fromControl(event: { target: EventTarget; currentTarget: Element }) {
	const { target, currentTarget } = event;
	if (!(target instanceof Element)) return false;
	if (!currentTarget.contains(target)) return true;
	const control = target.closest(INTERACTIVE);
	return control !== null && currentTarget.contains(control);
}

function SortArrow({ direction }: { direction?: DataTableSort["direction"] }) {
	const paths = direction
		? [direction === "asc" ? ICON_PATHS.arrowup : ICON_PATHS.arrowdown]
		: ["M5 6l3-3 3 3M5 10l3 3 3-3"];
	return (
		<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
			{paths.map((path) => (
				<path key={path} d={path} strokeLinecap="round" strokeLinejoin="round" />
			))}
		</svg>
	);
}

export function EntityCell({
	name,
	detail,
	tint = "primary",
}: {
	initials?: string;
	name: string;
	detail: string;
	tint?: "primary" | "success" | "warning" | "danger";
}) {
	return (
		<span className="ts-data-table__entity">
			<span className={`ts-data-table__tile ts-data-table__tile--${tint}`} aria-hidden="true">
				{initialsFor(name)}
			</span>
			<span className="ts-data-table__entity-copy">
				<strong>{name}</strong>
				<span title={detail}>{isolateCurrency(detail)}</span>
			</span>
		</span>
	);
}

export function PersonCell({ name, email }: { name: string; email: string }) {
	return (
		<span className="ts-data-table__stack">
			<strong>{name}</strong>
			<span title={email}>{email}</span>
		</span>
	);
}

export function StackCell({ primary, secondary }: { primary: string; secondary: string }) {
	return (
		<span className="ts-data-table__stack">
			<strong>{isolateCurrency(primary)}</strong>
			<span title={secondary}>{isolateCurrency(secondary)}</span>
		</span>
	);
}

export function StatusCell({ label, tone }: { label: string; tone?: BadgeTone }) {
	return <Badge tone={tone}>{label}</Badge>;
}

function orderChanged(previous: readonly string[], next: readonly string[]) {
	const nextIndex = new Map(next.map((id, index) => [id, index]));
	let last = -1;
	for (const id of previous) {
		const current = nextIndex.get(id);
		if (current === undefined) continue;
		if (current < last) return true;
		last = current;
	}
	return false;
}

export function DataTable({ caption, columns, rows, selectedId, onRowSelect, sort, onSortChange }: DataTableProps) {
	const scrollRef = useRef<HTMLDivElement>(null);
	const [overflows, setOverflows] = useState(false);
	const pinnedKey = columns.find((column) => column.pinned === "end")?.key;
	const bodyRef = useRef<HTMLTableSectionElement>(null);
	const previousIds = useRef<string[]>([]);
	const previousOffsets = useRef<Map<string, number>>(new Map());
	const rowIds = rows.map((row) => row.id);
	const orderSignature = rowIds.join("\0");

	useLayoutEffect(() => {
		const body = bodyRef.current;
		if (!body) return;
		stopLayoutMotion(body);
		const nextOffsets = measureOffsets(body);
		if (previousIds.current.length > 0 && orderChanged(previousIds.current, rowIds)) {
			animateReorderedItems(body, previousOffsets.current);
		}
		previousIds.current = rowIds;
		previousOffsets.current = nextOffsets;
	}, [orderSignature]);

	useEffect(() => {
		const body = bodyRef.current;
		return () => {
			if (body) stopLayoutMotion(body);
		};
	}, []);

	// A pinned column gets its divider only while the table is wider than its container.
	useEffect(() => {
		const scroll = scrollRef.current;
		if (pinnedKey === undefined || !scroll || typeof ResizeObserver === "undefined") return;
		const pinned = scroll.querySelector<HTMLTableCellElement>(":scope > table > thead > tr > th.is-pinned");
		if (!pinned) return;
		const measure = () => {
			const overflow = scroll.scrollWidth > scroll.clientWidth;
			setOverflows(overflow);
			scroll.style.scrollPaddingInlineEnd = overflow ? `${pinned.offsetWidth}px` : "";
		};
		// Native tab navigation can leave a control inside the viewport but behind the sticky cell.
		const revealFocus = (event: FocusEvent) => {
			const target = event.target;
			if (!(target instanceof Element) || target.closest(".is-pinned")) return;
			const cell = target.closest("th, td");
			if (!cell || cell.closest("table") !== pinned.closest("table")) return;
			const edge = pinned.getBoundingClientRect();
			const focus = target.getBoundingClientRect();
			const rtl = getComputedStyle(scroll).direction === "rtl";
			const overlap = rtl ? edge.right - focus.left : focus.right - edge.left;
			// Leave room for the 2px outline and its 2px offset.
			if (overlap > -4) scroll.scrollLeft += (rtl ? -1 : 1) * Math.ceil(overlap + 4);
		};
		scroll.addEventListener("focusin", revealFocus);
		const observer = new ResizeObserver(measure);
		observer.observe(scroll);
		observer.observe(pinned, { box: "border-box" });
		if (scroll.firstElementChild) observer.observe(scroll.firstElementChild);
		measure();
		return () => {
			scroll.removeEventListener("focusin", revealFocus);
			observer.disconnect();
			scroll.style.scrollPaddingInlineEnd = "";
		};
	}, [pinnedKey]);

	const cellClass = (column: DataTableColumn, mono: boolean) =>
		[column.align === "end" && "is-end", mono && column.mono && "is-mono", column.pinned === "end" && "is-pinned"]
			.filter(Boolean)
			.join(" ");

	return (
		<div
			className="ts-data-table__scroll"
			// biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard focus lets Safari users scroll the wide table.
			tabIndex={0}
			title={caption}
			ref={scrollRef}
			data-overflow={pinnedKey !== undefined && overflows ? "" : undefined}
		>
			<table className="ts-data-table">
				<caption>{caption}</caption>
				<thead>
					<tr>
						{columns.map((column) => {
							const direction = sort?.key === column.key ? sort.direction : undefined;
							return (
								<th
									key={column.key}
									data-column={column.key}
									scope="col"
									className={cellClass(column, false) || undefined}
									style={column.width ? { inlineSize: column.width } : undefined}
									aria-sort={
										column.sortable
											? direction
												? direction === "asc"
													? "ascending"
													: "descending"
												: "none"
											: undefined
									}
								>
									{column.sortable ? (
										<UiButton
											className="ts-data-table__sort"
											onClick={() =>
												onSortChange?.({ key: column.key, direction: direction === "asc" ? "desc" : "asc" })
											}
										>
											{column.label}
											<SortArrow direction={direction} />
										</UiButton>
									) : (
										column.label
									)}
								</th>
							);
						})}
					</tr>
				</thead>
				<tbody ref={bodyRef}>
					{rows.map((row) => (
						<tr
							key={row.id}
							data-ts-layout-key={row.id}
							tabIndex={onRowSelect ? 0 : undefined}
							aria-selected={onRowSelect ? row.id === selectedId : undefined}
							className={row.id === selectedId ? "is-selected" : undefined}
							onClick={
								onRowSelect
									? (event) => {
											if (!fromControl(event)) onRowSelect(row.id);
										}
									: undefined
							}
							onKeyDown={
								onRowSelect
									? (event) => {
											if (
												event.target === event.currentTarget &&
												(event.key === "Enter" || event.key === " ")
											) {
												event.preventDefault();
												onRowSelect(row.id);
											}
										}
									: undefined
							}
						>
							{columns.map((column) => (
								<td key={column.key} data-column={column.key} className={cellClass(column, true)}>
									{isolateCurrency(row.cells[column.key] ?? "")}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
