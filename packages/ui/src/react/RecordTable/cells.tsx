// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { ReactNode } from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { Badge } from "../Badge/Badge.js";
import { Checkbox, CheckboxIndicator } from "../Checkbox/Checkbox.js";
import { Skeleton } from "../Skeleton/Skeleton.js";
import { formatCurrency, formatDate, formatNumber, initialsFor, isEmpty } from "./logic.js";
import type { AgentCellState, RecordColumn } from "./types.js";

function CellIcon({ name, size = 12 }: { name: IconName; size?: number }) {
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

export function resolveAgentState<T>(row: T, col: RecordColumn<T>): AgentCellState {
	if (col.agentState) return col.agentState(row);
	return isEmpty(col.accessor(row)) ? "queued" : "done";
}

export function agentStateLabel(state: AgentCellState, locale: Locale): string {
	if (locale === "ar") {
		switch (state) {
			case "running":
				return "قيد العمل";
			case "queued":
				return "في الانتظار";
			case "failed":
				return "فشل";
			case "done":
				return "تم";
		}
	}
	switch (state) {
		case "running":
			return "Running";
		case "queued":
			return "Queued";
		case "failed":
			return "Failed";
		case "done":
			return "Done";
	}
}

export function formatCellText<T>(row: T, col: RecordColumn<T>, locale: Locale): string {
	const value = col.accessor(row);
	if (isEmpty(value)) return "";
	if (col.type === "boolean") {
		if (locale === "ar") return value === true ? "نعم" : "لا";
		return value === true ? "True" : "False";
	}
	if (typeof value === "number") {
		if (col.format) return col.format(value);
		if (col.type === "currency") return formatCurrency(value, locale, col.currency);
		if (col.type === "date") return formatDate(value, locale);
		return formatNumber(value, locale);
	}
	if (col.type === "date" && typeof value === "string") {
		return formatDate(value, locale);
	}
	if (col.type === "tag" || col.type === "person") {
		const raw = String(value);
		const opt = col.options?.find((o) => o.value === raw);
		return opt?.label ?? raw;
	}
	return String(value);
}

export function DefaultCell<T>({
	row,
	col,
	locale,
	rowLabel,
	onRetry,
}: {
	row: T;
	col: RecordColumn<T>;
	locale: Locale;
	rowLabel?: string;
	onRetry?: () => void;
}): ReactNode {
	if (col.cell) return <>{col.cell(row)}</>;

	const value = col.accessor(row);

	if (col.type === "agent") {
		const state = resolveAgentState(row, col);
		const ar = locale === "ar";
		if (state === "done") {
			const text = isEmpty(value) ? "" : String(value);
			return (
				<div className="ts-rt-agent-cell" data-agent-state="done">
					<span className="ts-rt-agent-text" dir="auto" title={text}>
						{text}
					</span>
				</div>
			);
		}
		if (state === "running") {
			return (
				<div className="ts-rt-agent-running" data-agent-state="running">
					<Skeleton variant="text" className="ts-rt-agent-skeleton" />
					<span className="ts-rt-agent-state ts-rt-agent-state--running">
						{agentStateLabel("running", locale)}
					</span>
				</div>
			);
		}
		if (state === "failed") {
			const retryAriaLabel = ar
				? rowLabel
					? `إعادة ${col.header} لـ ${rowLabel}`
					: `إعادة ${col.header}`
				: rowLabel
					? `Retry ${col.header} for ${rowLabel}`
					: `Retry ${col.header}`;
			return (
				<div className="ts-rt-agent-cell" data-agent-state="failed">
					<span className="ts-rt-agent-state ts-rt-agent-state--failed">{agentStateLabel("failed", locale)}</span>
					<button
						type="button"
						tabIndex={-1}
						className="ts-rt-retry-btn"
						aria-label={retryAriaLabel}
						onClick={(e) => {
							e.stopPropagation();
							onRetry?.();
						}}
					>
						<CellIcon name="redo" size={12} />
						<span>{ar ? "إعادة" : "Retry"}</span>
					</button>
				</div>
			);
		}
		return (
			<div className="ts-rt-agent-cell" data-agent-state="queued">
				<span className="ts-rt-agent-state ts-rt-agent-state--queued">
					<CellIcon name="clock" size={12} />
					<span>{agentStateLabel("queued", locale)}</span>
				</span>
			</div>
		);
	}

	if (isEmpty(value)) return null;

	if (col.type === "boolean") {
		const checked = value === true;
		const stateLabel = locale === "ar" ? (checked ? "نعم" : "لا") : checked ? "True" : "False";
		return (
			<span className="ts-rt-bool">
				<Checkbox
					className="ts-rt-bool__check"
					checked={checked}
					readOnly
					render={(props) => <button {...props} tabIndex={-1} />}
					aria-label={`${col.header}: ${stateLabel}`}
				>
					<CheckboxIndicator />
				</Checkbox>
			</span>
		);
	}

	const raw = String(value);

	switch (col.type) {
		case "url":
			return (
				<span className="ts-rt-url" title={raw}>
					<span className="ts-rt-trunc">{raw}</span>
				</span>
			);
		case "person": {
			const opt = col.options?.find((o) => o.value === raw);
			const label = opt?.label ?? raw;
			return (
				<span className="ts-rt-person">
					<Avatar size="sm" initials={initialsFor(label)} aria-hidden="true" className="ts-rt-person__avatar" />
					<span className="ts-rt-trunc">{label}</span>
				</span>
			);
		}
		case "tag": {
			const opt = col.options?.find((o) => o.value === raw);
			return <Badge tone={opt?.tone ?? "default"}>{opt?.label ?? raw}</Badge>;
		}
		case "number": {
			const text = typeof value === "number" ? (col.format ? col.format(value) : formatNumber(value, locale)) : raw;
			return <span className="ts-rt-trunc ts-rt-num">{text}</span>;
		}
		case "currency": {
			const text =
				typeof value === "number"
					? col.format
						? col.format(value)
						: formatCurrency(value, locale, col.currency)
					: raw;
			return <span className="ts-rt-trunc ts-rt-num">{text}</span>;
		}
		case "date": {
			const text = typeof value === "string" || typeof value === "number" ? formatDate(value, locale) : raw;
			return <span className="ts-rt-trunc">{text}</span>;
		}
		default:
			return <span className="ts-rt-trunc">{raw}</span>;
	}
}
