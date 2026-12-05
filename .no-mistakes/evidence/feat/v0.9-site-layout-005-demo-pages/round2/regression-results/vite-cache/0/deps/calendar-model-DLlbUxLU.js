import { E as weekday, S as monthGrid, d as addMonths, f as addYears, h as daysBetween, p as clampDate, u as addDays, v as endOfWeek, w as startOfWeek, y as isISODate } from "./parse-Da19lYvC.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/calendar/calendar-model.js
function matchesDate(date, matchers) {
	if (!matchers) return false;
	return (Array.isArray(matchers) ? matchers : [matchers]).some((matcher) => matchesOne(date, matcher));
}
function matchesOne(date, matcher) {
	if (typeof matcher === "string") return date === matcher;
	if (typeof matcher === "function") return matcher(date);
	if ("from" in matcher) return date >= matcher.from && date <= matcher.to;
	if ("weekday" in matcher) return matcher.weekday.includes(weekday(date));
	if ("before" in matcher) return date < matcher.before;
	return date > matcher.after;
}
var monthOf = (date) => date.slice(0, 7);
var addMonthsTo = (month, months) => monthOf(addMonths(`${month}-01`, months));
var isISOMonth = (value) => typeof value === "string" && /^\d{4}-\d{2}$/.test(value) && isISODate(`${value}-01`);
function selectedDates(value) {
	if (typeof value === "string") return isISODate(value) ? [value] : [];
	if (!Array.isArray(value)) return [];
	return value.filter(isISODate).sort();
}
function normalizeValue(mode, value) {
	const dates = selectedDates(value);
	if (mode === "multiple") return [...new Set(dates)];
	if (mode === "range") return dates.length === 2 ? [dates[0], dates[1]] : null;
	return dates[0] ?? null;
}
function isAllowedRange(start, end, rules) {
	const length = daysBetween(start, end) + 1;
	if (rules.minDays !== void 0 && length < rules.minDays) return false;
	if (rules.maxDays !== void 0 && length > rules.maxDays) return false;
	if (rules.allowUnavailable) return true;
	for (let date = start; date <= end; date = addDays(date, 1)) if (rules.isUnavailable(date)) return false;
	return true;
}
function rangeTo(anchor, date, rules) {
	const range = date < anchor ? [date, anchor] : [anchor, date];
	return isAllowedRange(range[0], range[1], rules) ? range : null;
}
function pressRange(anchor, date, rules) {
	if (anchor === null) return {
		anchor: date,
		value: void 0
	};
	const value = rangeTo(anchor, date, rules);
	return value ? {
		anchor: null,
		value
	} : {
		anchor,
		value: void 0
	};
}
function dateForKey(event, from, options) {
	const back = options.rtl ? 1 : -1;
	switch (event.key) {
		case "ArrowLeft": return addDays(from, back);
		case "ArrowRight": return addDays(from, -back);
		case "ArrowUp": return addDays(from, -7);
		case "ArrowDown": return addDays(from, 7);
		case "Home": return startOfWeek(from, options.weekStartsOn);
		case "End": return endOfWeek(from, options.weekStartsOn);
		case "PageUp": return event.shiftKey ? addYears(from, -1) : addMonths(from, -1);
		case "PageDown": return event.shiftKey ? addYears(from, 1) : addMonths(from, 1);
	}
}
function moveDate(event, from, options) {
	const to = dateForKey(event, from, options);
	return to === void 0 ? void 0 : clampDate(to, options.min, options.max);
}
function monthToShow(date, first, count, pageBy) {
	const target = monthOf(date);
	const last = addMonthsTo(first, count - 1);
	if (target >= first && target <= last) return first;
	const offset = monthsBetween(first, target);
	if (pageBy === "page") return addMonthsTo(first, Math.floor(offset / count) * count);
	return target < first ? target : addMonthsTo(target, -(count - 1));
}
function monthsBetween(from, to) {
	const [fromYear, fromMonth] = from.split("-").map(Number);
	const [toYear, toMonth] = to.split("-").map(Number);
	return (toYear - fromYear) * 12 + toMonth - fromMonth;
}
function gridWeeks(month, options) {
	return monthGrid(`${month}-01`, options).map((week) => week.map((date) => {
		const outside = monthOf(date) !== month;
		return {
			date,
			outside,
			hidden: outside && (!options.showOutsideDays || (date < `${month}-01` ? !options.first : !options.last))
		};
	}));
}
function visibleRange(first, count) {
	return {
		start: `${first}-01`,
		end: addDays(`${addMonthsTo(first, count)}-01`, -1)
	};
}
//#endregion
export { matchesDate as a, moveDate as c, rangeTo as d, selectedDates as f, isISOMonth as i, normalizeValue as l, gridWeeks as n, monthOf as o, visibleRange as p, isAllowedRange as r, monthToShow as s, addMonthsTo as t, pressRange as u };

//# sourceMappingURL=calendar-model-DLlbUxLU.js.map