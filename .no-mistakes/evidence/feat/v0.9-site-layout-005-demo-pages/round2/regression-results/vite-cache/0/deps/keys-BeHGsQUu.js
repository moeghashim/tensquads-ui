import { t as isComposing } from "./events-BafrhMsG.js";
import { a as roundTo, n as decimalsOf } from "./steps-DiSv2-de.js";
import { r as numberFormatter } from "./format-CW_bN4ju.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/number/parse.js
var minusSigns = /[\u2212\u2012\u2013\uFE63\uFF0D]/g;
var plusSigns = /[\uFE62\uFF0B]/g;
var fullWidth = /[\uFF10-\uFF19\uFF0C\uFF0E]/g;
var halfWidth = (char) => String.fromCharCode(char.charCodeAt(0) - 65248);
var formatCharacters = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
var spaces = /[\s\u00A0\u202F]/g;
var apostrophes = /['\u2019]/g;
var symbolCache = /* @__PURE__ */ new Map();
function symbolsOf(locale, options) {
	const key = `${locale ?? ""}|${JSON.stringify(options)}`;
	const cached = symbolCache.get(key);
	if (cached) return cached;
	const formatter = numberFormatter(locale, options);
	const samples = [
		-12345.6,
		12345.6,
		0,
		1,
		2,
		3,
		5,
		11,
		21,
		22,
		1.5,
		.1
	];
	const words = /* @__PURE__ */ new Map();
	const parts = samples.flatMap((sample) => {
		const sampleParts = formatter.formatToParts(sample);
		const key2 = wordKey(formatter.format(sample));
		if (Number.isInteger(sample) && sample > 0 && !words.has(key2) && !sampleParts.some((part) => part.type === "integer")) words.set(key2, sample);
		return sampleParts;
	});
	const find = (type) => parts.find((part) => part.type === type)?.value;
	const numbering = formatter.resolvedOptions().numberingSystem;
	const separators = numberFormatter(locale, {
		numberingSystem: numbering,
		minimumFractionDigits: 1
	}).formatToParts(12345.6);
	const separator = (type) => find(type) ?? separators.find((part) => part.type === type)?.value;
	const strip = parts.filter((part) => [
		"currency",
		"percentSign",
		"unit",
		"literal",
		"plusSign"
	].includes(part.type)).map((part) => part.value.trim()).filter(Boolean);
	const digitFormatter = numberFormatter(locale, {
		useGrouping: false,
		numberingSystem: numbering
	});
	const digits = /* @__PURE__ */ new Map();
	for (let digit = 0; digit < 10; digit++) digits.set(digitFormatter.format(digit), String(digit));
	const symbols = {
		group: separator("group") ?? ",",
		decimal: separator("decimal") ?? ".",
		strip: [...new Set(strip)].sort((a, b) => b.length - a.length),
		digits,
		divisor: options.style === "percent" ? 100 : 1,
		words
	};
	symbolCache.set(key, symbols);
	return symbols;
}
var wordKey = (text) => text.replace(formatCharacters, "").replace(minusSigns, "-").replace(spaces, "");
function wordValue(text, symbols) {
	const key = wordKey(text);
	const negative = key.startsWith("-");
	const value = symbols.words.get(negative ? key.slice(1) : key);
	return value === void 0 ? void 0 : negative ? -value : value;
}
var parenthesized = /^\s*\(.*\)\s*$/;
function normalize(text, symbols) {
	let result = text.replace(formatCharacters, "").replace(minusSigns, "-").replace(plusSigns, "+").replace(fullWidth, halfWidth);
	const negative = parenthesized.test(result);
	result = Array.from(result, (char) => symbols.digits.get(char) ?? char).join("");
	for (const symbol of symbols.strip) result = result.split(symbol).join("");
	const groupIsSpace = symbols.group.trim() === "";
	const decimalAt = result.indexOf(symbols.decimal);
	if (!groupIsSpace && decimalAt !== -1 && result.includes(symbols.group, decimalAt + 1)) return "?";
	result = groupIsSpace ? result.replace(spaces, "") : result.split(symbols.group).join("").replace(spaces, "");
	if (symbols.group === "'" || symbols.group === "’") result = result.replace(apostrophes, "");
	if (symbols.decimal !== ".") {
		if (symbols.group === ".") result = result.split(".").join("");
		result = result.split(symbols.decimal).join(".");
	}
	if (/^\d.*-$/.test(result)) result = `-${result.slice(0, -1)}`;
	result = result.replace(/^\+/, "");
	return negative ? `-${result.replace(/[()]/g, "")}` : result;
}
var complete = /^-?(\d+\.?\d*|\.\d+)$/;
var partial = /^-?\d*\.?\d*$/;
function parseNumber(text, locale, format) {
	const symbols = symbolsOf(locale, format ?? {});
	const word = wordValue(text, symbols);
	if (word !== void 0) return word / symbols.divisor;
	const normalized = normalize(text, symbols);
	if (!complete.test(normalized)) return null;
	const value = Number(normalized) / symbols.divisor;
	return Number.isFinite(value) ? roundTo(value, decimalsOf(Number(normalized)) + 2) : null;
}
function isPartialNumber(text, locale, format, { allowNegative = true } = {}) {
	const symbols = symbolsOf(locale, format ?? {});
	const word = wordValue(text, symbols);
	if (word !== void 0) return allowNegative || word >= 0;
	const normalized = normalize(text, symbols);
	if (!partial.test(normalized)) return false;
	return allowNegative || !normalized.startsWith("-");
}
function parseRange(value) {
	const parts = value.split("/").map((part) => part.trim() === "" ? NaN : Number(part));
	return parts.every(Number.isFinite) ? parts : null;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/number/keys.js
function stepFromKey(event, { orientation = "horizontal", dir = "ltr", arrows = "all" } = {}) {
	if (isComposing(event)) return null;
	if (event.key === "Home") return { bound: "min" };
	if (event.key === "End") return { bound: "max" };
	if (event.key === "PageUp" || event.key === "PageDown") return {
		direction: event.key === "PageUp" ? 1 : -1,
		size: "large"
	};
	const flip = dir === "rtl" && orientation === "horizontal" ? -1 : 1;
	const vertical = arrows === "horizontal" ? 0 : event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
	const horizontal = arrows === "vertical" ? 0 : event.key === "ArrowRight" ? flip : event.key === "ArrowLeft" ? -flip : 0;
	const direction = vertical || horizontal;
	if (!direction) return null;
	return {
		direction,
		size: event.shiftKey ? "large" : event.altKey ? "small" : "step"
	};
}
//#endregion
export { parseRange as i, isPartialNumber as n, parseNumber as r, stepFromKey as t };

//# sourceMappingURL=keys-BeHGsQUu.js.map