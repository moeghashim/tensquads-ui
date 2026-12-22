"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type ReactNode, useState } from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { Badge } from "../Badge/Badge.js";
import { Checkbox, CheckboxIndicator } from "../Checkbox/Checkbox.js";
import { isolateCurrency } from "../internal/currency.js";
import { Skeleton } from "../Skeleton/Skeleton.js";
import {
	firstLetterFor,
	formatCurrency,
	formatCurrencyAmount,
	formatDate,
	formatNumber,
	initialsFor,
	isEmpty,
} from "./logic.js";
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

export function CellThumbnail({ src, fallback }: { src?: string | null; fallback: string }): ReactNode {
	const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
	const validSrc = src && src !== brokenSrc ? src : null;
	return (
		<span className="ts-rt-thumb" data-slot="record-table-thumbnail" aria-hidden="true">
			{validSrc ? (
				<img
					src={validSrc}
					alt=""
					className="ts-rt-thumb__img"
					onError={() => {
						setBrokenSrc(validSrc);
					}}
				/>
			) : (
				<span className="ts-rt-thumb__letter">{fallback}</span>
			)}
		</span>
	);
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
		if (col.type === "currency") {
			return col.currencyInHeader
				? formatCurrencyAmount(value, locale)
				: formatCurrency(value, locale, col.currency);
		}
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
	hideThumbnail = false,
	onRetry,
}: {
	row: T;
	col: RecordColumn<T>;
	locale: Locale;
	rowLabel?: string;
	hideThumbnail?: boolean;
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
			<span className="ts-rt-bool" data-checked={checked ? "" : undefined}>
				{checked && (
					<span className="ts-rt-bool__mark" data-slot="record-table-bool-mark" aria-hidden="true">
						<CellIcon name="check" size={14} />
					</span>
				)}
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

	const wrapThumb = (content: ReactNode) => {
		if (!col.thumbnail || hideThumbnail) return content;
		const src = typeof col.thumbnail === "function" ? col.thumbnail(row) : null;
		const fallback = firstLetterFor(formatCellText(row, col, locale) || raw);
		return (
			<span className="ts-rt-with-thumb">
				<CellThumbnail src={src} fallback={fallback} />
				{content}
			</span>
		);
	};

	switch (col.type) {
		case "url":
			return wrapThumb(
				<span className="ts-rt-url" title={raw}>
					<span className="ts-rt-trunc">{raw}</span>
				</span>,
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
			const label = opt?.label ?? raw;
			const tone = opt?.tone ?? "default";
			if (col.status) {
				return <Badge tone={tone}>{label}</Badge>;
			}
			return (
				<span className="ts-rt-trunc ts-rt-tag-text" data-tone={tone !== "default" ? tone : undefined}>
					{label}
				</span>
			);
		}
		case "number": {
			const text = typeof value === "number" ? (col.format ? col.format(value) : formatNumber(value, locale)) : raw;
			return <span className="ts-rt-trunc ts-rt-num">{isolateCurrency(text)}</span>;
		}
		case "currency": {
			const text =
				typeof value === "number"
					? col.format
						? col.format(value)
						: col.currencyInHeader
							? formatCurrencyAmount(value, locale)
							: formatCurrency(value, locale, col.currency)
					: raw;
			return <span className="ts-rt-trunc ts-rt-num">{isolateCurrency(text)}</span>;
		}
		case "date": {
			const text = typeof value === "string" || typeof value === "number" ? formatDate(value, locale) : raw;
			return <span className="ts-rt-trunc ts-rt-muted">{text}</span>;
		}
		default:
			return wrapThumb(
				<span className="ts-rt-trunc" title={raw}>
					{isolateCurrency(raw)}
				</span>,
			);
	}
}
