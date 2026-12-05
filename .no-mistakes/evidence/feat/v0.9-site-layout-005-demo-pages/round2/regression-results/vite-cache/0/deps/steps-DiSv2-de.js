//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/number/steps.js
function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max);
}
function decimalsOf(value) {
	if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
	const [mantissa, exponent] = String(value).toLowerCase().split("e");
	const decimals = (mantissa.split(".")[1] ?? "").length;
	return Math.max(0, decimals - Number(exponent ?? 0));
}
function roundTo(value, decimals) {
	return Number(value.toFixed(Math.min(decimals, 100)));
}
function stepCount(distance, step) {
	return Number((distance / step).toPrecision(15));
}
function stepBase(range) {
	return Number.isFinite(range.min) ? range.min : 0;
}
function precisionOf(range) {
	return Math.max(decimalsOf(range.step), decimalsOf(stepBase(range)));
}
function maxOnGrid(range) {
	if (!Number.isFinite(range.max) || !(range.step > 0)) return range.max;
	const base = stepBase(range);
	return roundTo(base + Math.floor(stepCount(range.max - base, range.step)) * range.step, precisionOf(range));
}
function onGrid(value, range, round = Math.round) {
	if (!(range.step > 0)) return value;
	const base = stepBase(range);
	return roundTo(base + round(stepCount(value - base, range.step)) * range.step, precisionOf(range));
}
function snapToStep(value, range) {
	if (!(range.step > 0)) return clamp(value, range.min, range.max);
	return roundTo(clamp(onGrid(value, range), range.min, maxOnGrid(range)), precisionOf(range));
}
function stepValue(value, steps, range) {
	if (!(range.step > 0)) return clamp(value + steps, range.min, range.max);
	const base = stepBase(range);
	const position = stepCount(value - base, range.step);
	return roundTo(clamp(base + ((Number.isInteger(position) ? position : steps > 0 ? Math.floor(position) : Math.ceil(position)) + steps) * range.step, range.min, maxOnGrid(range)), precisionOf(range));
}
function stepOnGrid(value, move, range) {
	if (move.size === "large") return snapToStep(clamp(value + move.direction * (range.largeStep ?? range.step * 10), range.min, range.max), range);
	if (move.size === "small" && range.smallStep) return stepValue(value, move.direction, {
		...range,
		step: range.smallStep
	});
	return stepValue(value, move.direction, range);
}
//#endregion
export { roundTo as a, stepValue as c, onGrid as i, decimalsOf as n, snapToStep as o, maxOnGrid as r, stepOnGrid as s, clamp as t };

//# sourceMappingURL=steps-DiSv2-de.js.map