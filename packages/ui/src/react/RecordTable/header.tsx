"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { PointerEvent, ReactElement } from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";
import {
	Menu,
	MenuContent,
	MenuGroup,
	MenuGroupLabel,
	MenuItem,
	MenuItemIcon,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuSeparator,
	MenuSub,
	MenuSubContent,
	MenuSubTrigger,
	MenuTrigger,
} from "../Menu/Menu.js";
import { Squadmate } from "../Squadmate/Squadmate.js";
import { aggregateLabels, aggregateOptionsFor, columnAlign, formatCurrencyUnit, formatNumber } from "./logic.js";
import { GridCellPart } from "./parts.js";
import type { Aggregate, RecordColumn, SortState } from "./types.js";

export type HeaderAction = "asc" | "desc" | "filter" | "hide";

function HeaderIcon({ name, size = 14, className }: { name: IconName; size?: number; className?: string }) {
	return (
		<svg
			className={className ?? "ts-rt-icon"}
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

export function HeaderCell<T>({
	tableId,
	column,
	colIndex,
	selectable,
	pinned,
	sort,
	aggregate,
	locale,
	interactive,
	grabbed,
	dragging,
	bindReorder,
	onPointerDown,
	onDirectSort,
	onAction,
	onAggregateChange,
	agentCoverage,
}: {
	tableId: string;
	column: RecordColumn<T>;
	colIndex: number;
	selectable: boolean;
	pinned: boolean;
	sort: SortState;
	aggregate: Aggregate;
	locale: Locale;
	interactive: boolean;
	grabbed: boolean;
	dragging: boolean;
	bindReorder?: (el: HTMLElement | null) => void;
	onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
	onDirectSort: () => void;
	onAction: (action: HeaderAction) => void;
	onAggregateChange: (kind: Aggregate) => void;
	agentCoverage?: { filled: number; total: number };
}): ReactElement {
	const align = columnAlign(column);
	const colSort = sort?.columnId === column.id ? sort.direction : null;
	const ariaSort = colSort === "asc" ? "ascending" : colSort === "desc" ? "descending" : "none";
	const ar = locale === "ar";
	const coverageText = agentCoverage
		? `${formatNumber(agentCoverage.filled, locale)}/${formatNumber(agentCoverage.total, locale)}`
		: null;
	const agentActionBase = column.running
		? ar
			? `إيقاف ${column.header}`
			: `Pause ${column.header}`
		: ar
			? `تشغيل ${column.header}`
			: `Run ${column.header}`;
	const agentActionLabel = coverageText
		? ar
			? `${agentActionBase}، ${coverageText}`
			: `${agentActionBase}, ${coverageText}`
		: agentActionBase;
	const aggLabels = aggregateLabels(locale);
	const aggOpts = aggregateOptionsFor(column.type);
	const currencyUnit =
		column.type === "currency" && column.currencyInHeader
			? formatCurrencyUnit(column.currency ?? "SAR", locale)
			: null;

	const headerLabel = (
		<span className="ts-rt-trunc">
			{column.header}
			{currencyUnit && (
				<span className="ts-rt-th__unit" data-slot="record-table-currency-unit">
					{isolateCurrency(`${ar ? "، " : " · "}${currencyUnit}`)}
				</span>
			)}
		</span>
	);

	const sortIndicator = colSort ? (
		<HeaderIcon name={colSort === "asc" ? "arrowup" : "arrowdown"} size={12} className="ts-rt-th__sort" />
	) : (
		<HeaderIcon name="arrowdown" size={12} className="ts-rt-th__sort ts-rt-th__sort--hint" />
	);

	const thClass = [
		"ts-rt-th",
		pinned && "ts-rt-pin-first",
		!pinned && interactive && "ts-rt-th--movable",
		align === "end" && "ts-rt-th--end",
		align === "center" && "ts-rt-th--center",
	]
		.filter(Boolean)
		.join(" ");

	return (
		<GridCellPart
			id={`${tableId}-header-${column.id}`}
			row={0}
			col={colIndex + (selectable ? 1 : 0)}
			render={({ role: _role, ...props }) => (
				<th
					{...props}
					ref={(el) => {
						if (typeof props.ref === "function") props.ref(el);
						bindReorder?.(el);
					}}
					scope="col"
					data-ts-layout-key={column.id}
					data-grabbed={grabbed ? "" : undefined}
					data-dragging={dragging ? "" : undefined}
				/>
			)}
			data-th={column.id}
			aria-colindex={colIndex + (selectable ? 2 : 1)}
			aria-sort={column.type === "agent" ? undefined : ariaSort}
			className={thClass}
		>
			{column.type === "agent" ? (
				<div
					className="ts-rt-th__agent"
					data-slot="record-table-agent-header"
					onPointerDown={(e) => {
						if (!pinned && interactive && !(e.target instanceof Element && e.target.closest("button"))) {
							onPointerDown?.(e);
						}
					}}
				>
					<span className="ts-rt-th__agent-id">
						{column.squadmate && (
							<span className="ts-rt-th__agent-mate" aria-hidden="true">
								<Squadmate
									agent={column.squadmate}
									state={column.running ? "running" : "idle"}
									size={20}
									locale={locale}
								/>
							</span>
						)}
						<span className="ts-rt-th__agent-name" title={column.header}>
							{column.header}
						</span>
					</span>
					<button
						type="button"
						tabIndex={-1}
						className="ts-rt-th__run"
						data-running={column.running ? "" : undefined}
						aria-label={agentActionLabel}
						onClick={(e) => {
							e.stopPropagation();
							if (column.running) column.onPause?.();
							else column.onRun?.();
						}}
					>
						<HeaderIcon name={column.running ? "end" : "play"} size={10} />
						{coverageText ? (
							<span className="ts-rt-th__coverage" data-slot="record-table-agent-coverage">
								{coverageText}
							</span>
						) : (
							<span>{column.running ? (ar ? "إيقاف" : "Pause") : ar ? "تشغيل" : "Run"}</span>
						)}
					</button>
				</div>
			) : !interactive ? (
				<button type="button" className="ts-rt-th__btn" tabIndex={-1} onClick={onDirectSort}>
					{headerLabel}
					{sortIndicator}
				</button>
			) : (
				<Menu
					onAction={(value) => {
						if (value === "asc" || value === "desc" || value === "filter" || value === "hide") {
							onAction(value);
						}
					}}
				>
					<MenuTrigger
						render={(triggerProps) => (
							<button
								{...triggerProps}
								type="button"
								tabIndex={-1}
								className="ts-rt-th__btn"
								onPointerDown={(e) => {
									triggerProps.onPointerDown?.(e);
									if (!pinned) onPointerDown?.(e);
								}}
								onClick={(e) => {
									if (dragging) {
										e.preventDefault();
										return;
									}
									triggerProps.onClick?.(e);
								}}
							>
								{headerLabel}
								{sortIndicator}
							</button>
						)}
					/>
					<MenuContent
						align="start"
						sideOffset={4}
						data-has-icons=""
						aria-label={column.header}
						className="ts-rt-th-menu"
					>
						<MenuGroup>
							<MenuGroupLabel>{column.header}</MenuGroupLabel>
							<MenuItem value="asc" data-has-icon="">
								<MenuItemIcon>
									<HeaderIcon name="arrowup" size={14} />
								</MenuItemIcon>
								<span>{ar ? "ترتيب تصاعدي" : "Sort ascending"}</span>
							</MenuItem>
							<MenuItem value="desc" data-has-icon="">
								<MenuItemIcon>
									<HeaderIcon name="arrowdown" size={14} />
								</MenuItemIcon>
								<span>{ar ? "ترتيب تنازلي" : "Sort descending"}</span>
							</MenuItem>
							<MenuItem value="filter" data-has-icon="">
								<MenuItemIcon>
									<HeaderIcon name="classify" size={14} />
								</MenuItemIcon>
								<span>{ar ? "تصفية" : "Filter"}</span>
							</MenuItem>
							<MenuItem value="hide" data-has-icon="" disabled={pinned}>
								<MenuItemIcon>
									<HeaderIcon name="close" size={14} />
								</MenuItemIcon>
								<span>{ar ? "إخفاء العمود" : "Hide column"}</span>
							</MenuItem>
						</MenuGroup>
						<MenuSeparator />
						<MenuSub>
							<MenuSubTrigger data-has-icon="">
								<MenuItemIcon>
									<HeaderIcon name="chart" size={14} />
								</MenuItemIcon>
								<span>{ar ? "الإجماليات" : "Totals"}</span>
								<span className="ts-rt-menu-chevron" aria-hidden="true">
									<HeaderIcon name="back" size={12} className="ts-rt-icon ts-rt-icon--forward" />
								</span>
							</MenuSubTrigger>
							<MenuSubContent className="ts-rt-menu-sub" aria-label={ar ? "الإجماليات" : "Totals"}>
								<MenuRadioGroup
									name="totals"
									value={aggregate}
									onValueChange={(next) => onAggregateChange(next as Aggregate)}
								>
									{aggOpts.map((opt) => (
										<MenuRadioItem key={opt} value={opt} closeOnSelect>
											<MenuItemIndicator>
												<HeaderIcon name="check" size={12} />
											</MenuItemIndicator>
											<span>{aggLabels[opt]}</span>
										</MenuRadioItem>
									))}
								</MenuRadioGroup>
							</MenuSubContent>
						</MenuSub>
					</MenuContent>
				</Menu>
			)}
		</GridCellPart>
	);
}
