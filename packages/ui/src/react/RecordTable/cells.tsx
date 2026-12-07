// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { ReactNode } from "react";
import type { Locale } from "../../schemas/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { Badge } from "../Badge/Badge.js";
import { Checkbox, CheckboxIndicator } from "../Checkbox/Checkbox.js";
import { formatCurrency, formatDate, formatNumber, initialsFor, isEmpty } from "./logic.js";
import type { RecordColumn } from "./types.js";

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

export function DefaultCell<T>({ row, col, locale }: { row: T; col: RecordColumn<T>; locale: Locale }): ReactNode {
	if (col.cell) return <>{col.cell(row)}</>;

	const value = col.accessor(row);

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
