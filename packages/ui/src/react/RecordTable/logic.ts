// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import type { Locale } from "../../schemas/index.js";
import { initialsFor } from "../internal/initials.js";
import type { Aggregate, CellValue, ColumnAlign, ColumnType, InputKind, RecordColumn, SortState } from "./types.js";

export { initialsFor };

export function inputPropsFor(kind: InputKind, columnType?: ColumnType) {
	if (columnType === "date" && kind === "text") {
		return { type: "date" } as const;
	}
	switch (kind) {
		case "email":
			return { type: "email", inputMode: "email" } as const;
		case "tel":
			return { type: "tel", inputMode: "tel" } as const;
		case "url":
			return { type: "url", inputMode: "url" } as const;
		case "numeric":
			return { type: "text", inputMode: "numeric" } as const;
		case "decimal":
			return { type: "text", inputMode: "decimal" } as const;
		default:
			return { type: "text" } as const;
	}
}

export function kindOf(col: { type: ColumnType; inputType?: InputKind }): InputKind {
	if (col.inputType) return col.inputType;
	if (col.type === "url") return "url";
	if (col.type === "number" || col.type === "currency") return "decimal";
	return "text";
}

export function textEditable(type: ColumnType): boolean {
	return type === "text" || type === "number" || type === "currency" || type === "url" || type === "date";
}

export function normalizeNumericInput(raw: string): string {
	return raw
		.trim()
		.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
		.replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
		.replace(/\u066b/g, ".");
}

export function isValidNumericInput(raw: string, kind: InputKind): boolean {
	const normalized = normalizeNumericInput(raw);
	if (normalized === "") return true;
	if (kind === "numeric") {
		return /^[+-]?\d+$/.test(normalized);
	}
	return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(normalized) && Number.isFinite(Number(normalized));
}

export function rawEditorValue(value: CellValue, columnType?: ColumnType, kind: InputKind = "text"): string {
	if (isEmpty(value)) return "";
	if (columnType === "date" && inputPropsFor(kind, columnType).type === "date") {
		if (typeof value !== "string" && typeof value !== "number") return "";
		const date = new Date(parseDateTimestamp(value));
		return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
	}
	return String(value);
}

export function intlLocaleFor(locale: Locale): string {
	return locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
}

export function isNum(type: ColumnType): boolean {
	return type === "number" || type === "currency";
}

export function isEmpty(value: CellValue): boolean {
	return value === null || value === undefined || value === "";
}

export function columnAlign<T>(col: Pick<RecordColumn<T>, "type" | "align">): ColumnAlign {
	if (col.align) return col.align;
	if (isNum(col.type)) return "end";
	if (col.type === "boolean") return "center";
	return "start";
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions): string {
	return new Intl.NumberFormat(intlLocaleFor(locale), options).format(value);
}

export function formatCurrency(value: number, locale: Locale, currency = "SAR"): string {
	return new Intl.NumberFormat(intlLocaleFor(locale), {
		style: "currency",
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(value);
}

export function formatPercent(ratio: number, locale: Locale): string {
	return new Intl.NumberFormat(intlLocaleFor(locale), {
		style: "percent",
		maximumFractionDigits: 0,
	}).format(ratio);
}

export function parseDateTimestamp(value: string | number): number {
	if (typeof value === "number") return value;
	const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
	if (isoDate) {
		return Date.UTC(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]));
	}
	return Date.parse(value);
}

