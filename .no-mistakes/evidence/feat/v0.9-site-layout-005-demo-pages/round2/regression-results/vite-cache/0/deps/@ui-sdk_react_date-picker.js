"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { r as openAttrs } from "./attrs-CvYLpGET.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { l as onProps, x as selects } from "./part-hGjkjwsP.js";
import { i as dispatch, n as createChange } from "./input-source-D3YsUL8V.js";
import { n as localeOf, r as pageLocale, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { c as initialApple } from "./platform-FRsfSue4.js";
import { t as createRovingFocus } from "./roving-focus-BLQv0d_r.js";
import { t as createFocusRecovery } from "./focus-recovery-BVksPwlT.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as ownsEvent, r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { n as popupState, t as createPopup } from "./create-popup-DI1kKczN.js";
import { c as popupTriggerAttrs, o as openerOf, r as deriveOpen, s as popupContentAttrs } from "./popup-CnUmCOqH.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { a as formatDateRange, c as todayDate, i as formatDate, l as weekdayNames, n as parseDate, p as clampDate, r as dateFormatter, s as monthNames, t as datePattern, u as addDays, y as isISODate } from "./parse-Da19lYvC.js";
import { t as firstDayOfWeek } from "./week-aa-ukMGs.js";
import { T as keepsValueOnReset, a as bindValueInput, b as takeTypedText, p as isDisabled, r as bindInternals, u as formInternals, v as setComponentValidity } from "./form-Bamgn5O7.js";
import { r as datePickerPreset } from "./popup-presets-DXJG_Jn7.js";
import { n as contentAnchor, o as placementOptions } from "./popup-payload-B4B3am1_.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { c as slotIn, f as usePart, n as createParts, p as usePrimitive, r as extendHandle } from "./use-primitive-ByaYthYR.js";
import { c as usePopupContainer, i as renderPopup, o as sheetViewport, s as useOwnContainer } from "./popup-B9--O7Gu.js";
import { i as useFieldControl, r as ownDescription } from "./field-context-D3Lk3APG.js";
import { a as matchesDate, c as moveDate, d as rangeTo, f as selectedDates, i as isISOMonth, l as normalizeValue, n as gridWeeks, o as monthOf, p as visibleRange, r as isAllowedRange, s as monthToShow, t as addMonthsTo, u as pressRange } from "./calendar-model-DLlbUxLU.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/calendar/calendar-api.js
var dateOrNull = (value) => isISODate(value) ? value : null;
var calendarSettings = (options) => ({
	mode: options.mode ?? "single",
	min: dateOrNull(options.min),
	max: dateOrNull(options.max),
	unavailable: options.unavailable ?? null,
	disabled: !!options.disabled,
	readOnly: !!options.readOnly,
	deselectable: !!options.deselectable,
	months: Number.isFinite(options.months) ? Math.max(1, Math.floor(options.months)) : 1,
	pageBy: options.pageBy ?? "month",
	locale: options.locale ?? null,
	weekStartsOn: options.weekStartsOn === void 0 ? null : (options.weekStartsOn % 7 + 7) % 7,
	weekdayFormat: options.weekdayFormat ?? "short",
	monthFormat: options.monthFormat ?? "long",
	fixedWeeks: options.fixedWeeks ?? false,
	showOutsideDays: options.showOutsideDays ?? true,
	minDays: options.minDays,
	maxDays: options.maxDays,
	allowUnavailable: options.allowUnavailable ?? false
});
var weekStartOf = (state) => state.weekStartsOn ?? firstDayOfWeek(localeOf(state));
var unavailableDate = (state, date) => matchesDate(date, state.unavailable);
var outOfBounds = (state, date) => state.min !== null && date < state.min || state.max !== null && date > state.max;
var blockedDate = (state, date) => outOfBounds(state, date) || unavailableDate(state, date);
var sameDates = (a, b) => String(a) === String(b);
var gridMonth = (state, offset) => addMonthsTo(state.month, offset ?? 0);
var isOutside = (state, props) => monthOf(props.value) !== gridMonth(state, props.offset);
var rangeRules = (state) => ({
	minDays: state.minDays,
	maxDays: state.maxDays,
	allowUnavailable: state.allowUnavailable,
	isUnavailable: (date) => unavailableDate(state, date)
});
function isPickable(state, value) {
	if (isDisabled(state) || state.readOnly) return false;
	const dates = selectedDates(normalizeValue(state.mode, value));
	if ([value].flat().some((date) => date != null && !dates.includes(date)) || dates.some((date) => blockedDate(state, date))) return false;
	return state.mode !== "range" || !dates.length || isAllowedRange(dates[0], dates[1], rangeRules(state));
}
var refusedEnd = (state, date) => state.mode === "range" && state.anchor !== null && date !== state.anchor && rangeTo(state.anchor, date, rangeRules(state)) === null;
function initialMonth(options, value) {
	if (isISOMonth(options.month)) return options.month;
	if (isISOMonth(options.defaultMonth)) return options.defaultMonth;
	const [selected] = selectedDates(value);
	if (selected) return monthOf(selected);
	return monthOf(clampDate(dateOrNull(options.today) ?? todayDate(options.timeZone), dateOrNull(options.min), dateOrNull(options.max)));
}
function shownRange(state) {
	if (state.mode !== "range") return null;
	if (state.anchor !== null) return (state.hover === null ? null : rangeTo(state.anchor, state.hover, rangeRules(state))) ?? [state.anchor, state.anchor];
	return state.value;
}
var preferredFor;
function preferredDate(state) {
	if (preferredFor?.state === state) return preferredFor.date;
	const { start, end } = visibleRange(state.month, state.months);
	const shows = (date2) => date2 >= start && date2 <= end && !blockedDate(state, date2);
	let date = selectedDates(state.value).find(shows) ?? (state.today !== null && shows(state.today) ? state.today : void 0);
	if (date === void 0) {
		const first = clampDate(start, state.min, state.max);
		date = first;
		for (let day = first; day <= end; day = addDays(day, 1)) if (!blockedDate(state, day)) {
			date = day;
			break;
		}
	}
	preferredFor = {
		state,
		date
	};
	return date;
}
function headingLabel(state) {
	const locale = localeOf(state);
	const options = {
		month: state.monthFormat,
		year: "numeric"
	};
	const first = `${state.month}-01`;
	if (state.months === 1) return formatDate(first, locale, options);
	return formatDateRange(first, `${addMonthsTo(state.month, state.months - 1)}-01`, locale, options);
}
var selectCache = /* @__PURE__ */ new Map();
function selectState(state, kind) {
	const locale = localeOf(state);
	const key = `${kind}|${state.month}|${locale}|${state.monthFormat}|${state.min}|${state.max}|${isDisabled(state)}`;
	let cached = selectCache.get(key);
	if (!cached) {
		if (selectCache.size > 50) selectCache.clear();
		selectCache.set(key, cached = buildSelectState(state, kind, locale));
	}
	return cached;
}
function buildSelectState(state, kind, locale) {
	const year = Number(state.month.slice(0, 4));
	const first = state.min && monthOf(state.min);
	const last = state.max && monthOf(state.max);
	const months = kind === "month";
	const from = months ? 1 : Math.min(year, first ? Number(first.slice(0, 4)) : year - 10);
	const to = months ? 12 : Math.max(year, last ? Number(last.slice(0, 4)) : year + 10);
	const names = monthNames(locale, state.monthFormat);
	const format = dateFormatter(locale, { year: "numeric" });
	return {
		value: months ? Number(state.month.slice(5, 7)) : year,
		options: Array.from({ length: to - from + 1 }, (_, index) => {
			const value = from + index;
			const month = `${year}-${String(value).padStart(2, "0")}`;
			return {
				value,
				label: months ? names[index] : format.format((/* @__PURE__ */ new Date(0)).setUTCFullYear(value, 0, 1)),
				disabled: months && (!!first && month < first || !!last && month > last)
			};
		}),
		disabled: isDisabled(state)
	};
}
function selectedMonth(state, kind, picked) {
	const [year, month] = state.month.split("-");
	const target = kind === "month" ? `${year}-${String(picked).padStart(2, "0")}` : `${String(picked).padStart(4, "0")}-${month}`;
	if (state.min !== null && target < monthOf(state.min)) return monthOf(state.min);
	if (state.max !== null && target > monthOf(state.max)) return monthOf(state.max);
	return target;
}
function stepTarget(state, direction) {
	const by = state.pageBy === "page" ? state.months : 1;
	return {
		month: addMonthsTo(state.month, direction * by),
		disabled: isDisabled(state) || (direction < 0 ? state.min !== null && monthOf(state.min) >= state.month : state.max !== null && monthOf(state.max) <= addMonthsTo(state.month, state.months - 1))
	};
}
var grids = /* @__PURE__ */ new Map();
function gridState(state, offset) {
	const month = gridMonth(state, offset);
	const weekStartsOn = weekStartOf(state);
	const locale = localeOf(state);
	const first = offset === 0;
	const last = offset === state.months - 1;
	const key = `${month}|${locale}|${state.monthFormat}|${weekStartsOn}|${state.fixedWeeks}|${state.showOutsideDays}|${first}|${last}`;
	let grid = grids.get(key);
	if (!grid) {
		if (grids.size > 50) grids.clear();
		grid = {
			month,
			label: formatDate(`${month}-01`, locale, {
				month: state.monthFormat,
				year: "numeric"
			}),
			weekdays: Array.from({ length: 7 }, (_, index) => (weekStartsOn + index) % 7),
			weeks: gridWeeks(month, {
				weekStartsOn,
				fixedWeeks: state.fixedWeeks,
				showOutsideDays: state.showOutsideDays,
				first,
				last
			})
		};
		grids.set(key, grid);
	}
	return grid;
}
function dayState(state, props) {
	const date = props.value;
	const range = shownRange(state);
	const selected = range ? date >= range[0] && date <= range[1] : state.mode === "multiple" ? state.value.includes(date) : state.value === date;
	return {
		date,
		label: dateFormatter(localeOf(state), { day: "numeric" }).format(Date.UTC(2e3, 0, Number(date.slice(8)))),
		selected,
		today: state.today === date,
		outside: isOutside(state, props),
		disabled: isDisabled(state) || blockedDate(state, date) || refusedEnd(state, date),
		unavailable: unavailableDate(state, date),
		rangeStart: !!range && range[0] === date,
		rangeEnd: !!range && range[1] === date,
		inRange: selected && !!range
	};
}
function calendarApi(shared, hooks = {}) {
	const context = shared;
	const { store, options, element } = context;
	const change = createChange(context);
	const roving = createRovingFocus(context, {
		slot: "day",
		key: "focused",
		disabled: (day) => blockedDate(store.get(), day.key),
		focusable: (day) => !isDisabled(store.get()) && !isOutside(store.get(), day.props) && !outOfBounds(store.get(), day.key),
		preferred: (day) => day.key === preferredDate(store.get()),
		claims: (state, day) => !isOutside(state, day.props) && day.key === preferredDate(state),
		move: (event, { from, rtl }) => {
			if (event.ctrlKey || event.metaKey) return;
			const state = store.get();
			const to = moveDate(event, from.key, {
				rtl,
				weekStartsOn: weekStartOf(state),
				min: state.min,
				max: state.max
			});
			return to === void 0 || moveFocus(to, "list-navigation", event) ? to : from.key;
		}
	});
	const recovery = createFocusRecovery({ fallback: (lost) => element("day", lost.key) });
	let approved = null;
	let pointer;
	let refused = null;
	function moveFocus(date, reason, event) {
		if (date === store.get().focused) return true;
		if (dispatch(context, "onFocusedChange", date, {
			reason,
			event
		})) return false;
		approved = date;
		return true;
	}
	function focusLanded(date, event) {
		const from = store.get().focused;
		const press = pointer;
		pointer = void 0;
		if (date === approved) approved = null;
		else if (date !== from && from !== null && dispatch(context, "onFocusedChange", date, press ? {
			reason: "item-press",
			event: press
		} : {
			reason: "focus-in",
			event
		})) {
			event.stopImmediatePropagation();
			if (press) refused = date;
			roving.focus(from);
		}
	}
	function setAnchor(anchor, hover, reason, event) {
		if (anchor !== store.get().anchor && dispatch(context, "onAnchorChange", anchor, {
			reason,
			event
		})) return false;
		store.set({
			anchor,
			hover
		});
		return true;
	}
	function setMonth(month, reason, event) {
		if (!isISOMonth(month)) return false;
		return change("month", month, {
			reason,
			event
		});
	}
	function setValue(value, reason, event) {
		return change("value", normalizeValue(store.get().mode, value), {
			reason,
			event
		});
	}
	function reveal(date, reason, event) {
		const state = store.get();
		const first = monthToShow(date, state.month, state.months, state.pageBy);
		if (first !== state.month) setMonth(first, reason, event);
	}
	function step(direction, reason, event) {
		const target = stepTarget(store.get(), direction);
		return !target.disabled && setMonth(target.month, reason, event);
	}
	function pick(date, event) {
		const state = store.get();
		if (isDisabled(state) || state.readOnly || blockedDate(state, date)) return;
		if (state.mode === "multiple") {
			const value = state.value;
			setValue(value.includes(date) ? value.filter((selected) => selected !== date) : [...value, date], "item-press", event);
		} else if (state.mode === "range") {
			const pressed = pressRange(state.anchor, date, rangeRules(state));
			if (!setAnchor(pressed.anchor, pressed.anchor === null ? null : date, "item-press", event)) return;
			if (pressed.value && (setValue(pressed.value, "item-press", event) || sameDates(store.get().value, pressed.value))) hooks.picked?.(event);
		} else if (state.deselectable && state.value === date) setValue(null, "item-press", event);
		else if (setValue(date, "item-press", event) || store.get().value === date) hooks.picked?.(event);
	}
	return {
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => isPickable(store.get(), value) && setValue(value, reason, event),
		getMonth: () => store.get().month,
		setMonth: (month, { reason = "imperative", event } = {}) => setMonth(month, reason, event),
		previous: ({ reason = "imperative", event } = {}) => step(-1, reason, event),
		next: ({ reason = "imperative", event } = {}) => step(1, reason, event),
		focus(date) {
			if (date === void 0) return roving.focus(store.get().focused ?? void 0);
			if (!isISODate(date)) return;
			const state = store.get();
			const target = clampDate(date, state.min, state.max);
			if (!moveFocus(target, "imperative")) return;
			reveal(target, "imperative");
			roving.focus(target);
		},
		internal: {
			roving,
			recovery,
			focusLanded,
			setValue,
			setMonth,
			reveal,
			press(props, event, el) {
				const state = store.get();
				if (isDisabled(state)) return;
				if (el && !isOutside(state, props) && !outOfBounds(state, props.value) && el.ownerDocument.activeElement !== el && (refused !== props.value || !event?.detail)) el.focus({ preventScroll: true });
				pointer = void 0;
				refused = null;
				pick(props.value, event);
				if (isOutside(store.get(), props) && !outOfBounds(state, props.value) && moveFocus(props.value, "item-press", event)) {
					reveal(props.value, "item-press", event);
					roving.focus(props.value);
				}
			},
			step: (direction, event) => step(direction, direction < 0 ? "previous-press" : "next-press", event),
			select(kind, value, event) {
				if (Number.isInteger(value)) setMonth(selectedMonth(store.get(), kind, value), "select-change", event);
			},
			keydown(event, el, props) {
				if (event.defaultPrevented) return;
				const state = store.get();
				if ((event.key === "Enter" || event.key === " ") && !event.altKey && !event.ctrlKey && !event.metaKey) {
					event.preventDefault();
					pick(props.value, event);
					return;
				}
				if (event.key === "Escape" && state.anchor !== null && setAnchor(null, null, "escape-key", event)) {
					event.preventDefault();
					return;
				}
				const moved = roving.keydown(event, el);
				if (!moved || moved.key === moved.from) return;
				reveal(moved.key, "list-navigation", event);
				if (store.get().anchor !== null) store.set({ hover: moved.key });
			},
			pointerdown(event) {
				pointer = event;
				refused = null;
			},
			mousedown(event, props) {
				if (outOfBounds(store.get(), props.value)) event.preventDefault();
			},
			hover(date) {
				if (store.get().anchor !== null) store.set({ hover: date });
			},
			bindRoot(el) {
				bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
				if (options().today === void 0) store.set({ today: todayDate(options().timeZone) });
			}
		}
	};
}
function calendarState(options) {
	const value = normalizeValue(options.mode ?? "single", options.value ?? options.defaultValue ?? null);
	return {
		...calendarSettings(options),
		value,
		month: initialMonth(options, value),
		focused: null,
		anchor: null,
		hover: null,
		today: dateOrNull(options.today),
		pageLocale: null,
		formDisabled: false
	};
}
var calendarSync = (options) => ({
	...calendarSettings(options),
	...options.value === void 0 ? {} : { value: normalizeValue(options.mode ?? "single", options.value) },
	...isISOMonth(options.month) ? { month: options.month } : {},
	...options.today === void 0 ? {} : { today: dateOrNull(options.today) }
});
function selectSlot(slot, kind) {
	return slot({
		state: (state) => selectState(state, kind),
		attrs: (state) => ({
			value: String(selectState(state, kind).value),
			"aria-label": kind === "month" ? "Month" : "Year",
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isDisabled(state) ? "" : void 0
		}),
		on: { change: (event, { api, el }) => el && api.internal.select(kind, Number(el.value), event) },
		bind(el, { store }) {
			const select = el;
			const write = () => {
				const value = String(selectState(store.get(), kind).value);
				if (select.value !== value) select.value = value;
			};
			write();
			return store.subscribe(write);
		}
	});
}
function calendarSlots(slot) {
	return {
		heading: slot({
			state: (state) => ({
				month: state.month,
				label: headingLabel(state)
			}),
			attrs: (state, { id }) => ({
				id: `${id}-heading`,
				"aria-live": "polite"
			})
		}),
		previous: slot({
			state: (state) => stepTarget(state, -1),
			attrs: (state) => {
				const { disabled } = stepTarget(state, -1);
				return {
					type: "button",
					"aria-label": "Previous month",
					"aria-disabled": disabled ? "true" : void 0,
					"data-disabled": disabled ? "" : void 0
				};
			},
			press: ({ api }, event) => api.internal.step(-1, event)
		}),
		next: slot({
			state: (state) => stepTarget(state, 1),
			attrs: (state) => {
				const { disabled } = stepTarget(state, 1);
				return {
					type: "button",
					"aria-label": "Next month",
					"aria-disabled": disabled ? "true" : void 0,
					"data-disabled": disabled ? "" : void 0
				};
			},
			press: ({ api }, event) => api.internal.step(1, event)
		}),
		"month-select": selectSlot(slot, "month"),
		"year-select": selectSlot(slot, "year"),
		grid: slot({
			role: "grid",
			keys: { none: "Focus stays on a day, whose keydown handles them." },
			props: { offset: "number" },
			state: (state, { props }) => gridState(state, props.offset ?? 0),
			attrs: (state, { props }) => {
				const month = gridMonth(state, props.offset);
				return {
					"aria-label": formatDate(`${month}-01`, localeOf(state), {
						month: "long",
						year: "numeric"
					}),
					"aria-multiselectable": state.mode === "single" ? void 0 : "true",
					"aria-readonly": state.readOnly ? "true" : void 0,
					"aria-disabled": isDisabled(state) ? "true" : void 0,
					"data-disabled": isDisabled(state) ? "" : void 0
				};
			}
		}),
		weekdays: slot({ role: "row" }),
		weekday: slot({
			role: "columnheader",
			props: { index: "number" },
			state: (state, { props }) => {
				const weekStartsOn = weekStartOf(state);
				const locale = localeOf(state);
				return {
					weekday: (weekStartsOn + props.index) % 7,
					label: weekdayNames(locale, state.weekdayFormat, weekStartsOn)[props.index],
					name: weekdayNames(locale, "long", weekStartsOn)[props.index]
				};
			},
			attrs: (state, { props }) => ({ "aria-label": weekdayNames(localeOf(state), "long", weekStartOf(state))[props.index] })
		}),
		week: slot({ role: "row" }),
		day: slot({
			role: "gridcell",
			focus: (state, { props }) => dayState(state, props).outside ? { none: "Days of the months around show here, but focus moves through each grid's own." } : "roving",
			props: {
				value: "string",
				offset: {
					kind: "number",
					from: "grid"
				}
			},
			selects: selects({ focused: ({ key }) => [key, null] }),
			state: (state, { props }) => dayState(state, props),
			attrs: (state, part) => {
				const { props, api } = part;
				const day = dayState(state, props);
				const range = shownRange(state);
				return {
					tabindex: isDisabled(state) || day.outside || outOfBounds(state, props.value) ? void 0 : api.internal.roving.tabIndex(state, part),
					"aria-label": formatDate(props.value, localeOf(state)),
					"aria-selected": day.outside ? void 0 : String(day.selected),
					"aria-disabled": day.disabled ? "true" : void 0,
					"aria-current": day.today ? "date" : void 0,
					"data-value": props.value,
					"data-selected": day.selected ? "" : void 0,
					"data-today": day.today ? "" : void 0,
					"data-outside": day.outside ? "" : void 0,
					"data-disabled": day.disabled ? "" : void 0,
					"data-unavailable": day.unavailable ? "" : void 0,
					"data-range-start": day.rangeStart ? "" : void 0,
					"data-range-end": day.rangeEnd ? "" : void 0,
					"data-range-middle": day.inRange && !day.rangeStart && !day.rangeEnd ? "" : void 0,
					"data-preview": range && state.anchor !== null && day.inRange ? "" : void 0
				};
			},
			press: ({ api, props, el }, event) => api.internal.press(props, event, el),
			on: {
				keydown: (event, { api, el, props }) => api.internal.keydown(event, el, props),
				pointerdown: (event, { api }) => api.internal.pointerdown(event),
				mousedown: (event, { api, props }) => api.internal.mousedown(event, props),
				pointerenter: (_event, { api, props }) => api.internal.hover(props.value)
			},
			bind: (el, part) => {
				const landed = (event) => part.api.internal.focusLanded(part.props.value, event);
				el.addEventListener("focus", landed);
				const cleanups = [
					part.api.internal.roving.bind(el, part),
					part.api.internal.recovery.bind(el, part),
					() => el.removeEventListener("focus", landed)
				];
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		})
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-picker/date-picker-api.js
var valueKey = (value) => JSON.stringify(value ?? null);
var shortDate = (date, locale) => formatDate(date, locale, {
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).replace(/[‎‏]/g, "");
function dateAt(state, index) {
	if (state.mode !== "range") return index ? null : state.value;
	if (state.anchor !== null) return index ? null : state.anchor;
	return state.value?.[index] ?? null;
}
function textOf(state, index) {
	const draft = state.draftFor === valueKey(state.value) ? state.drafts[index] : null;
	if (draft !== null) return draft;
	const date = dateAt(state, index);
	return date ? shortDate(date, localeOf(state)) : "";
}
var invalidAt = (state, index) => state.draftFor === valueKey(state.value) && state.invalid[index];
var settings = (options) => ({
	closeOnSelect: options.closeOnSelect ?? true,
	name: options.name,
	startName: options.startName,
	endName: options.endName,
	form: options.form,
	required: !!options.required
});
function nameAt(state, index) {
	if (state.mode !== "range") return index ? void 0 : state.name;
	return (index ? state.endName : state.startName) ?? state.name;
}
function submitted(state) {
	const start = dateAt(state, 0);
	if (state.mode !== "range") return start ?? "";
	const data = new FormData();
	const value = state.value;
	for (const index of [0, 1]) {
		const name = nameAt(state, index);
		if (name) data.append(name, value?.[index] ?? "");
	}
	return data;
}
function datePickerApiBody(context) {
	const { store, element } = context;
	deriveOpen(context, ["focused"], (open) => open ? { focused: null } : void 0);
	const calendar = calendarApi(context, { picked(event) {
		if (store.get().closeOnSelect) control.hide({
			reason: "item-press",
			event
		});
	} });
	const { setValue, setMonth, reveal } = calendar.internal;
	function showValue() {
		const [first] = selectedDates(store.get().value);
		if (first) reveal(first, "imperative");
	}
	let awaited = false;
	let last = store.get().value;
	let opened = store.get().open;
	const firstMonth = store.get().month;
	store.subscribe(() => {
		const state = store.get();
		if (state.open !== opened) {
			opened = state.open;
			const [date] = selectedDates(state.value);
			if (opened && date) reveal(clampDate(date, state.min, state.max), "imperative");
			else if (opened && state.month !== firstMonth) setMonth(firstMonth, "imperative");
		}
		if (state.value === last) return;
		last = state.value;
		if (awaited) {
			awaited = false;
			showValue();
		}
	});
	const triggerElement = () => element("trigger") ?? element("input", "start") ?? element("input");
	const inputElement = () => element("input", "start") ?? element("input");
	const invalidInput = () => {
		const state = store.get();
		return elements(context, "input").find(({ props }) => invalidAt(state, props.end ? 1 : 0))?.el;
	};
	const kit = createPopup(context, {
		preset: datePickerPreset,
		rules: () => ({
			trigger: triggerElement,
			contains: (target) => elements(context, "trigger").some(({ el }) => el.contains(target)),
			onOpenChange(open) {
				if (open) store.set({ focused: null });
			}
		})
	});
	const { control, popup } = kit.internal;
	const presentation = kit.internal.presentation;
	const contentProps = () => kit.internal.contentProps();
	function clearDrafts() {
		store.set({
			drafts: [null, null],
			invalid: [false, false]
		});
	}
	function setText(index, text) {
		const state = store.get();
		const key = valueKey(state.value);
		const fresh = state.draftFor === key;
		const drafts = fresh ? [...state.drafts] : [null, null];
		drafts[index] = text;
		store.set({
			drafts,
			draftFor: key,
			invalid: fresh ? state.invalid : [false, false]
		});
	}
	function markInvalid(index) {
		const invalid = [...store.get().invalid];
		invalid[index] = true;
		store.set({ invalid });
	}
	function read(text) {
		const state = store.get();
		if (text.trim() === "") return null;
		return parseDate(text, localeOf(state), { referenceDate: state.today ?? void 0 });
	}
	function commit(index, event) {
		const state = store.get();
		if (state.draftFor !== valueKey(state.value)) return;
		const text = state.drafts[index];
		if (text === null) return;
		const parsed = read(text);
		if (parsed === void 0 || parsed !== null && blockedDate(state, parsed)) return markInvalid(index);
		if (state.mode !== "range") {
			setValue(parsed, "input-commit", event);
			clearDrafts();
			if (parsed) reveal(parsed, "input-commit", event);
			return;
		}
		const ends = [0, 1].map((at) => {
			if (at === index) return parsed;
			const draft = state.drafts[at];
			return draft === null ? dateAt(state, at) : read(draft);
		});
		const [start, end] = ends;
		if (start && end) {
			if (start > end || !isAllowedRange(start, end, rangeRules(state))) return markInvalid(index);
			setValue([start, end], "input-commit", event);
			store.set({
				anchor: null,
				hover: null
			});
			clearDrafts();
			if (parsed) reveal(parsed, "input-commit", event);
			return;
		}
		if (start === null && end === null) {
			setValue(null, "input-commit", event);
			store.set({
				anchor: null,
				hover: null
			});
			clearDrafts();
			return;
		}
		setValue(null, "input-commit", event);
		const drafts = ends.map((date, at) => date ? shortDate(date, localeOf(state)) : date === null ? "" : state.drafts[at]);
		const invalid = [false, false];
		invalid[1 - index] = state.invalid[1 - index];
		store.set({
			anchor: start ?? null,
			hover: start ?? null,
			drafts,
			draftFor: valueKey(store.get().value),
			invalid
		});
		if (parsed) reveal(parsed, "input-commit", event);
	}
	function pickValue(value, reason, event) {
		const state = store.get();
		if (!isPickable(state, value)) return false;
		const normalized = normalizeValue(state.mode, value);
		store.set({
			anchor: null,
			hover: null
		});
		clearDrafts();
		const changed = setValue(normalized, reason, event);
		const first = Array.isArray(normalized) ? normalized[0] : normalized;
		if (first && isISODate(first) && reason === "preset-press") reveal(first, reason, event);
		return changed;
	}
	function reset() {
		const { value, defaultValue } = context.options();
		if (keepsValueOnReset(value, defaultValue)) return;
		store.set({
			anchor: null,
			hover: null
		});
		clearDrafts();
		setValue(store.get().initial, "reset");
	}
	function restore(saved) {
		try {
			setValue(normalizeValue(store.get().mode, JSON.parse(saved)), "restore");
		} catch {}
	}
	return {
		isOpen: kit.isOpen,
		setOpen: kit.setOpen,
		open: kit.open,
		close: kit.close,
		toggle: kit.toggle,
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => {
			if (!isPickable(store.get(), value)) return false;
			store.set({
				anchor: null,
				hover: null
			});
			const before = store.get().value;
			const result = setValue(value, reason, event);
			const held = store.get().value;
			const asked = normalizeValue(store.get().mode, value);
			if (held !== before || valueKey(held) === valueKey(asked)) showValue();
			else if (result && context.options().value !== void 0) awaited = true;
			return result;
		},
		clear: ({ reason = "imperative", event } = {}) => pickValue(null, reason, event),
		getMonth: calendar.getMonth,
		setMonth: (month, { reason = "imperative", event } = {}) => setMonth(month, reason, event),
		previous: (options) => calendar.previous(options),
		next: (options) => calendar.next(options),
		focus: calendar.focus,
		internal: {
			...calendar.internal,
			show: control.show,
			hide: control.hide,
			popup,
			presentation,
			commit,
			setText,
			pickValue,
			reset,
			restore,
			submitted: () => submitted(store.get()),
			setFormDisabled: (formDisabled) => store.set({ formDisabled }),
			focusInput: () => (invalidInput() ?? inputElement())?.focus(),
			invalidInput,
			rootValidates: () => !!formInternals(element("root")),
			contentProps,
			anchorElement: () => inputElement() ?? element("trigger"),
			initialFocus() {
				const state = store.get();
				const content = popup.element();
				return element("day", state.focused ?? preferredDate(state)) ?? content;
			},
			inputKeydown(event, index) {
				if (event.key === "Enter") commit(index, event);
				else if (event.key === "ArrowDown" && event.altKey && !store.get().open) {
					event.preventDefault();
					control.show({
						event,
						by: "keyboard"
					});
				}
			}
		}
	};
}
var datePickerApi = datePickerApiBody;
var initialDatePickerState = (options) => {
	const calendar = calendarState(options);
	return {
		...calendar,
		...settings(options),
		...popupState(options),
		presentation: "popover",
		apple: initialApple(),
		drafts: [null, null],
		draftFor: "",
		invalid: [false, false],
		initial: normalizeValue(calendar.mode, options.defaultValue ?? null),
		hinted: false
	};
};
var syncDatePickerState = (options) => ({
	...calendarSync(options),
	...settings(options),
	...options.defaultValue === void 0 ? {} : { initial: normalizeValue(calendarSettings(options).mode, options.defaultValue) },
	...options.open === void 0 ? {} : { open: options.open }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-picker/date-picker-parts.js
var indexOf = (props) => props.end ? 1 : 0;
var invalidDateMessage = "Enter a valid date.";
function triggerLabel(state) {
	const label = state.mode === "range" ? "Choose dates" : "Choose date";
	const locale = localeOf(state);
	if (state.value === null) return label;
	if (state.mode === "range") {
		const [start, end] = state.value;
		return `${label}, ${formatDate(start, locale)} to ${formatDate(end, locale)}`;
	}
	return `${label}, ${formatDate(state.value, locale)}`;
}
var presetDisabled = (state, value) => !isPickable(state, value);
var datePickerSlots = (slot) => ({
	root: slot({
		state: (state) => ({
			value: state.value,
			mode: state.mode,
			open: state.open,
			disabled: isDisabled(state),
			readOnly: state.readOnly,
			invalid: invalidAt(state, 0) || invalidAt(state, 1)
		}),
		attrs: (state) => ({
			"data-mode": state.mode,
			...openAttrs(state.open),
			"data-disabled": isDisabled(state) ? "" : void 0,
			"data-readonly": state.readOnly ? "" : void 0,
			"data-invalid": invalidAt(state, 0) || invalidAt(state, 1) ? "" : void 0
		}),
		bind(el, { api, store }) {
			const cleanups = [api.internal.bindRoot(el), bindInternals(el, {
				value: () => isDisabled(store.get()) ? null : api.internal.submitted(),
				state: () => valueKey(store.get().value),
				restore: api.internal.restore,
				valueMissing: () => false,
				message: () => "",
				invalid: () => {
					const state = store.get();
					if (isDisabled(state) || !invalidAt(state, 0) && !invalidAt(state, 1)) return;
					return {
						flags: { badInput: true },
						message: invalidDateMessage,
						anchor: api.internal.invalidInput()
					};
				},
				focus: api.internal.focusInput,
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled,
				subscribe: store.subscribe
			})];
			return () => cleanups.forEach((cleanup) => cleanup?.());
		}
	}),
	input: slot({
		props: { end: "boolean" },
		state: (state, { props }) => ({
			invalid: invalidAt(state, indexOf(props)),
			disabled: isDisabled(state),
			readOnly: state.readOnly
		}),
		attrs: (state, { id, props }) => {
			const index = indexOf(props);
			const invalid = invalidAt(state, index);
			return {
				type: "text",
				value: textOf(state, index),
				autocomplete: "off",
				autocorrect: "off",
				spellcheck: "false",
				required: state.required ? "" : void 0,
				disabled: isDisabled(state) ? "" : void 0,
				readonly: state.readOnly ? "" : void 0,
				"aria-invalid": invalid ? "true" : void 0,
				"aria-describedby": state.hinted ? `${id}-hint` : void 0,
				"data-invalid": invalid ? "" : void 0,
				"data-disabled": isDisabled(state) ? "" : void 0
			};
		},
		on: {
			input: (event, { api, el, props }) => el && api.internal.setText(indexOf(props), el.value),
			keydown: (event, { api, props }) => api.internal.inputKeydown(event, indexOf(props)),
			focusout: (event, { api, props }) => api.internal.commit(indexOf(props), event)
		},
		bind(el, { api, store, props }) {
			const input = el;
			const write = () => {
				const state = store.get();
				const text = textOf(state, indexOf(props));
				if (input.value !== text) input.value = text;
				if (api.internal.rootValidates()) return;
				setComponentValidity(input, invalidAt(state, indexOf(props)) ? invalidDateMessage : "");
			};
			takeTypedText(input, () => {
				const state = store.get();
				return [textOf(state, indexOf(props)), textOf({
					...state,
					pageLocale: null
				}, indexOf(props))];
			}, () => {
				if (store.get().pageLocale === null) store.set({ pageLocale: pageLocale(input) ?? null });
				api.internal.setText(indexOf(props), input.value);
				if (!input.matches(":focus")) api.internal.commit(indexOf(props));
			});
			write();
			const unsubscribe = store.subscribe(write);
			return () => {
				unsubscribe();
				if (!input.isConnected) setComponentValidity(input, "");
			};
		}
	}),
	"hidden-input": slot({
		props: { end: "boolean" },
		attrs: (state, { props }) => ({
			type: "hidden",
			name: nameAt(state, indexOf(props)),
			value: dateAt(state, indexOf(props)) ?? "",
			form: state.form,
			disabled: isDisabled(state) ? "" : void 0
		}),
		bind: (el, { api, store, props }) => bindValueInput(el, {
			value: () => {
				const state = store.get();
				return state.mode === "range" ? state.value?.[indexOf(props)] ?? "" : state.value ?? "";
			},
			subscribe: store.subscribe,
			focus: api.internal.focusInput,
			reset: api.internal.reset,
			disabled: api.internal.setFormDisabled
		})
	}),
	trigger: slot({
		state: (state) => ({
			open: state.open,
			disabled: isDisabled(state)
		}),
		attrs: (state, { id }) => ({
			...popupTriggerAttrs(state, id, "dialog"),
			type: "button",
			"aria-label": triggerLabel(state),
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isDisabled(state) ? "" : void 0
		}),
		on: { keydown: (event, { api }) => api.internal.popup.triggerKeydown(event) },
		press({ api, store }, event) {
			if (isDisabled(store.get())) return;
			if (api.isOpen()) return api.internal.hide({
				reason: "trigger-press",
				event
			});
			api.internal.show({
				event,
				by: openerOf(event),
				reason: "trigger-press"
			});
		}
	}),
	content: slot({
		role: "dialog",
		props: {
			side: "string",
			align: "string",
			sideOffset: "number",
			alignOffset: "number",
			collisionPadding: "number",
			arrowPadding: "number",
			container: "value",
			anchor: "string",
			finalFocus: "string",
			keepMounted: "boolean"
		},
		connect: registerPopupElement,
		state: (state) => ({
			open: state.open,
			presentation: state.presentation
		}),
		present: (state, { props }) => state.mounted || !!props.keepMounted,
		attrs: (state, { id }) => ({
			...popupContentAttrs(state, id),
			"aria-label": state.mode === "range" ? "Choose dates" : "Choose date",
			"data-presentation": state.presentation
		}),
		on: { keydown(event, { api, el }) {
			if (ownsEvent(el, event)) api.internal.popup.keydown(event);
		} },
		bind(el, part) {
			const { internal } = part.api;
			return internal.presentation.bind(el, {
				anchor: () => contentAnchor(el, internal.contentProps().anchor, internal.anchorElement),
				position: () => placementOptions(internal.contentProps(), { align: "start" }),
				rendered: (listener) => onProps(part, listener),
				initialFocus: internal.initialFocus
			});
		}
	}),
	viewport: slot({ present: (state) => state.presentation === "sheet" }),
	hint: slot({
		state: (state) => {
			const { placeholder, example } = datePattern(localeOf(state));
			return {
				placeholder,
				example
			};
		},
		attrs: (state, { id }) => ({ id: `${id}-hint` }),
		bind: (el, { store }) => flagWhileBound(store, "hinted")
	}),
	clear: slot({
		state: (state) => ({
			empty: state.value === null && state.anchor === null,
			disabled: isDisabled(state) || state.readOnly
		}),
		attrs: (state) => ({
			type: "button",
			disabled: isDisabled(state) || state.readOnly ? "" : void 0,
			"data-empty": state.value === null && state.anchor === null ? "" : void 0
		}),
		press({ api }, event) {
			api.internal.pickValue(null, "clear-press", event);
			api.internal.focusInput();
		}
	}),
	preset: slot({
		props: { value: "list" },
		state: (state, { props }) => ({
			selected: valueKey(state.value) === valueKey(normalizeValue(state.mode, props.value)),
			disabled: presetDisabled(state, props.value)
		}),
		attrs: (state, { props }) => {
			const selected = valueKey(state.value) === valueKey(normalizeValue(state.mode, props.value));
			return {
				type: "button",
				disabled: presetDisabled(state, props.value) ? "" : void 0,
				"aria-pressed": String(selected),
				"data-selected": selected ? "" : void 0
			};
		},
		press({ api, props, store }, event) {
			if (presetDisabled(store.get(), props.value)) return;
			api.internal.pickValue(props.value, "preset-press", event);
			if (store.get().closeOnSelect) api.internal.hide({
				reason: "preset-press",
				event
			});
		}
	}),
	...asCalendar(calendarSlots(slot))
});
function asCalendar(slots) {
	for (const key in slots) {
		const attrs = slots[key].attrs;
		slots[key] = {
			...slots[key],
			attrs: (...args) => ({
				"data-slot": `calendar-${key}`,
				...attrs?.(...args)
			})
		};
	}
	return slots;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/date-picker/date-picker.js
function createDatePickerController() {
	return createController();
}
var datePicker = /* @__PURE__ */ definePrimitive({
	name: "date-picker",
	options: {
		month: "string",
		defaultMonth: "string",
		min: "string",
		max: "string",
		unavailable: "list",
		disabled: "boolean",
		readOnly: "boolean",
		months: "number",
		pageBy: "string",
		locale: "string",
		weekStartsOn: "number",
		weekdayFormat: "string",
		monthFormat: "string",
		fixedWeeks: "boolean",
		showOutsideDays: "boolean",
		today: "string",
		timeZone: "string",
		minDays: "number",
		maxDays: "number",
		allowUnavailable: "boolean",
		container: "value",
		mode: "string",
		value: "list",
		defaultValue: "list",
		onValueChange: "callback",
		onMonthChange: "callback",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		closeOnSelect: "boolean",
		presentation: "string",
		name: "string",
		startName: "string",
		endName: "string",
		form: "string",
		required: "boolean",
		controller: "value",
		dismissible: "boolean",
		onDismissAttempt: "callback"
	},
	state: initialDatePickerState,
	controlled: [
		"value",
		"month",
		"open"
	],
	sync: syncDatePickerState,
	api: datePickerApi,
	slots: (slot) => datePickerSlots(slot),
	agent: {
		actions: [
			"setOpen",
			"setValue",
			"clear",
			"setMonth",
			"previous",
			"next"
		],
		items: () => []
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/calendar-context.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var CalendarContext = import_react.createContext(null);
var GridContext = import_react.createContext(null);
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/calendar.js
var import_jsx_runtime = require_jsx_runtime();
function useCalendar(part) {
	const context = import_react.useContext(CalendarContext);
	if (!context) throw new Error(`${part} must be used inside <Calendar> or <DatePickerContent>.`);
	return context;
}
function useGrid(part) {
	const context = import_react.useContext(GridContext);
	if (!context) throw new Error(`${part} must be used inside <CalendarGrid>.`);
	return context;
}
function CalendarHeading({ children = label, ...props }) {
	return usePart(useCalendar("CalendarHeading"), "heading", {}, {
		...props,
		children
	}, "h2");
}
var label = (state) => state.label;
function useSelect(name, part, { render, children = options, ...props }) {
	const select = ({ value, ...attrs }, state) => renderElement("select", {
		...attrs,
		defaultValue: value
	}, render, state);
	return usePart(useCalendar(part), name, {}, {
		...props,
		children,
		render: select
	}, "select");
}
var options = (state) => state.options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
	value: option.value,
	disabled: option.disabled,
	children: option.label
}, option.value));
function CalendarMonthSelect(props) {
	return useSelect("month-select", "CalendarMonthSelect", props);
}
function CalendarYearSelect(props) {
	return useSelect("year-select", "CalendarYearSelect", props);
}
function useStep(name, part, { children, ...props }) {
	const content = children ?? (name === "previous" ? "‹" : "›");
	return usePart(useCalendar(part), name, {}, {
		...props,
		children: content
	}, "button");
}
function CalendarPrevious(props) {
	return useStep("previous", "CalendarPrevious", props);
}
function CalendarNext(props) {
	return useStep("next", "CalendarNext", props);
}
function CalendarGrid({ offset = 0, children = defaultGrid, ...props }) {
	const content = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GridScope, {
		offset,
		state,
		children: typeof children === "function" ? children(state) : children
	});
	return usePart(useCalendar("CalendarGrid"), "grid", {
		offset,
		id: String(offset)
	}, {
		...props,
		children: content
	}, "table");
}
var defaultGrid = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarWeekdays, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarWeeks, {})] });
function GridScope({ offset, state, children }) {
	const grid = import_react.useMemo(() => ({
		offset,
		state
	}), [
		offset,
		state.month,
		state.weeks
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GridContext.Provider, {
		value: grid,
		children
	});
}
function CalendarWeekdays({ children, ...props }) {
	const calendar = useCalendar("CalendarWeekdays");
	const { offset, state } = useGrid("CalendarWeekdays");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
			...slotIn(calendar, "weekdays", { id: String(offset) }),
			children: state.weekdays.map((weekday, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: children ? children(index) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarWeekday, { index }) }, weekday))
		})
	});
}
function CalendarWeekday({ index, children = label, ...props }) {
	const { offset } = useGrid("CalendarWeekday");
	const part = {
		index,
		id: `${offset}-${index}`
	};
	return usePart(useCalendar("CalendarWeekday"), "weekday", part, {
		scope: "col",
		...props,
		children
	}, "th");
}
function CalendarWeeks({ children, ...props }) {
	const calendar = useCalendar("CalendarWeeks");
	const { offset, state } = useGrid("CalendarWeeks");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
		...props,
		children: state.weeks.map((week, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
			...slotIn(calendar, "week", { id: `${offset}-${index}` }),
			children: week.map((cell) => cell.hidden ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {}, cell.date) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: children ? children(cell) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDay, { value: cell.date }) }, cell.date))
		}, week[0].date))
	});
}
function CalendarDay({ value, children = label, ...props }) {
	const part = {
		value,
		offset: import_react.useContext(GridContext)?.offset ?? 0
	};
	return usePart(useCalendar("CalendarDay"), "day", part, {
		...props,
		children
	}, "td");
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/date-picker.js
var parts = createParts(datePicker, { clear: "button" });
var DatePickerContext = import_react.createContext(null);
var ContainerContext = import_react.createContext(void 0);
function useDatePicker(part) {
	const context = import_react.useContext(DatePickerContext);
	if (!context) throw new Error(`${part} must be used inside <DatePicker>.`);
	return context;
}
function DatePicker({ mode, value, defaultValue, onValueChange, month, defaultMonth, onMonthChange, open, defaultOpen, onOpenChange, onOpenChangeComplete, closeOnSelect, presentation, dismissible, onDismissAttempt, min, max, unavailable, disabled, readOnly, months, pageBy, locale, weekStartsOn, weekdayFormat, monthFormat, fixedWeeks, showOutsideDays, today, timeZone, minDays, maxDays, allowUnavailable, name, startName, endName, form, required, container, controller, debug, children, ...props }) {
	const field = useFieldControl();
	const picker = usePrimitive(datePicker, {
		mode,
		value,
		defaultValue,
		onValueChange,
		month,
		defaultMonth,
		onMonthChange,
		open,
		defaultOpen,
		onOpenChange,
		onOpenChangeComplete,
		closeOnSelect,
		presentation,
		dismissible,
		onDismissAttempt,
		min,
		max,
		unavailable,
		disabled: disabled || field?.disabled,
		readOnly,
		months,
		pageBy,
		locale,
		weekStartsOn,
		weekdayFormat,
		monthFormat,
		fixedWeeks,
		showOutsideDays,
		today,
		timeZone,
		minDays,
		maxDays,
		allowUnavailable,
		name: name ?? field?.name,
		startName,
		endName,
		form,
		required,
		controller,
		debug
	});
	const context = import_react.useMemo(() => extendHandle(picker, { field }), [picker, field]);
	const content = (state) => {
		const range = state.mode === "range";
		const submitsStart = range ? startName ?? name ?? field?.name : name ?? field?.name;
		const submitsEnd = range && (endName ?? name ?? field?.name);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			children === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerInput, {}),
				range && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerInput, { end: true }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerTrigger, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerContent, {})
			] }) : typeof children === "function" ? children(state) : children,
			submitsStart && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { ...slotIn(picker, "hidden-input", { id: "start" }) }),
			submitsEnd && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { ...slotIn(picker, "hidden-input", {
				end: true,
				id: "end"
			}) })
		] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerContext.Provider, {
		value: context,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarContext.Provider, {
			value: picker,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
				value: container,
				children: usePart(picker, "root", {}, {
					...props,
					children: content
				})
			})
		})
	});
}
function DatePickerInput({ end, render, ...props }) {
	const picker = useDatePicker("DatePickerInput");
	const input = (merged, state) => {
		const field = picker.field && !end ? picker.field : void 0;
		const [own, element] = field ? ownDescription(merged, render) : [merged, render];
		const { value, ...rest } = field ? field.props(own) : own;
		return renderElement("input", {
			...rest,
			defaultValue: value
		}, element, state);
	};
	return usePart(picker, "input", {
		end,
		id: end ? "end" : "start"
	}, {
		...props,
		render: input
	}, "input");
}
var calendarIcon = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	width: "16",
	height: "16",
	viewBox: "0 0 16 16",
	fill: "none",
	stroke: "currentColor",
	"aria-hidden": "true",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: "2",
		y: "3",
		width: "12",
		height: "11",
		rx: "1.5"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 6.5h12M5.5 1.5v3M10.5 1.5v3" })]
});
function DatePickerTrigger({ children = calendarIcon, ...props }) {
	return usePart(useDatePicker("DatePickerTrigger"), "trigger", {}, {
		...props,
		children
	}, "button");
}
function DatePickerContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, finalFocus, keepMounted, container, render, children, ...props }) {
	const picker = useDatePicker("DatePickerContent");
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const content = {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor,
		finalFocus,
		keepMounted
	};
	const { months } = picker.state;
	const body = children === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPrevious, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarHeading, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarNext, {})
	] }), Array.from({ length: months }, (_, offset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarGrid, { offset }, offset))] }) : children;
	const element = usePart(picker, "content", content, {
		...props,
		children: body,
		render: sheetViewport(picker, render)
	});
	return element && renderPopup(element, target);
}
function DatePickerHint({ children = placeholder, ...props }) {
	return usePart(useDatePicker("DatePickerHint"), "hint", {}, {
		...props,
		children
	}, "span");
}
var placeholder = (state) => state.placeholder;
var DatePickerClear = parts.Clear;
function DatePickerPreset({ value, ...props }) {
	return usePart(datePicker, "preset", {
		value,
		id: JSON.stringify(value)
	}, props, "button");
}
//#endregion
export { CalendarDay, CalendarGrid, CalendarHeading, CalendarMonthSelect, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks, CalendarYearSelect, DatePicker, DatePickerClear, DatePickerContent, DatePickerHint, DatePickerInput, DatePickerPreset, DatePickerTrigger, createDatePickerController };

//# sourceMappingURL=@ui-sdk_react_date-picker.js.map