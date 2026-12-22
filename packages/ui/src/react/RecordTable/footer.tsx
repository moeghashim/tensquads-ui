"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type ReactElement, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";
import {
	Menu,
	MenuContent,
	MenuGroupLabel,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuTrigger,
} from "../Menu/Menu.js";
import { aggregateLabels, aggregateOptionsFor, aggregateShortLabels, columnAlign, computeAggregate } from "./logic.js";
import { GridCellPart } from "./parts.js";
import type { Aggregate, RecordColumn } from "./types.js";

function InlineIcon({ name, size = 12 }: { name: keyof typeof ICON_PATHS; size?: number }) {
	return (
		<svg
			className="ts-rt-icon"
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}

function AggregateCell<T>({
	tableId,
	col,
	colIndex,
	rowCount,
	rows,
	kind,
	locale,
	selectable,
	interactive,
	labels,
	shortLabels,
	calculateLabel,
	onChange,
}: {
	tableId: string;
	col: RecordColumn<T>;
	colIndex: number;
	rowCount: number;
	rows: T[];
	kind: Aggregate;
	locale: Locale;
	selectable: boolean;
	interactive: boolean;
	labels: Record<Aggregate, string>;
	shortLabels: Record<Aggregate, string>;
	calculateLabel: string;
	onChange: (columnId: string, kind: Aggregate) => void;
}) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);

	const val = computeAggregate(kind, col, rows, locale);
	const align = columnAlign(col);
	const opts = aggregateOptionsFor(col.type);
	const tdClass = [
		"ts-rt-td",
		colIndex === 0 && "ts-rt-pin-first",
		align === "end" && "ts-rt-td--end",
		align === "center" && "ts-rt-td--center",
	]
		.filter(Boolean)
		.join(" ");

	const revealed = hovered || focused || menuOpen;
	const emptyLabel = locale === "ar" ? `حساب الإجمالي لـ ${col.header}` : `Calculate total for ${col.header}`;

	return (
		<GridCellPart
			id={`${tableId}-total-${col.id}`}
			row={rowCount + 1}
			col={colIndex + (selectable ? 1 : 0)}
			aria-colindex={colIndex + (selectable ? 2 : 1)}
			className={tdClass}
			onPointerEnter={() => setHovered(true)}
			onPointerLeave={() => setHovered(false)}
			onFocus={() => setFocused(true)}
			onBlur={(e) => {
				if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
			}}
		>
			{!interactive ? (
				val ? (
					<div className="ts-rt-total">
						<span className="ts-rt-total__label">{shortLabels[kind]}</span>
						<span className="ts-rt-total__val">{isolateCurrency(val)}</span>
					</div>
				) : null
			) : (
				<Menu open={menuOpen} onOpenChange={setMenuOpen}>
					<MenuTrigger
						render={(triggerProps) => (
							<button
								{...triggerProps}
								tabIndex={-1}
								type="button"
								className="ts-rt-calc"
								aria-label={val ? undefined : emptyLabel}
								data-empty={val ? undefined : ""}
								data-revealed={!val && revealed ? "" : undefined}
								data-first={colIndex === 0 ? "" : undefined}
							>
								{val ? (
									<>
										<span className="ts-rt-total__label">{shortLabels[kind]}</span>{" "}
										<span className="ts-rt-total__val">{isolateCurrency(val)}</span>
										<span className="ts-rt-sr">{` (${col.header})`}</span>
									</>
								) : (
									<span className="ts-rt-calc__prompt" aria-hidden="true">
										<span>{calculateLabel}</span>
										<InlineIcon name="chevron" size={12} />
									</span>
								)}
							</button>
						)}
					/>
					<MenuContent side="top" align="start" sideOffset={4}>
						<MenuRadioGroup value={kind} onValueChange={(next) => onChange(col.id, next as Aggregate)}>
							<MenuGroupLabel>
								{`${calculateLabel}${locale === "ar" ? "، " : " · "}${col.header}`}
							</MenuGroupLabel>
							{opts.map((opt) => (
								<MenuRadioItem key={opt} value={opt}>
									<MenuItemIndicator>
										<InlineIcon name="check" size={12} />
									</MenuItemIndicator>
									{labels[opt]}
								</MenuRadioItem>
							))}
						</MenuRadioGroup>
					</MenuContent>
				</Menu>
			)}
		</GridCellPart>
	);
}

export function AggregateRow<T>({
	tableId,
	columns,
	rows,
	aggregates,
	locale,
	selectable,
	interactive = true,
	onChange,
}: {
	tableId: string;
	columns: RecordColumn<T>[];
	rows: T[];
	aggregates: Record<string, Aggregate>;
	locale: Locale;
	selectable: boolean;
	interactive?: boolean;
	onChange: (columnId: string, kind: Aggregate) => void;
}): ReactElement {
	const labels = aggregateLabels(locale);
	const shortLabels = aggregateShortLabels(locale);
	const calculateLabel = locale === "ar" ? "حساب" : "Calculate";

	return (
		<tfoot className="ts-rt-tfoot">
			<tr aria-rowindex={rows.length + 2}>
				{selectable && (
					<GridCellPart
						id={`${tableId}-total-check`}
						row={rows.length + 1}
						col={0}
						aria-colindex={1}
						className="ts-rt-td ts-rt-pin-check"
						aria-label={locale === "ar" ? "الإجماليات" : "Totals"}
					/>
				)}
				{columns.map((col, ci) => {
					const kind: Aggregate = aggregates[col.id] ?? col.aggregate ?? "none";
					return (
						<AggregateCell
							key={col.id}
							tableId={tableId}
							col={col}
							colIndex={ci}
							rowCount={rows.length}
							rows={rows}
							kind={kind}
							locale={locale}
							selectable={selectable}
							interactive={interactive}
							labels={labels}
							shortLabels={shortLabels}
							calculateLabel={calculateLabel}
							onChange={onChange}
						/>
					);
				})}
			</tr>
		</tfoot>
	);
}
