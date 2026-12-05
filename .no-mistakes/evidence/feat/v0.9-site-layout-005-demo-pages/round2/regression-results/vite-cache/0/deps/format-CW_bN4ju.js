import { n as decimalsOf } from "./steps-DiSv2-de.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/number/format.js
var formatters = /* @__PURE__ */ new Map();
function numberFormatter(locale, options = {}) {
	const key = `${locale ?? ""}|${JSON.stringify(options)}`;
	let formatter = formatters.get(key);
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale, options);
		formatters.set(key, formatter);
	}
	return formatter;
}
var defaultDecimals = /* @__PURE__ */ new WeakMap();
function intlDecimals(format) {
	const formatter = numberFormatter(void 0, format);
	let decimals = defaultDecimals.get(formatter);
	if (decimals === void 0) {
		decimals = formatter.resolvedOptions().maximumFractionDigits ?? 0;
		defaultDecimals.set(formatter, decimals);
	}
	return decimals;
}
function displayOptions(format, step) {
	const options = { ...format };
	if (options.maximumFractionDigits === void 0 && options.maximumSignificantDigits === void 0) {
		const decimals = decimalsOf(step) + (options.style === "percent" ? -2 : 0);
		options.maximumFractionDigits = Math.max(options.minimumFractionDigits ?? 0, decimals, intlDecimals(format));
	}
	return options;
}
function formatNumber(value, locale, format) {
	if (value === null || !Number.isFinite(value)) return "";
	if (typeof format === "function") return format(value);
	const formatter = numberFormatter(locale, format);
	const text = formatter.format(value);
	if (value < 0 && !formatter.formatToParts(value).some((part) => part.type === "integer")) {
		const parts = formatter.formatToParts(-3);
		const sign = parts.findIndex((part) => part.type === "minusSign");
		return `${parts.slice(0, sign + 1).map((part) => part.value).join("")}${text}`;
	}
	return text;
}
//#endregion
export { formatNumber as n, numberFormatter as r, displayOptions as t };

//# sourceMappingURL=format-CW_bN4ju.js.map