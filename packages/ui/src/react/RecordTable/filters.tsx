"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type ReactElement, useId, useState } from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import { Input } from "../Input/Input.js";
import { createPopoverController, Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover.js";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectTrigger,
	SelectValue,
} from "../Select/Select.js";
import { useRecordTableContext } from "./context.js";
import { useControllableState } from "./hooks.js";
import {
	formatFilterValue,
	formatNumber,
	initialsFor,
	inputPropsFor,
	kindOf,
	operatorLabels,
	operatorsFor,
	parseFilterNumber,
	valuelessOperators,
} from "./logic.js";
import type { ColumnFilter, FilterOperator, RecordColumn, RecordTableFilterBarProps } from "./types.js";

const QUIET_INPUT = {
	autoComplete: "off",
	autoCorrect: "off",
	autoCapitalize: "off",
	spellCheck: false,
} as const;

function FilterIcon({ name, size = 14 }: { name: IconName; size?: number }) {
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

export function FilterEditor<T>({
	columns,
	column: fixedColumn,
	initial,
	locale,
	allowColumnSelect = false,
	onApply,
}: {
	columns?: RecordColumn<T>[];
	column: RecordColumn<T>;
	initial?: Pick<ColumnFilter, "operator" | "value">;
	locale: Locale;
	allowColumnSelect?: boolean;
	onApply: (columnId: string, op: FilterOperator, value: string) => void;
}): ReactElement {
	const ar = locale === "ar";
	const labels = operatorLabels(locale);
	const [selectedColId, setSelectedColId] = useState(fixedColumn.id);
	const col = (allowColumnSelect ? columns?.find((c) => c.id === selectedColId) : undefined) ?? fixedColumn;
	const ops = operatorsFor(col.type);
	const [op, setOp] = useState<FilterOperator>(() => {
		if (initial?.operator && ops.includes(initial.operator)) return initial.operator;
		return ops[0] ?? "contains";
	});
	const [value, setValue] = useState(initial?.value ?? "");
	const [checked, setChecked] = useState(false);

	const needsValue = !valuelessOperators.has(op);
	const numericOp = op === "eq" || op === "gt" || op === "lt";
	const dateOp = col.type === "date" && (op === "is" || op === "before" || op === "after");
	const hasOptions = Boolean(col.options && (col.type === "tag" || col.type === "person"));

	const invalid =
		needsValue &&
		((numericOp && (value.trim() === "" || Number.isNaN(parseFilterNumber(value)))) ||
			(dateOp && value.trim() === "") ||
			(hasOptions && value.trim() === ""));
	const showError = checked && invalid;

	const handleColumnChange = (nextId: string | null) => {
		if (!nextId || !columns) return;
		const nextCol = columns.find((c) => c.id === nextId);
		if (!nextCol) return;
		setSelectedColId(nextId);
		const nextOps = operatorsFor(nextCol.type);
		setOp(nextOps[0] ?? "contains");
		setValue("");
		setChecked(false);
	};

	const errorText = numericOp
		? ar
			? "أدخل رقمًا صحيحًا"
			: "Enter a valid number"
		: dateOp
			? ar
				? "اختر تاريخًا"
				: "Choose a date"
			: ar
				? "اختر قيمة"
				: "Choose a value";

	const selectedOpt = hasOptions ? col.options?.find((o) => o.value === value) : undefined;

	return (
		<form
			className="ts-rt-filter-form"
			data-slot="record-table-filter-editor"
			noValidate
			onSubmit={(e) => {
				e.preventDefault();
				setChecked(true);
				if (invalid) return;
				onApply(col.id, op, needsValue ? value : "");
			}}
		>
			{allowColumnSelect && columns && columns.length > 0 ? (
				<div className="ts-rt-filter-form__row">
					<span className="ts-rt-filter-form__label">{ar ? "العمود" : "Column"}</span>
					<Select value={col.id} onValueChange={handleColumnChange}>
						<SelectTrigger aria-label={ar ? "العمود" : "Column"} className="ts-rt-filter-select">
							<SelectValue>{col.header}</SelectValue>
							<FilterIcon name="chevron" size={12} />
						</SelectTrigger>
						<SelectContent sideOffset={4}>
							{columns.map((c) => (
								<SelectItem key={c.id} value={c.id}>
									<span>{c.header}</span>
									<SelectItemIndicator />
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			) : (
				<span className="ts-rt-filter-form__heading">{col.header}</span>
			)}

			<div className="ts-rt-filter-form__row">
				<span className="ts-rt-filter-form__label">{ar ? "الشرط" : "Condition"}</span>
				<Select
					value={op}
					onValueChange={(next) => {
						if (next) {
							setOp(next as FilterOperator);
							setChecked(false);
						}
					}}
				>
					<SelectTrigger
						aria-label={ar ? `الشرط لـ ${col.header}` : `Operator for ${col.header}`}
						className="ts-rt-filter-select"
					>
						<SelectValue>{labels[op]}</SelectValue>
						<FilterIcon name="chevron" size={12} />
					</SelectTrigger>
					<SelectContent sideOffset={4}>
						{ops.map((o) => (
							<SelectItem key={o} value={o}>
								<span>{labels[o]}</span>
								<SelectItemIndicator />
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{needsValue &&
				(hasOptions && col.options ? (
					<div className="ts-rt-filter-form__row">
						<span className="ts-rt-filter-form__label">{ar ? "القيمة" : "Value"}</span>
						<Select
							value={value || null}
							onValueChange={(next) => {
								if (next !== null) {
									setValue(next);
									setChecked(false);
								}
							}}
						>
							<SelectTrigger
								aria-label={ar ? `القيمة لـ ${col.header}` : `Value for ${col.header}`}
								className="ts-rt-filter-select"
							>
								<SelectValue>
									{selectedOpt ? (
										col.type === "person" ? (
											<span className="ts-rt-person">
												<Avatar
													size="sm"
													initials={initialsFor(selectedOpt.label ?? selectedOpt.value)}
													aria-hidden="true"
													className="ts-rt-person__avatar"
												/>
												<span className="ts-rt-trunc">{selectedOpt.label ?? selectedOpt.value}</span>
											</span>
										) : (
											<Badge tone={selectedOpt.tone ?? "default"}>
												{selectedOpt.label ?? selectedOpt.value}
											</Badge>
										)
									) : (
										<span className="ts-rt-filter-placeholder">{ar ? "اختر قيمة" : "Choose value"}</span>
									)}
								</SelectValue>
								<FilterIcon name="chevron" size={12} />
							</SelectTrigger>
							<SelectContent sideOffset={4}>
								{col.options.map((opt) => {
									const optLabel = opt.label ?? opt.value;
									return (
										<SelectItem key={opt.value} value={opt.value}>
											{col.type === "person" ? (
												<span className="ts-rt-person">
													<Avatar
														size="sm"
														initials={initialsFor(optLabel)}
														aria-hidden="true"
														className="ts-rt-person__avatar"
													/>
													<span className="ts-rt-trunc">{optLabel}</span>
												</span>
											) : (
												<Badge tone={opt.tone ?? "default"}>{optLabel}</Badge>
											)}
											<SelectItemIndicator />
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
						{showError && <p className="ts-rt-filter-form__error">{errorText}</p>}
					</div>
				) : (
					<Field invalid={showError} className="ts-rt-filter-field">
						<FieldLabel className="ts-rt-sr">
							{ar ? `القيمة لـ ${col.header}` : `Value for ${col.header}`}
						</FieldLabel>
						<Input
							variant="soft"
							value={value}
							{...inputPropsFor(numericOp ? "decimal" : kindOf(col), col.type)}
							{...QUIET_INPUT}
							enterKeyHint="done"
							placeholder={numericOp ? (ar ? "مثال: ١٠٠" : "For example 100") : ar ? "القيمة" : "Value"}
							onChange={(e) => {
								setValue(e.target.value);
								if (checked) setChecked(false);
							}}
							onBlur={() => {
								if (value.trim()) setChecked(true);
							}}
						/>
						{showError && <FieldError match>{errorText}</FieldError>}
					</Field>
				))}

			<div className="ts-rt-filter-form__actions">
				<Button type="submit" variant="solid" size="sm">
					{ar ? "تطبيق التصفية" : "Apply filter"}
				</Button>
			</div>
		</form>
	);
}

export function FilterChipsBar<T>({
	filters,
	columns,
	locale,
	className,
	onEdit,
	onAdd,
	onRemove,
	onClear,
}: {
	filters: ColumnFilter[];
	columns: RecordColumn<T>[];
	locale: Locale;
	className?: string;
	onEdit: (filter: ColumnFilter, anchor: HTMLElement) => void;
	onAdd: (anchor: HTMLElement) => void;
	onRemove: (id: string) => void;
	onClear: () => void;
}): ReactElement | null {
	if (filters.length === 0) return null;
	const ar = locale === "ar";
	const labels = operatorLabels(locale);

	return (
		<section
			className={["ts-rt-filterbar", className].filter(Boolean).join(" ")}
			data-slot="record-table-filter-bar"
			aria-label={ar ? "التصفيات النشطة" : "Active filters"}
		>
			{filters.map((f) => {
				const col = columns.find((c) => c.id === f.columnId);
				if (!col) return null;
				const val = formatFilterValue(col, f, locale);
				return (
					<span key={f.id} className="ts-rt-filter-chip" data-slot="record-table-filter-chip">
						<button type="button" className="ts-rt-filter-chip__edit" onClick={(e) => onEdit(f, e.currentTarget)}>
							<strong>{col.header}</strong>
							<span>{labels[f.operator]}</span>
							{val && <strong>{val}</strong>}
						</button>
						<button
							type="button"
							className="ts-rt-filter-chip__remove"
							aria-label={ar ? `إزالة تصفية ${col.header}` : `Remove filter ${col.header}`}
							onClick={() => onRemove(f.id)}
						>
							<FilterIcon name="close" size={11} />
						</button>
					</span>
				);
			})}
			<Button variant="ghost" size="sm" className="ts-rt-filterbar__add" onClick={(e) => onAdd(e.currentTarget)}>
				<FilterIcon name="plus" size={12} />
				<span>{ar ? "إضافة تصفية" : "Add filter"}</span>
			</Button>
			<Button variant="ghost" size="sm" className="ts-rt-filterbar__clear" onClick={onClear}>
				{ar ? "مسح" : "Clear"}
			</Button>
		</section>
	);
}

export function RecordTableFilterBar<T = unknown>({
	columns: columnsProp,
	filters: filtersProp,
	defaultFilters = [],
	onFiltersChange,
	locale: localeProp,
	mode = "button",
	className,
}: RecordTableFilterBarProps<T>): ReactElement | null {
	const ctx = useRecordTableContext<T>();
	const columns = columnsProp ?? ctx?.columns ?? [];
	const locale = localeProp ?? ctx?.locale ?? "en";
	const ar = locale === "ar";
	const idBase = useId();
	const [counter, setCounter] = useState(1);

	const [localFilters, setLocalFilters] = useControllableState<ColumnFilter[]>({
		value: filtersProp,
		defaultValue: defaultFilters,
		onChange: onFiltersChange,
	});
	const filters = filtersProp !== undefined || !ctx ? localFilters : ctx.filters;
	const setFilters = filtersProp !== undefined || !ctx ? setLocalFilters : ctx.setFilters;

	const [open, setOpen] = useState(false);
	const [barPop] = useState(() =>
		createPopoverController<{ columnId: string; filterId?: string; allowSelect?: boolean }>(),
	);

	const applyFilter = (columnId: string, operator: FilterOperator, value: string, filterId?: string) => {
		if (filterId) {
			setFilters((prev) => prev.map((f) => (f.id === filterId ? { ...f, columnId, operator, value } : f)));
		} else {
			const nextId = `${idBase}-f-${counter}`;
			setCounter((n) => n + 1);
			setFilters((prev) => [...prev, { id: nextId, columnId, operator, value }]);
		}
	};

	if (columns.length === 0) return null;

	if (mode === "bar") {
		return (
			<>
				<FilterChipsBar
					filters={filters}
					columns={columns}
					locale={locale}
					className={className}
					onEdit={(filter, anchor) => {
						void barPop.open({ payload: { columnId: filter.columnId, filterId: filter.id }, anchor });
					}}
					onAdd={(anchor) => {
						const firstCol = columns[0];
						if (!firstCol) return;
						void barPop.open({ payload: { columnId: firstCol.id, allowSelect: true }, anchor });
					}}
					onRemove={(id) => setFilters((prev) => prev.filter((f) => f.id !== id))}
					onClear={() => setFilters([])}
				/>
				<Popover controller={barPop}>
					<PopoverContent<{ columnId: string; filterId?: string; allowSelect?: boolean }>
						align="start"
						sideOffset={6}
						className="ts-rt-filter-pop"
					>
						{({ payload }) => {
							if (!payload) return null;
							const col = columns.find((c) => c.id === payload.columnId) ?? columns[0];
							if (!col) return null;
							const existing = payload.filterId ? filters.find((f) => f.id === payload.filterId) : undefined;
							return (
								<FilterEditor
									key={`${col.id}-${payload.filterId ?? "new"}`}
									columns={columns}
									column={col}
									initial={existing}
									locale={locale}
									allowColumnSelect={payload.allowSelect}
									onApply={(columnId, op, val) => {
										applyFilter(columnId, op, val, payload.filterId);
										barPop.close();
									}}
								/>
							);
						}}
					</PopoverContent>
				</Popover>
			</>
		);
	}

	const firstCol = columns[0]!;
	const countText = filters.length > 0 ? formatNumber(filters.length, locale) : null;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={(triggerProps) => (
					<Button
						{...triggerProps}
						variant="soft"
						size="sm"
						className={["ts-rt-toolbar__btn", className].filter(Boolean).join(" ")}
						data-slot="record-table-filter-button"
					>
						<FilterIcon name="classify" size={14} />
						<span>{ar ? "تصفية" : "Filter"}</span>
						{countText && (
							<span className="ts-rt-toolbar__badge" data-slot="record-table-filter-count">
								{countText}
							</span>
						)}
					</Button>
				)}
			/>
			<PopoverContent align="end" sideOffset={6} className="ts-rt-filter-pop">
				<FilterEditor
					key={open ? `open-${counter}` : "closed"}
					columns={columns}
					column={firstCol}
					locale={locale}
					allowColumnSelect
					onApply={(columnId, op, val) => {
						applyFilter(columnId, op, val);
						setOpen(false);
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}
