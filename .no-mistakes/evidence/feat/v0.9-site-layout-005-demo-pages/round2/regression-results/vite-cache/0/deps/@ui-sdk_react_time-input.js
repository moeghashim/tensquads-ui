"use client";
import "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { n as localeOf, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { g as daysInMonth, n as parseDate, x as isoDate } from "./parse-Da19lYvC.js";
import { S as watchFieldsets, T as keepsValueOnReset, a as bindValueInput, i as bindSegmentSubmit, p as isDisabled, r as bindInternals, u as formInternals, v as setComponentValidity, x as valueMissingMessage } from "./form-Bamgn5O7.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { f as usePart, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { a as matchesDate } from "./calendar-model-DLlbUxLU.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-input/date-input-model.js
var emptyFields = () => ({
	year: null,
	month: null,
	day: null,
	hour: null,
	minute: null,
	second: null,
	dayPeriod: null
});
var pad = (value, length) => String(value).padStart(length, "0");
var bidiMarks = /[‎‏؜]/g;
function typesOf({ kind, granularity, hourCycle }) {
	const unit = kind === "time" && granularity === "day" ? "minute" : granularity;
	const types = kind === "date" ? [
		"year",
		"month",
		"day"
	] : [];
	if (unit === "day") return types;
	types.push("hour");
	if (unit !== "hour") types.push("minute");
	if (unit === "second") types.push("second");
	if (hourCycle === 12) types.push("dayPeriod");
	return types;
}
var hourCycles = /* @__PURE__ */ new Map();
function hourCycleOf(locale) {
	let cycle = hourCycles.get(locale);
	if (!cycle) {
		const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions();
		cycle = hourCycle === "h11" || hourCycle === "h12" ? 12 : 24;
		hourCycles.set(locale, cycle);
	}
	return cycle;
}
var layouts = /* @__PURE__ */ new Map();
function layoutOf(format) {
	const key = JSON.stringify(format);
	let layout = layouts.get(key);
	if (layout) return layout;
	const types = typesOf(format);
	const has = (type) => types.includes(type);
	const formatter = new Intl.DateTimeFormat(format.locale, {
		timeZone: "UTC",
		calendar: "gregory",
		numberingSystem: "latn",
		...has("year") && {
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		},
		...has("hour") && {
			hour: "2-digit",
			hourCycle: format.hourCycle === 12 ? "h12" : "h23"
		},
		...has("minute") && { minute: "2-digit" },
		...has("second") && { second: "2-digit" }
	});
	layout = [];
	for (const part of formatter.formatToParts(Date.UTC(2001, 1, 3, 16, 5, 6))) if (part.type === "literal") {
		const text = part.value.replace(bidiMarks, "").replace(/\s/g, " ");
		const last = layout[layout.length - 1];
		if (last?.type === "literal") last.text += text;
		else if (text) layout.push({
			type: "literal",
			text
		});
	} else if (has(part.type)) layout.push({
		type: part.type,
		text: ""
	});
	while (layout[0]?.type === "literal") layout.shift();
	while (layout[layout.length - 1]?.type === "literal") layout.pop();
	layouts.set(key, layout);
	return layout;
}
var periodNames = /* @__PURE__ */ new Map();
function dayPeriodsOf(locale) {
	let names = periodNames.get(locale);
	if (!names) {
		const formatter = new Intl.DateTimeFormat(locale, {
			hour: "numeric",
			hourCycle: "h12",
			timeZone: "UTC"
		});
		const name = (hour) => formatter.formatToParts(Date.UTC(2001, 0, 1, hour)).find((part) => part.type === "dayPeriod")?.value;
		names = [name(0) ?? "AM", name(12) ?? "PM"];
		periodNames.set(locale, names);
	}
	return names;
}
var fieldNames = /* @__PURE__ */ new Map();
var englishNames = {
	year: "year",
	month: "month",
	day: "day",
	hour: "hour",
	minute: "minute",
	second: "second",
	dayPeriod: "AM/PM"
};
function labelOf(type, locale) {
	const key = `${locale}|${type}`;
	let name = fieldNames.get(key);
	if (name === void 0) {
		try {
			name = new Intl.DisplayNames(locale, { type: "dateTimeField" }).of(type) ?? englishNames[type];
		} catch {
			name = englishNames[type];
		}
		fieldNames.set(key, name);
	}
	return name;
}
function boundsOf(type, fields, hourCycle) {
	switch (type) {
		case "year": return [1, 9999];
		case "month": return [1, 12];
		case "day": return [1, fields.month === null ? 31 : daysInMonth(fields.year ?? 2e3, fields.month)];
		case "hour": return hourCycle === 12 ? [1, 12] : [0, 23];
		case "dayPeriod": return [0, 1];
		default: return [0, 59];
	}
}
var digitsOf = (type) => type === "year" ? 4 : 2;
function clampDay(fields) {
	if (fields.day === null || fields.month === null) return fields;
	const last = daysInMonth(fields.year ?? 2e3, fields.month);
	return fields.day > last ? {
		...fields,
		day: last
	} : fields;
}
function textOf(type, value, locale) {
	if (value === null) return "";
	if (type === "dayPeriod") return dayPeriodsOf(locale)[value];
	return pad(value, digitsOf(type));
}
function segmentsOf(format, fields, buffer) {
	let literals = 0;
	return layoutOf(format).map(({ type, text }) => {
		if (type === "literal") return {
			key: `literal-${literals++}`,
			type,
			text,
			value: null,
			min: 0,
			max: 0,
			empty: false,
			editable: false,
			label: ""
		};
		const value = fields[type];
		const [min, max] = boundsOf(type, fields, format.hourCycle);
		const typing = buffer?.type === type ? buffer.text : null;
		return {
			key: type,
			type,
			text: typing ?? textOf(type, value, format.locale),
			value,
			min,
			max,
			empty: value === null && !typing,
			editable: true,
			label: labelOf(type, format.locale)
		};
	});
}
function typeDigit(fields, buffer, type, digit, hourCycle) {
	const [min, max] = boundsOf(type, fields, hourCycle);
	const digits = digitsOf(type);
	let text = buffer?.type === type ? buffer.text + digit : digit;
	if (text.length > digits || Number(text) > max) text = digit;
	const number = Number(text);
	const done = text.length >= digits || number * 10 > max;
	const value = number >= min && number <= max ? number : null;
	const next = {
		...fields,
		[type]: value
	};
	return {
		fields: type === "year" && !done ? next : clampDay(next),
		buffer: done ? null : {
			type,
			text
		},
		done
	};
}
function typePeriod(fields, letter, locale) {
	const lower = letter.toLowerCase();
	const index = [...dayPeriodsOf(locale)].findIndex((name, at) => [name, at ? "pm" : "am"].some((candidate) => candidate.toLowerCase().startsWith(lower)));
	return index === -1 ? void 0 : {
		...fields,
		dayPeriod: index
	};
}
function stepField(fields, type, delta, hourCycle, start) {
	const [min, max] = boundsOf(type, fields, hourCycle);
	const current = fields[type];
	const span = max - min + 1;
	const value = current === null ? start : min + ((current - min + delta) % span + span) % span;
	return clampDay({
		...fields,
		[type]: value
	});
}
function stepToEnd(fields, type, end, hourCycle) {
	const [min, max] = boundsOf(type, fields, hourCycle);
	return clampDay({
		...fields,
		[type]: end === "min" ? min : max
	});
}
var pageSteps = {
	year: 5,
	month: 3,
	day: 7,
	hour: 3,
	minute: 15,
	second: 15,
	dayPeriod: 1
};
var pageStepOf = (type) => pageSteps[type];
function valueOf(fields, format) {
	const types = typesOf(format);
	if (types.some((type) => fields[type] === null)) return null;
	let date = "";
	if (format.kind === "date") {
		date = isoDate(fields.year, fields.month, fields.day) ?? "";
		if (!date) return null;
		if (!types.includes("hour")) return date;
	}
	let time = `${pad(format.hourCycle === 12 ? fields.hour % 12 + (fields.dayPeriod === 1 ? 12 : 0) : fields.hour, 2)}:${pad(fields.minute ?? 0, 2)}`;
	if (types.includes("second")) time += `:${pad(fields.second, 2)}`;
	return format.kind === "date" ? `${date}T${time}` : time;
}
var datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
var timePattern = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;
function partsOf(value) {
	if (typeof value !== "string") return;
	const [datePart, timePart] = value.includes("T") ? value.split("T") : timePattern.test(value) ? ["", value] : [value, ""];
	const parts = {};
	if (datePart) {
		const match = datePattern.exec(datePart);
		if (!match) return;
		const [year, month, day] = [
			Number(match[1]),
			Number(match[2]),
			Number(match[3])
		];
		if (!isoDate(year, month, day)) return;
		parts.date = {
			year,
			month,
			day
		};
	}
	if (timePart) {
		const match = timePattern.exec(timePart);
		if (!match) return;
		const [hour, minute, second] = [
			Number(match[1]),
			Number(match[2]),
			Number(match[3] ?? 0)
		];
		if (hour > 23 || minute > 59 || second > 59) return;
		Object.assign(parts, {
			hour,
			minute,
			second
		});
	}
	return parts.date || parts.hour !== void 0 ? parts : void 0;
}
function fieldsOf(value, format) {
	const fields = emptyFields();
	const parts = partsOf(value);
	if (!parts) return fields;
	const types = typesOf(format);
	if (format.kind === "date") {
		if (!parts.date) return fields;
		Object.assign(fields, parts.date);
	}
	if (types.includes("hour")) {
		if (parts.hour === void 0) {
			if (format.kind === "time") return fields;
			Object.assign(parts, {
				hour: 0,
				minute: 0,
				second: 0
			});
		}
		const hour = parts.hour;
		fields.hour = format.hourCycle === 12 ? hour % 12 || 12 : hour;
		if (format.hourCycle === 12) fields.dayPeriod = hour >= 12 ? 1 : 0;
		if (types.includes("minute")) fields.minute = parts.minute;
		if (types.includes("second")) fields.second = parts.second;
	}
	return fields;
}
function normalizeValue(value, format) {
	return valueOf(fieldsOf(typeof value === "string" ? value : null, format), format);
}
function sortKey(parts) {
	const time = parts.hour === void 0 ? "" : `${pad(parts.hour, 2)}:${pad(parts.minute, 2)}:${pad(parts.second, 2)}`;
	if (!parts.date) return time;
	const { year, month, day } = parts.date;
	return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}${time ? `T${time}` : ""}`;
}
function compareTo(value, bound) {
	const a = partsOf(value);
	const b = partsOf(bound);
	if (!a || !b) return 0;
	let left = sortKey(a);
	let right = sortKey(b);
	if (a.date && b.date && (b.hour === void 0 || a.hour === void 0)) {
		left = left.slice(0, 10);
		right = right.slice(0, 10);
	}
	return left < right ? -1 : left > right ? 1 : 0;
}
var dateOf = (value) => datePattern.test(value.slice(0, 10)) ? value.slice(0, 10) : void 0;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-input/date-input-api.js
var keyOf = (value) => String(value);
var formatOf = (state) => {
	const locale = localeOf(state);
	return {
		kind: state.kind,
		granularity: state.granularity,
		hourCycle: state.hourCycle ?? hourCycleOf(locale),
		locale
	};
};
var editing = (state) => state.fieldsFor === keyOf(state.value);
var shownFields = (state) => editing(state) ? state.fields : fieldsOf(state.value, formatOf(state));
var segmentCache = /* @__PURE__ */ new WeakMap();
function segmentsFor(state) {
	let segments = segmentCache.get(state);
	if (!segments) {
		segments = segmentsOf(formatOf(state), shownFields(state), editing(state) ? state.buffer : null);
		segmentCache.set(state, segments);
	}
	return segments;
}
var segmentFor = (state, key) => segmentsFor(state).find((segment) => segment.key === key);
function isPartial(state) {
	if (state.value !== null) return false;
	const fields = shownFields(state);
	return typesOf(formatOf(state)).some((type) => fields[type] !== null);
}
function problemOf(state) {
	const { value, min, max } = state;
	if (value === null) return;
	if (min !== null && compareTo(value, min) < 0) return "rangeUnderflow";
	if (max !== null && compareTo(value, max) > 0) return "rangeOverflow";
	const date = dateOf(value);
	if (date && matchesDate(date, state.unavailable)) return "unavailable";
}
var settings = (kind, options) => {
	const granularity = options.granularity ?? (kind === "date" ? "day" : "minute");
	const format = {
		kind,
		granularity,
		hourCycle: 24
	};
	return {
		kind,
		granularity,
		hourCycle: options.hourCycle === 12 || options.hourCycle === 24 ? options.hourCycle : null,
		locale: options.locale ?? null,
		min: normalizeBound(options.min, format),
		max: normalizeBound(options.max, format),
		unavailable: kind === "date" ? options.unavailable ?? null : null,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form
	};
};
function normalizeBound(bound, format) {
	if (typeof bound !== "string") return null;
	const dateAlone = format.kind === "date" && /^\d{4}-\d{2}-\d{2}$/.test(bound);
	return normalizeValue(bound, {
		...format,
		granularity: dateAlone ? "day" : "second"
	});
}
var valueFor = (kind, options, value) => normalizeValue(value, {
	kind,
	granularity: options.granularity ?? (kind === "date" ? "day" : "minute"),
	hourCycle: 24
});
function initialDateInputState(kind, options) {
	return {
		...settings(kind, options),
		value: valueFor(kind, options, options.value ?? options.defaultValue ?? null),
		initial: valueFor(kind, options, options.defaultValue ?? null),
		fields: emptyFields(),
		fieldsFor: "",
		buffer: null,
		pageLocale: null,
		formDisabled: false
	};
}
var syncDateInputState = (kind, options) => ({
	...settings(kind, options),
	...options.defaultValue === void 0 ? {} : { initial: valueFor(kind, options, options.defaultValue) },
	...options.value === void 0 ? {} : { value: valueFor(kind, options, options.value) }
});
var optionKinds = {
	value: "string",
	defaultValue: "string",
	onValueChange: "callback",
	granularity: "string",
	hourCycle: "number",
	min: "string",
	max: "string",
	unavailable: "list",
	locale: "string",
	disabled: "boolean",
	readOnly: "boolean",
	required: "boolean",
	name: "string",
	form: "string",
	controller: "value"
};
var separators = /[\s/.,:\-–]/;
function dateInputApiBody(context) {
	const { store, element } = context;
	const change = createChange(context);
	const format = () => formatOf(store.get());
	const segmentElements = () => elements(context, "segment").map(({ el, props }) => ({
		el,
		type: segmentFor(store.get(), props.segment?.key ?? "")?.type
	})).filter((item) => !!item.type && item.type !== "literal");
	const segmentElement = (type) => segmentElements().find((item) => item.type === type)?.el;
	let advancedTo = null;
	function edit(fields, buffer, reason, event) {
		const current = store.get().value;
		if (buffer) return store.set({
			fields,
			buffer,
			fieldsFor: keyOf(current)
		});
		const next = valueOf(fields, format());
		if (next !== current) change("value", next, {
			reason,
			event
		});
		store.set({
			fields,
			buffer,
			fieldsFor: keyOf(next)
		});
	}
	function finish(event) {
		const state = store.get();
		if (!state.buffer) return;
		if (!editing(state)) return store.set({ buffer: null });
		edit(clampDay(state.fields), null, "input-change", event);
	}
	function setValue(value, reason, event) {
		const next = value === null ? null : normalizeValue(value, format());
		if (value !== null && next === null) return false;
		const changed = next === store.get().value || change("value", next, {
			reason,
			event
		});
		store.set({
			fields: emptyFields(),
			fieldsFor: "",
			buffer: null
		});
		return changed;
	}
	const editable = () => {
		const state = store.get();
		return !isDisabled(state) && !state.readOnly;
	};
	function moveFocus(from, offset) {
		const list = segmentElements().map(({ el }) => el);
		const target = list[list.indexOf(from) + offset];
		target?.focus({ preventScroll: true });
		return !!target;
	}
	function startOf(type, direction, fields) {
		const now = /* @__PURE__ */ new Date();
		if (type === "year") return now.getFullYear();
		if (type === "month") return now.getMonth() + 1;
		const [min, max] = boundsOf(type, fields, format().hourCycle);
		if (type === "day") return Math.min(now.getDate(), max);
		return direction === 1 ? min : max;
	}
	function step(type, key, event) {
		const fields = shownFields(store.get());
		const { hourCycle } = format();
		let next;
		if (key === "Home" || key === "End") next = stepToEnd(fields, type, key === "Home" ? "min" : "max", hourCycle);
		else {
			const direction = key === "ArrowUp" || key === "PageUp" ? 1 : -1;
			next = stepField(fields, type, direction * (key.startsWith("Page") ? pageStepOf(type) : 1), hourCycle, startOf(type, direction, fields));
		}
		edit(next, null, "step-key", event);
	}
	function insert(type, el, text, event) {
		const { hourCycle, locale } = format();
		let target = el;
		let current = type;
		for (const char of text) {
			const state = store.get();
			const fields = shownFields(state);
			const buffer = editing(state) ? state.buffer : null;
			const advanced = advancedTo === target;
			advancedTo = null;
			if (/\d/.test(char) && current !== "dayPeriod") {
				const typed = typeDigit(fields, buffer, current, char, hourCycle);
				edit(typed.fields, typed.buffer, "input-change", event);
				if (typed.done && advance()) advancedTo = target;
				else if (typed.done) break;
			} else if (separators.test(char)) {
				if (advanced || buffer?.type !== current && fields[current] === null) continue;
				finish(event);
				if (!advance()) break;
			} else if (/\p{L}/u.test(char)) {
				const period = typePeriod(fields, char, locale);
				if (period && (current === "dayPeriod" || hourCycle === 12)) {
					edit(period, null, "input-change", event);
					if (current === "dayPeriod" && !advance()) break;
				}
			}
		}
		function advance() {
			const next = segmentElements();
			const following = next[next.findIndex((item) => item.el === target) + 1];
			if (!following) {
				finish(event);
				return false;
			}
			following.el.focus({ preventScroll: true });
			target = following.el;
			current = following.type;
			return true;
		}
	}
	function remove(type, el, backward, event) {
		const state = store.get();
		const fields = shownFields(state);
		const buffer = editing(state) ? state.buffer : null;
		if (backward && buffer?.type === type && buffer.text.length > 1) {
			const text = buffer.text.slice(0, -1);
			return edit(typeDigit({
				...fields,
				[type]: null
			}, null, type, text, format().hourCycle).fields, {
				type,
				text
			}, "input-change", event);
		}
		if (fields[type] !== null || buffer?.type === type) return edit({
			...fields,
			[type]: null
		}, null, "input-change", event);
		if (backward) moveFocus(el, -1);
	}
	function paste(event) {
		const text = event.clipboardData?.getData("text/plain")?.trim();
		event.preventDefault();
		if (!text || !editable()) return;
		const state = store.get();
		let value = normalizeValue(text, format());
		if (value === null && state.kind === "date") {
			const date = parseDate(text, localeOf(state));
			if (date) value = normalizeValue(date, format());
		}
		if (value !== null) setValue(value, "paste", event);
	}
	function keydown(event, type, el) {
		if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
		const { key } = event;
		if (key === "ArrowLeft" || key === "ArrowRight") {
			event.preventDefault();
			moveFocus(el, key === "ArrowRight" !== isRTL(el) ? 1 : -1);
		} else if ([
			"ArrowUp",
			"ArrowDown",
			"PageUp",
			"PageDown",
			"Home",
			"End"
		].includes(key)) {
			event.preventDefault();
			if (editable()) step(type, key, event);
		} else if (key === "Backspace" || key === "Delete") {
			event.preventDefault();
			if (editable()) remove(type, el, key === "Backspace", event);
		} else if (key === "Enter") finish(event);
	}
	function beforeinput(event, type, el) {
		if (event.isComposing && !event.cancelable) return;
		if (event.inputType === "insertLineBreak") return finish(event);
		event.preventDefault();
		if (!editable()) return;
		const kind = event.inputType;
		if (kind.startsWith("insert") && kind !== "insertFromPaste" && kind !== "insertFromDrop" && event.data) insert(type, el, event.data, event);
		else if (kind.startsWith("delete")) remove(type, el, kind.includes("Backward"), event);
	}
	function adopt(type, el, typed, event) {
		const shown = segmentFor(store.get(), type)?.text ?? "";
		if (typed === shown) return;
		if (!editable()) return;
		const text = typed.normalize("NFKC");
		const digits = text.replace(/\D/g, "");
		if (type === "dayPeriod" || digits === "") {
			const letter = text.replace(/[^\p{L}]/gu, "").slice(-1);
			if (letter) return insert(type, el, letter, event ?? new Event("input"));
			return edit({
				...shownFields(store.get()),
				[type]: null
			}, null, "input-change", event);
		}
		insert(type, el, (shown && text.startsWith(shown) ? digits.slice(shown.replace(/\D/g, "").length) : digits) || digits.slice(-1), event ?? new Event("input"));
	}
	function focusSegment(type) {
		const list = segmentElements();
		(type ? list.find((item) => item.type === type) : list[0])?.el.focus();
	}
	function nearestSegment(event) {
		const list = segmentElements();
		if (!editable() || list.some(({ el }) => el.contains(event.target))) return;
		const distance = (el) => {
			const { left, right } = el.getBoundingClientRect();
			return Math.max(left - event.clientX, event.clientX - right, 0);
		};
		return list.reduce((best, { el }) => !best || distance(el) < distance(best) ? el : best, void 0);
	}
	function blur(event) {
		advancedTo = null;
		finish(event);
	}
	function reset() {
		const { value, defaultValue } = context.options();
		if (keepsValueOnReset(value, defaultValue)) return;
		setValue(store.get().initial, "reset");
	}
	function restore(saved) {
		setValue(saved || null, "restore");
	}
	return {
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => setValue(value, reason, event),
		clear: ({ reason = "imperative", event } = {}) => setValue(null, reason, event),
		focus: focusSegment,
		internal: {
			keydown,
			beforeinput,
			adopt,
			paste,
			blur,
			reset,
			restore,
			segmentElement,
			nearestSegment,
			firstSegment: () => segmentElements()[0]?.el,
			setFormDisabled: (formDisabled) => store.set({ formDisabled }),
			bindRoot(el) {
				bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
				return watchFieldsets(el, (formDisabled) => store.set({ formDisabled }));
			},
			rootElement: () => element("root")
		}
	};
}
var dateInputApi = dateInputApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-input/date-input-parts.js
var empty = {
	key: "",
	type: "literal",
	text: "",
	value: null,
	min: 0,
	max: 0,
	empty: true,
	editable: false,
	label: ""
};
var currentSegment = (state, props) => (props.segment && segmentFor(state, props.segment.key)) ?? props.segment ?? empty;
var badInputMessage = (state) => state.kind === "time" ? "Enter a valid time." : "Enter a valid date.";
var unavailableMessage = "This date isn't available.";
var nativeMessages = /* @__PURE__ */ new Map();
function rangeMessage(state, problem) {
	const bound = (problem === "rangeUnderflow" ? state.min : state.max) ?? "";
	const fallback = problem === "rangeUnderflow" ? `Value must be ${bound} or later.` : `Value must be ${bound} or earlier.`;
	if (typeof document === "undefined") return fallback;
	const type = state.kind === "time" ? "time" : state.granularity === "day" ? "date" : "datetime-local";
	const key = `${type}|${problem}|${bound}`;
	let message = nativeMessages.get(key);
	if (message === void 0) {
		const input = Object.assign(document.createElement("input"), { type });
		const native = type === "datetime-local" && !bound.includes("T") ? `${bound}T${problem === "rangeUnderflow" ? "00:00" : "23:59"}` : bound;
		if (problem === "rangeUnderflow") {
			input.min = native;
			input.value = type === "time" ? "00:00" : type === "date" ? "0001-01-01" : "0001-01-01T00:00";
		} else {
			input.max = native;
			input.value = type === "time" ? "23:59" : type === "date" ? "9999-12-31" : "9999-12-31T23:59";
		}
		message = input.validationMessage || fallback;
		nativeMessages.set(key, message);
	}
	return message;
}
function problemFlag(state) {
	const problem = state.readOnly ? void 0 : isPartial(state) ? "badInput" : problemOf(state);
	return problem === "unavailable" ? "customError" : problem;
}
function problemMessage(state) {
	if (isPartial(state)) return badInputMessage(state);
	const problem = problemOf(state);
	if (problem === "unavailable") return unavailableMessage;
	return problem ? rangeMessage(state, problem) : "";
}
var disabledAttrs = (state) => ({
	"data-disabled": isDisabled(state) ? "" : void 0,
	"data-readonly": state.readOnly ? "" : void 0,
	"data-required": state.required ? "" : void 0,
	"data-invalid": problemOf(state) ? "" : void 0
});
var dateInputSlots = (slot) => ({
	root: slot({
		role: "group",
		state: (state) => ({
			value: state.value,
			segments: segmentsFor(state),
			disabled: isDisabled(state),
			readOnly: state.readOnly,
			invalid: !!problemOf(state)
		}),
		attrs: (state) => ({
			...disabledAttrs(state),
			"data-empty": state.value === null && !isPartial(state) ? "" : void 0
		}),
		on: {
			mousedown(event, { api }) {
				if (api.internal.nearestSegment(event)) event.preventDefault();
			},
			click: (event, { api }) => api.internal.nearestSegment(event)?.focus({ preventScroll: true })
		},
		bind(el, { api, store }) {
			let carrier;
			const validate = () => {
				if (formInternals(el)) return;
				const first = api.internal.firstSegment();
				if (carrier && carrier !== first) setComponentValidity(carrier, "");
				carrier = first;
				if (first) {
					const state = store.get();
					setComponentValidity(first, problemMessage(state), problemFlag(state));
				}
			};
			queueMicrotask(validate);
			const cleanups = [
				api.internal.bindRoot(el),
				store.subscribe(validate),
				() => carrier?.isConnected === false && setComponentValidity(carrier, ""),
				bindInternals(el, {
					value: () => store.get().value ?? "",
					state: () => store.get().value ?? "",
					restore: api.internal.restore,
					valueMissing: () => {
						const state = store.get();
						return state.required && !state.readOnly && state.value === null && !isPartial(state);
					},
					message: () => valueMissingMessage("text"),
					invalid: () => {
						const state = store.get();
						const flag = problemFlag(state);
						if (!flag) return;
						return {
							flags: { [flag]: true },
							message: problemMessage(state),
							anchor: api.internal.firstSegment()
						};
					},
					focus: () => api.focus(),
					reset: api.internal.reset,
					disabled: api.internal.setFormDisabled,
					subscribe: store.subscribe
				})
			];
			return () => cleanups.forEach((cleanup) => cleanup?.());
		}
	}),
	segment: slot({
		props: { segment: "value" },
		role: (state, { props }) => currentSegment(state, props).editable ? "spinbutton" : void 0,
		roles: ["spinbutton"],
		focus: (state, { props }) => currentSegment(state, props).editable ? "native" : { none: "The text between segments is hidden and never focused." },
		keys: [
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown",
			"PageUp",
			"PageDown",
			"Home",
			"End"
		],
		state: (state, { props }) => ({
			...currentSegment(state, props),
			disabled: isDisabled(state),
			readOnly: state.readOnly,
			invalid: !!problemOf(state)
		}),
		attrs: (state, { props }) => {
			const segment = currentSegment(state, props);
			if (!segment.editable) return {
				"aria-hidden": "true",
				"data-type": "literal",
				...disabledAttrs(state)
			};
			const invalid = !!problemOf(state);
			return {
				type: "text",
				value: segment.text,
				inputmode: segment.type === "dayPeriod" ? "text" : "numeric",
				"aria-label": segment.label,
				"aria-valuenow": segment.value === null ? void 0 : String(segment.value),
				"aria-valuemin": String(segment.min),
				"aria-valuemax": String(segment.max),
				"aria-valuetext": segment.empty ? "Empty" : segment.text,
				"aria-invalid": invalid ? "true" : void 0,
				placeholder: segment.type === "year" ? "––––" : "––",
				size: String(segment.type === "year" ? 4 : 2),
				autocomplete: "off",
				autocorrect: "off",
				autocapitalize: "off",
				spellcheck: "false",
				required: state.required ? "" : void 0,
				form: state.form,
				disabled: isDisabled(state) ? "" : void 0,
				readonly: state.readOnly ? "" : void 0,
				"data-type": segment.type,
				"data-empty": segment.empty ? "" : void 0,
				...disabledAttrs(state)
			};
		},
		on: {
			keydown(event, { api, el, props, store }) {
				const segment = currentSegment(store.get(), props);
				if (el && segment.editable) api.internal.keydown(event, segment.type, el);
			},
			paste(event, { api, props, store }) {
				if (currentSegment(store.get(), props).editable) api.internal.paste(event);
			},
			focusout: (event, { api }) => api.internal.blur(event)
		},
		bind(el, { api, store, props }) {
			const segment = currentSegment(store.get(), props);
			if (!segment.editable || !(el instanceof HTMLInputElement)) return;
			const type = segment.type;
			const input = el;
			let frame = 0;
			const select = () => {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => input.matches(":focus") && input.select());
			};
			const write = () => {
				const text = segmentFor(store.get(), type)?.text ?? "";
				if (input.value !== text) input.value = text;
				if (input.matches(":focus")) select();
			};
			api.internal.adopt(type, input, input.value);
			write();
			const onBeforeInput = (event) => {
				if (!event.defaultPrevented) api.internal.beforeinput(event, type, input);
			};
			const onInput = (event) => {
				if (event.isComposing) return;
				api.internal.adopt(type, input, input.value, event);
				write();
			};
			input.addEventListener("beforeinput", onBeforeInput);
			input.addEventListener("input", onInput);
			input.addEventListener("compositionend", onInput);
			input.addEventListener("focus", select);
			const unsubscribe = store.subscribe(write);
			const unbindSubmit = bindSegmentSubmit(input);
			return () => {
				unsubscribe();
				unbindSubmit();
				cancelAnimationFrame(frame);
				input.removeEventListener("beforeinput", onBeforeInput);
				input.removeEventListener("input", onInput);
				input.removeEventListener("compositionend", onInput);
				input.removeEventListener("focus", select);
			};
		}
	}),
	"hidden-input": slot({
		attrs: (state) => ({
			type: "hidden",
			name: state.name,
			value: state.value ?? "",
			form: state.form,
			disabled: isDisabled(state) ? "" : void 0
		}),
		bind: (el, { api, store }) => bindValueInput(el, {
			value: () => store.get().value ?? "",
			subscribe: store.subscribe,
			focus: () => api.focus(),
			reset: api.internal.reset,
			disabled: api.internal.setFormDisabled
		})
	})
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-input/time-input.js
function createTimeInputController() {
	return createController();
}
var { unavailable: _, ...timeOptionKinds } = optionKinds;
var timeInput = /* @__PURE__ */ definePrimitive({
	name: "time-input",
	options: timeOptionKinds,
	state: (options) => initialDateInputState("time", options),
	sync: (options) => syncDateInputState("time", options),
	api: dateInputApi,
	slots: (slot) => dateInputSlots(slot),
	agent: { actions: ["setValue", "clear"] }
});
require_react();
var import_jsx_runtime = require_jsx_runtime();
function useSegment(primitive, { segment, render, children, ...props }) {
	const own = {
		segment,
		id: segment.key
	};
	const input = (merged, state) => {
		const { value, ...rest } = merged;
		return renderElement("input", {
			...rest,
			defaultValue: value
		}, render, state);
	};
	return usePart(primitive, "segment", own, segment.editable ? {
		...props,
		render: input
	} : {
		...props,
		render,
		children: children ?? segment.text
	}, segment.editable ? "input" : "span");
}
function useSegmentedRoot(primitive, instance, field, { render, children, ...props }, Segment) {
	const content = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [children === void 0 ? state.segments.map((segment) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segment, { segment }, segment.key)) : typeof children === "function" ? children(state) : children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiddenInput, { primitive })] });
	return usePart(instance, "root", {}, {
		...props,
		children: content,
		render: controlRender(field, "div", render)
	});
}
function HiddenInput({ primitive }) {
	return usePart(primitive, "hidden-input", {}, {}, "input");
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/time-input.js
var primitive = timeInput;
function TimeInput({ value, defaultValue, onValueChange, granularity, hourCycle, min, max, locale, disabled, readOnly, required, name, form, controller, debug, ...props }) {
	const field = useFieldControl();
	return useSegmentedRoot(primitive, usePrimitive(timeInput, {
		value,
		defaultValue,
		onValueChange,
		granularity,
		hourCycle,
		min,
		max,
		locale,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		controller,
		debug
	}), field, props, TimeInputSegment);
}
function TimeInputSegment(props) {
	return useSegment(primitive, props);
}
//#endregion
export { TimeInput, TimeInputSegment, createTimeInputController };

//# sourceMappingURL=@ui-sdk_react_time-input.js.map