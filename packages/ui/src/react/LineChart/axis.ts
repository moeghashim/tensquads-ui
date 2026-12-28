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
	const raised = largest > 0 && smallest > (largest * 2) / 3;
	let low = raised ? smallest : Math.min(0, smallest);
	let high = raised ? largest : Math.max(0, largest);
	if (low === high) {
		if (raised) {
			const pad = whole ? Math.max(1, Math.round(largest * 0.1)) : largest * 0.1;
			low -= pad;
			high += pad;
		} else high = low + 1;
	}
	const exponent = Math.floor(Math.log10(high - low));
	let best: { first: number; intervals: number; step: number; waste: number } | undefined;
	for (let power = exponent - 2; power <= exponent + 1; power++) {
		for (const factor of [1, 2, 2.5, 5]) {
			const step = clean(factor * 10 ** power);
			if (whole && !Number.isInteger(step)) continue;
			const first = Math.floor(clean(low / step));
			const intervals = Math.max(2, Math.ceil(clean(high / step)) - first);
			if (intervals > 4) continue;
			const waste = clean(intervals * step - (high - low));
			if (!best || waste < best.waste || (waste === best.waste && intervals < best.intervals)) {
				best = { first, intervals, step, waste };
			}
		}
	}
	if (!best) return [low, clean((low + high) / 2), high];
	const { first, intervals, step } = best;
	return Array.from({ length: intervals + 1 }, (_, index) => clean((first + index) * step));
}
