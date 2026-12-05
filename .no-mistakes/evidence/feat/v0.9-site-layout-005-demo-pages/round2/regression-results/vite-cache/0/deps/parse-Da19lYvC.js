//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/date/plain-date.js
var firstDay = toDays(1, 1, 1);
var lastDay = toDays(9999, 12, 31);
function isISODate(value) {
	return typeof value === "string" && dateParts(value) !== void 0;
}
function dateParts(date) {
	const match = date ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null;
	if (!match) return;
	const parts = {
		year: Number(match[1]),
		month: Number(match[2]),
		day: Number(match[3])
	};
	return isRealDate(parts) ? parts : void 0;
}
function isoDate(year, month, day) {
	const parts = {
		year,
		month,
		day
	};
	return isRealDate(parts) ? format(parts) : void 0;
}
function toISODate(value) {
	if (value == null) return;
	if (typeof value === "string") return isISODate(value) ? value : void 0;
	if (value instanceof Date) return Number.isNaN(value.getTime()) ? void 0 : isoDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
	return isoDate(value.year, value.month, value.day);
}
function daysInMonth(year, month) {
	return month === 2 && isLeapYear(year) ? 29 : monthLengths[month - 1] ?? 0;
}
var monthLengths = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
function addDays(date, days) {
	return fromDays(clampDays(daysOf(date) + days));
}
function addMonths(date, months) {
	const { year, month, day } = partsOf(date);
	const index = year * 12 + month - 1 + months;
	const nextYear = Math.floor(index / 12);
	if (nextYear < 1) return format(fromDayNumber(firstDay));
	if (nextYear > 9999) return format(fromDayNumber(lastDay));
	const nextMonth = index - nextYear * 12 + 1;
	return format({
		year: nextYear,
		month: nextMonth,
		day: Math.min(day, daysInMonth(nextYear, nextMonth))
	});
}
function addYears(date, years) {
	return addMonths(date, years * 12);
}
function daysBetween(from, to) {
	return daysOf(to) - daysOf(from);
}
function weekday(date) {
	return ((daysOf(date) + 4) % 7 + 7) % 7;
}
function startOfWeek(date, weekStartsOn = 0) {
	return addDays(date, -((weekday(date) - weekStartsOn + 7) % 7));
}
function endOfWeek(date, weekStartsOn = 0) {
	return addDays(startOfWeek(date, weekStartsOn), 6);
}
function startOfMonth(date) {
	return `${date.slice(0, 8)}01`;
}
function endOfMonth(date) {
	const { year, month } = partsOf(date);
	return format({
		year,
		month,
		day: daysInMonth(year, month)
	});
}
function isSameMonth(a, b) {
	return a.slice(0, 7) === b.slice(0, 7);
}
function clampDate(date, min, max) {
	if (min && date < min) return min;
	if (max && date > max) return max;
	return date;
}
function monthGrid(month, options = {}) {
	const first = startOfMonth(month);
	const start = daysOf(startOfWeek(first, options.weekStartsOn ?? 0));
	const end = daysOf(endOfMonth(first));
	const count = options.fixedWeeks === false ? Math.ceil((end - start + 1) / 7) : 6;
	const weeks = [];
	for (let row = 0; row < count; row++) {
		const week = [];
		for (let column = 0; column < 7; column++) week.push(fromDays(clampDays(start + row * 7 + column)));
		weeks.push(week);
	}
	return weeks;
}
function toDays(year, month, day) {
	const shifted = month <= 2 ? year - 1 : year;
	const era = Math.floor(shifted / 400);
	const yearOfEra = shifted - era * 400;
	const dayOfYear = Math.floor((153 * ((month + 9) % 12) + 2) / 5) + day - 1;
	const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
	return era * 146097 + dayOfEra - 719468;
}
function fromDayNumber(days) {
	const shifted = days + 719468;
	const era = Math.floor(shifted / 146097);
	const dayOfEra = shifted - era * 146097;
	const yearOfEra = Math.floor((dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) / 365);
	const dayOfYear = dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
	const shiftedMonth = Math.floor((5 * dayOfYear + 2) / 153);
	const month = shiftedMonth < 10 ? shiftedMonth + 3 : shiftedMonth - 9;
	const day = dayOfYear - Math.floor((153 * shiftedMonth + 2) / 5) + 1;
	return {
		year: yearOfEra + era * 400 + (month <= 2 ? 1 : 0),
		month,
		day
	};
}
var fromDays = (days) => format(fromDayNumber(days));
var clampDays = (days) => Math.min(Math.max(days, firstDay), lastDay);
function partsOf(date) {
	const parts = dateParts(date);
	if (!parts) throw new RangeError(`"${date}" is not an ISO date (YYYY-MM-DD).`);
	return parts;
}
function daysOf(date) {
	const { year, month, day } = partsOf(date);
	return toDays(year, month, day);
}
var isLeapYear = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
function isRealDate({ year, month, day }) {
	return Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day) && year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}
