const clean = (value: number) => Number(value.toPrecision(12));

/**
 * The ticks of the value axis, lowest first (PLAN.md D84). The axis holds zero, unless every value
 * is above two thirds of the largest value. Steps are round, whole for whole data, and give 3 to 5 ticks.
 */
export function lineChartTicks(values: readonly number[]): number[] {
	if (values.length === 0) return [];
	let smallest = Number.POSITIVE_INFINITY;
	let largest = Number.NEGATIVE_INFINITY;
	let whole = true;
	for (const value of values) {
		smallest = Math.min(smallest, value);
		largest = Math.max(largest, value);
		whole &&= Number.isInteger(value);
	}
	const raised = smallest > 0 && clean(smallest / largest) > clean(2 / 3);
	let low = raised ? smallest : Math.min(0, smallest);
	let high = raised ? largest : Math.max(0, largest);
	if (high - low <= high * 1e-10) {
		if (raised) {
			const pad = whole ? Math.max(1, Math.round(largest * 0.1)) : Math.max(Number.MIN_VALUE, largest * 0.1);
			low -= pad;
			high = Math.min(Number.MAX_VALUE, high + pad);
		} else high = low + 1;
	}
	const exponent = Math.floor(Math.log10(high - low));
	let best: { first: number; intervals: number; step: number; waste: number } | undefined;
	for (let offset = -2; offset <= 1; offset++) {
		for (const factor of [1, 2, 2.5, 5]) {
			const step = clean(factor * Math.max(Number.MIN_VALUE, 10 ** (exponent + offset)));
			if (!Number.isFinite(step) || (whole && !Number.isInteger(step))) continue;
			const first = Math.floor(clean(low / step));
			const intervals = Math.max(2, Math.ceil(clean(high / step)) - first);
			if (intervals > 4) continue;
			const start = clean(first * step);
			const end = clean((first + intervals) * step);
			if (!Number.isFinite(start) || !Number.isFinite(end) || start > low || end < high) continue;
			const waste = clean(intervals * step - (high - low));
			if (!best || waste < best.waste || (waste === best.waste && intervals < best.intervals)) {
				best = { first, intervals, step, waste };
			}
		}
	}
	if (!best) {
		if (low < 0 && high > 0) return [low, 0, high];
		return [low, low + (high - low) / 2, high];
	}
	const { first, intervals, step } = best;
	return Array.from({ length: intervals + 1 }, (_, index) => clean((first + index) * step));
}