export function formatDate(value: string | number, locale: Locale): string {
	const ts = parseDateTimestamp(value);
	if (Number.isNaN(ts)) return String(value);
	return new Intl.DateTimeFormat(intlLocaleFor(locale), {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(ts));
}

export function nextSortState(current: SortState, columnId: string): SortState {
	if (!current || current.columnId !== columnId) {
		return { columnId, direction: "asc" };
	}
	if (current.direction === "asc") {
		return { columnId, direction: "desc" };
	}
	return null;
}

export function sortRows<T>(rows: T[], col: RecordColumn<T>, direction: "asc" | "desc", locale: Locale): T[] {
	const sign = direction === "asc" ? 1 : -1;
	const intl = intlLocaleFor(locale);
	return [...rows].sort((a, b) => {
		const va = col.accessor(a);
		const vb = col.accessor(b);
		const emptyA = isEmpty(va);
		const emptyB = isEmpty(vb);
		if (emptyA && emptyB) return 0;
		if (emptyA) return 1;
		if (emptyB) return -1;

		if (isNum(col.type)) {
			const na = typeof va === "number" ? va : Number(va);
			const nb = typeof vb === "number" ? vb : Number(vb);
			if (!Number.isNaN(na) && !Number.isNaN(nb)) {
				return (na - nb) * sign;
			}
		}

		if (
			col.type === "date" &&
			(typeof va === "string" || typeof va === "number") &&
			(typeof vb === "string" || typeof vb === "number")
		) {
			const ta = parseDateTimestamp(va);
			const tb = parseDateTimestamp(vb);
			if (!Number.isNaN(ta) && !Number.isNaN(tb)) {
				return (ta - tb) * sign;
			}
		}

		if (col.type === "boolean") {
			return (Number(va === true) - Number(vb === true)) * sign;
		}

		return String(va).localeCompare(String(vb), intl) * sign;
	});
}

export function aggregateLabels(locale: Locale): Record<Aggregate, string> {
	if (locale === "ar") {
		return {
			none: "بلا",
			count: "العدد",
			empty: "عدد الفارغة",
			filled: "عدد الممتلئة",
			percentFilled: "نسبة الامتلاء",
			sum: "المجموع",
			avg: "المتوسط",
			min: "الأدنى",
			max: "الأعلى",
		};
	}
	return {
		none: "None",
		count: "Count",
		empty: "Count empty",
		filled: "Count filled",
		percentFilled: "Percent filled",
		sum: "Sum",
		avg: "Average",
		min: "Min",
		max: "Max",
	};
}

export function aggregateShortLabels(locale: Locale): Record<Aggregate, string> {
	if (locale === "ar") {
		return {
			none: "بلا",
			count: "العدد",
			empty: "فارغ",
			filled: "ممتلئ",
			percentFilled: "مكتمل",
			sum: "المجموع",
			avg: "المتوسط",
			min: "الأدنى",
			max: "الأعلى",
		};
	}
	return {
		none: "None",
		count: "Count",
		empty: "Empty",
		filled: "Filled",
		percentFilled: "Filled",
		sum: "Sum",
		avg: "Avg",
		min: "Min",
		max: "Max",
	};
}

export function computeAggregate<T>(kind: Aggregate, col: RecordColumn<T>, rows: T[], locale: Locale): string | null {
	if (kind === "none") return null;
	const vals = rows.map(col.accessor);
	const blanks = vals.filter(isEmpty).length;
	const formatNumeric = (n: number) => {
		if (col.format) return col.format(n);
		if (col.type === "currency") return formatCurrency(n, locale, col.currency);
		return formatNumber(n, locale, { maximumFractionDigits: 2 });
	};
	const nums = vals.filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
	const calc = (fn: (arr: number[]) => number) => (nums.length ? formatNumeric(fn(nums)) : "—");

	switch (kind) {
		case "count":
			return formatNumber(rows.length, locale);
		case "empty":
			return formatNumber(blanks, locale);
		case "filled":
			return formatNumber(rows.length - blanks, locale);
		case "percentFilled":
			return formatPercent(rows.length ? (rows.length - blanks) / rows.length : 0, locale);
		case "sum":
			return calc((arr) => arr.reduce((sum, x) => sum + x, 0));
		case "avg":
			return calc((arr) => arr.reduce((sum, x) => sum + x, 0) / arr.length);
		case "min":
			return calc((arr) => Math.min(...arr));
		case "max":
			return calc((arr) => Math.max(...arr));
	}
}