var pad = (value, length) => String(value).padStart(length, "0");
function format({ year, month, day }) {
	return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/date/format.js
var gregorianMonths = /* @__PURE__ */ new Set([
	"gregory",
	"iso8601",
	"buddhist",
	"japanese",
	"roc"
]);
var formatters = /* @__PURE__ */ new Map();
function dateFormatter(locale, options = {}) {
	const key = `${locale ?? ""}|${JSON.stringify(options)}`;
	let formatter = formatters.get(key);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat(locale, {
			...options,
			timeZone: "UTC"
		});
		if (!gregorianMonths.has(formatter.resolvedOptions().calendar)) formatter = new Intl.DateTimeFormat(locale, {
			...options,
			calendar: "gregory",
			timeZone: "UTC"
		});
		formatters.set(key, formatter);
	}
	return formatter;
}
function utc(date) {
	const parts = dateParts(date);
	if (!parts) throw new RangeError(`"${date}" is not an ISO date (YYYY-MM-DD).`);
	const time = /* @__PURE__ */ new Date(0);
	time.setUTCFullYear(parts.year, parts.month - 1, parts.day);
	return time;
}
function formatDate(date, locale, options = longDate) {
	return dateFormatter(locale, options).format(utc(date));
}
function formatDateRange(start, end, locale, options = mediumDate) {
	return dateFormatter(locale, options).formatRange(utc(start), utc(end)).replace(thinSpaces, " ");
}
function formatDateToParts(date, locale, options = longDate) {
	return dateFormatter(locale, options).formatToParts(utc(date));
}
function monthNames(locale, width = "long") {
	const formatter = dateFormatter(locale, { month: width });
	return Array.from({ length: 12 }, (_, index) => formatter.format(Date.UTC(2026, index, 1)));
}
function weekdayNames(locale, width = "short", weekStartsOn = 0) {
	const formatter = dateFormatter(locale, { weekday: width });
	return Array.from({ length: 7 }, (_, index) => formatter.format(Date.UTC(2026, 0, 4 + (weekStartsOn + index) % 7)));
}
function todayDate(timeZone) {
	const parts = todayFormatter(timeZone).formatToParts(Date.now());
	const read = (type) => parts.find((part) => part.type === type).value;
	return `${read("year").padStart(4, "0")}-${read("month")}-${read("day")}`;
}
var todayFormatters = /* @__PURE__ */ new Map();
function todayFormatter(timeZone) {
	const key = timeZone ?? "";
	let formatter = todayFormatters.get(key);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
			timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		});
		todayFormatters.set(key, formatter);
	}
	return formatter;
}
var longDate = {
	weekday: "long",
	year: "numeric",
	month: "long",
	day: "numeric"
};
var mediumDate = {
	year: "numeric",
	month: "short",
	day: "numeric"
};
var thinSpaces = /[\u2009\u202F]/g;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/date/parse.js
var directionMarks = /[‎‏؜]/g;
var fieldLetters = {
	year: "Y",
	month: "M",
	day: "D"
};
var numericDate = {
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
};
var patterns = /* @__PURE__ */ new Map();
function datePattern(locale) {
	const key = locale ?? "";
	let pattern = patterns.get(key);
	if (!pattern) patterns.set(key, pattern = readPattern(locale));
	return pattern;
}
function readPattern(locale) {
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const parts = dateFormatter(locale, numericDate).formatToParts(Date.UTC(year, 11, 31));
	const names = fieldNames(locale);
	const fields = [];
	let separator = "";
	let placeholder = "";
	for (const part of parts) {
		const value = part.value.replace(directionMarks, "");
		if (part.type === "year" || part.type === "month" || part.type === "day") {
			fields.push(part.type);
			placeholder += names[part.type].repeat(part.type === "year" ? 4 : 2);
		} else {
			if (fields.length === 1 && !separator) separator = value;
			placeholder += value;
		}
	}
	const example = parts.map((part) => part.value.replace(directionMarks, "")).join("");
	return {
		fields,
		separator,
		placeholder,
		example
	};
}
function fieldNames(locale) {
	try {
		const names = new Intl.DisplayNames(locale, { type: "dateTimeField" });
		const letter = (field) => {
			const first = names.of(field)?.[0]?.toLocaleUpperCase(locale);
			return first && first !== first.toLocaleLowerCase(locale) ? first : fieldLetters[field];
		};
		return {
			year: letter("year"),
			month: letter("month"),
			day: letter("day")
		};
	} catch {
		return fieldLetters;
	}
}
function parseDate(text, locale, options = {}) {
	const normalized = toLatinDigits(text.replace(directionMarks, "").trim(), locale);
	if (!normalized) return;
	const { fields, separator } = datePattern(locale);
	if (!(separator === "-" && fields[0] === "year" && fields[1] !== "month") && dateParts(normalized)) return normalized;
	const referenceYear = Number((options.referenceDate ?? "").slice(0, 4)) || (/* @__PURE__ */ new Date()).getFullYear();
	let namedMonth;
	let words = normalized.toLocaleLowerCase(locale);
	for (const [name, month] of months(locale).spaced) {
		const at = wordIndex(words, name);
		if (at >= 0) {
			namedMonth = month;
			words = `${words.slice(0, at)} ${words.slice(at + name.length)}`;
			break;
		}
	}
	const numbers = [];
	for (const token of words.match(/\p{N}+|[\p{L}\p{M}]+/gu) ?? []) {
		if (/^\d+$/.test(token)) {
			numbers.push(token);
			continue;
		}
		const month = monthFromName(token, locale);
		if (month !== void 0 && namedMonth === void 0) namedMonth = month;
		else if (!isPatternWord(token, locale)) return;
	}
	const values = {};
	if (namedMonth !== void 0) {
		if (numbers.length > 2 || numbers.length === 0) return;
		const orders = numbers.length === 1 ? [["day"]] : [namedOrder(locale), fields];
		for (const order of orders) {
			const named = { month: String(namedMonth) };
			order.filter((field) => field !== "month").forEach((field, index) => named[field] = numbers[index]);
			const date = dateOf(named, locale, referenceYear);
			if (date) return date;
		}
		return;
	} else if (numbers.length === 1) {
		const digits = numbers[0];
		if (digits.length !== 8 && digits.length !== 6) return;
		const yearLength = digits.length - 4;
		let offset = 0;
		for (const field of fields) {
			const length = field === "year" ? yearLength : 2;
			values[field] = digits.slice(offset, offset += length);
		}
	} else if (numbers.length === 2 || numbers.length === 3) {
		const short = shortPattern(locale);
		const all = normalized.match(/\d(\D+)\d/)?.[1]?.trim() === short.separator && short.separator !== separator.trim() ? short.fields : fields;
		(numbers.length === 3 ? all : all.filter((field) => field !== "year")).forEach((field, index) => values[field] = numbers[index]);
	} else return;
	return dateOf(values, locale, referenceYear);
}
function dateOf(values, locale, referenceYear) {
	const offset = yearOffset(locale);
	return isoDate(values.year === void 0 ? referenceYear : fullYear(values.year, referenceYear + offset) - offset, Number(values.month), Number(values.day));
}
var yearOffsets = /* @__PURE__ */ new Map();
function yearOffset(locale) {
	const key = locale ?? "";
	let offset = yearOffsets.get(key);
	if (offset === void 0) yearOffsets.set(key, offset = readYearOffset(locale));
	return offset;
}
function readYearOffset(locale) {
	const formatter = dateFormatter(locale, numericDate);
	const parts = formatter.formatToParts(Date.UTC(2026, 11, 31));
	const year = Number(toLatinDigits(parts.find((part) => part.type === "year")?.value ?? "", locale));
	if (!year || formatter.resolvedOptions().calendar === "japanese") return 0;
	return year - 2026;
}
function fullYear(text, referenceYear) {
	const year = Number(text);
	if (text.length > 2) return year;
	const century = Math.floor((referenceYear + 20) / 100) * 100;
	return century + year > referenceYear + 20 ? century - 100 + year : century + year;
}
var fieldOrders = /* @__PURE__ */ new Map();
function fieldOrdersOf(locale) {
	const key = locale ?? "";
	let orders = fieldOrders.get(key);
	if (!orders) {
		const fieldsOf = (options) => dateFormatter(locale, options).formatToParts(Date.UTC(2026, 9, 16)).filter((part) => [
			"year",
			"month",
			"day"
		].includes(part.type));
		const shortParts = dateFormatter(locale, { dateStyle: "short" }).formatToParts(Date.UTC(2026, 9, 16));
		const firstField = shortParts.findIndex((part) => [
			"year",
			"month",
			"day"
		].includes(part.type));
		orders = {
			named: fieldsOf({
				year: "numeric",
				month: "long",
				day: "numeric"
			}).map((part) => part.type),
			short: {
				...datePattern(locale),
				fields: fieldsOf({ dateStyle: "short" }).map((part) => part.type),
				separator: shortParts[firstField + 1]?.value.replace(directionMarks, "").trim() ?? ""
			}
		};
		fieldOrders.set(key, orders);
	}
	return orders;
}
var namedOrder = (locale) => fieldOrdersOf(locale).named;
var shortPattern = (locale) => fieldOrdersOf(locale).short;
function wordIndex(text, name) {
	for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + 1)) {
		const after = text[at + name.length] ?? "";
		if (!/[\p{L}\p{M}\p{N}]/u.test(after) && !/[\p{L}\p{M}]/u.test(text[at - 1] ?? "")) return at;
	}
	return -1;
}
var monthLookups = /* @__PURE__ */ new Map();
function months(locale) {
	const key = locale ?? "";
	let found = monthLookups.get(key);
	if (!found) {
		const lookup = monthLookup(locale);
		const spaced = [...lookup].filter(([name]) => /\p{L}/u.test(name) && /[^\p{L}\p{M}]/u.test(name)).sort(([a], [b]) => b.length - a.length);
		monthLookups.set(key, found = {
			lookup,
			spaced
		});
	}
	return found;
}
function monthFromName(word, locale) {
	const { lookup } = months(locale);
	const exact = lookup.get(word);
	if (exact !== void 0) return exact;
	for (let index = 1; index < word.length - 2; index++) {
		const month = lookup.get(word.slice(index));
		if (month !== void 0 && isPatternWord(word.slice(0, index), locale)) return month;
	}
	if (word.length < 3) return;
	let found;
	for (const [name, month] of lookup) if (name.startsWith(word)) {
		if (found !== void 0 && found !== month) return;
		found = month;
	}
	return found;
}
function monthLookup(locale) {
	const lookup = /* @__PURE__ */ new Map();
	const add = (name, month) => lookup.set(name.toLocaleLowerCase(locale).replace(/\.$/, ""), month);
	for (const width of ["long", "short"]) {
		monthNames(locale, width).forEach((name, index) => add(name, index + 1));
		const inDate = dateFormatter(locale, {
			day: "numeric",
			month: width
		});
		for (let index = 0; index < 12; index++) {
			const name = inDate.formatToParts(Date.UTC(2026, index, 16)).find((part) => part.type === "month");
			if (name) add(name.value, index + 1);
		}
	}
	return lookup;
}
var patternWords = /* @__PURE__ */ new Map();
function isPatternWord(word, locale) {
	const key = locale ?? "";
	let words = patternWords.get(key);
	if (!words) {
		words = /* @__PURE__ */ new Set();
		for (const options of [
			{ dateStyle: "short" },
			{ dateStyle: "medium" },
			{ dateStyle: "long" },
			{ dateStyle: "full" }
		]) for (const part of dateFormatter(locale, options).formatToParts(Date.UTC(2026, 9, 16))) if (part.type === "literal") for (const literal of part.value.toLocaleLowerCase(locale).match(/[\p{L}\p{M}]+/gu) ?? []) words.add(literal);
		for (const width of ["long", "short"]) for (const name of weekdayNames(locale, width)) words.add(name.toLocaleLowerCase(locale).replace(/\.$/, ""));
		patternWords.set(key, words);
	}
	return words.has(word);
}
var digitMaps = /* @__PURE__ */ new Map();
function toLatinDigits(text, locale) {
	const key = locale ?? "";
	let digits = digitMaps.get(key);
	if (!digits) {
		const native = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210);
		digits = new Map([...native].map((digit, index) => [digit, String(9 - index)]));
		digitMaps.set(key, digits);
	}
	const latin = digits;
	return text.replace(/\p{Nd}/gu, (digit) => latin.get(digit) ?? digit.normalize("NFKC"));
}
//#endregion
export { startOfMonth as C, weekday as E, monthGrid as S, toISODate as T, endOfMonth as _, formatDateRange as a, isSameMonth as b, todayDate as c, addMonths as d, addYears as f, daysInMonth as g, daysBetween as h, formatDate as i, weekdayNames as l, dateParts as m, parseDate as n, formatDateToParts as o, clampDate as p, dateFormatter as r, monthNames as s, datePattern as t, addDays as u, endOfWeek as v, startOfWeek as w, isoDate as x, isISODate as y };

//# sourceMappingURL=parse-Da19lYvC.js.map