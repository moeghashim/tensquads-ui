//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/motion/rubber-band.js
var iosRubberBandCoefficient = .55;
function rubberBand(overshoot, dimension, coefficient = iosRubberBandCoefficient) {
	if (overshoot <= 0) return 0;
	return (1 - 1 / (overshoot * coefficient / dimension + 1)) * dimension;
}
function rubberBandInverse(shown, dimension, coefficient = iosRubberBandCoefficient) {
	if (shown <= 0) return 0;
	return (1 / (1 - Math.min(shown / dimension, .999999)) - 1) * dimension / coefficient;
}
function rubberBandSlope(overshoot, dimension, coefficient = iosRubberBandCoefficient) {
	if (overshoot <= 0) return 1;
	const base = overshoot * coefficient / dimension + 1;
	return coefficient / (base * base);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/motion/velocity.js
var defaults = {
	horizon: 70,
	staleAfter: 40,
	maxSpeed: 8,
	capacity: 20
};
function leastSquaresVelocity(times, positions, start = 0, end = times.length) {
	const count = end - start;
	if (count < 2) return 0;
	const newest = times[end - 1];
	if (count < 4) return linearSlope(times, positions, start, end);
	let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0;
	let x0 = 0, x1 = 0, x2 = 0;
	for (let index = start; index < end; index++) {
		const t = times[index] - newest;
		const x = positions[index];
		const t2 = t * t;
		s0 += 1;
		s1 += t;
		s2 += t2;
		s3 += t2 * t;
		s4 += t2 * t2;
		x0 += x;
		x1 += x * t;
		x2 += x * t2;
	}
	const determinant = s0 * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s3 * s2) + s2 * (s1 * s3 - s2 * s2);
	if (Math.abs(determinant) < 1e-9) return linearSlope(times, positions, start, end);
	return (s0 * (x1 * s4 - s3 * x2) - x0 * (s1 * s4 - s3 * s2) + s2 * (s1 * x2 - x1 * s2)) / determinant;
}
function linearSlope(times, positions, start, end) {
	let meanTime = 0, meanPosition = 0;
	const count = end - start;
	for (let index = start; index < end; index++) {
		meanTime += times[index] / count;
		meanPosition += positions[index] / count;
	}
	let covariance = 0, variance = 0;
	for (let index = start; index < end; index++) {
		const dt = times[index] - meanTime;
		covariance += dt * (positions[index] - meanPosition);
		variance += dt * dt;
	}
	return variance > 0 ? covariance / variance : 0;
}
function createVelocityTracker(options = {}) {
	const { horizon, staleAfter, maxSpeed, capacity } = {
		...defaults,
		...options
	};
	const times = new Float64Array(capacity);
	const positions = new Float64Array(capacity);
	const windowTimes = new Float64Array(capacity);
	const windowPositions = new Float64Array(capacity);
	let count = 0;
	let newestIndex = -1;
	function add(time, position) {
		if (count > 0 && time <= times[newestIndex]) return;
		newestIndex = (newestIndex + 1) % capacity;
		times[newestIndex] = time;
		positions[newestIndex] = position;
		count = Math.min(count + 1, capacity);
	}
	function velocity(now) {
		if (count < 2) return 0;
		const newest = times[newestIndex];
		if (now - newest > staleAfter) return 0;
		let windowCount = 0;
		for (let age = count - 1; age >= 0; age--) {
			const index = (newestIndex - age + capacity) % capacity;
			if (newest - times[index] > horizon) continue;
			windowTimes[windowCount] = times[index];
			windowPositions[windowCount] = positions[index];
			windowCount++;
		}
		const fitted = leastSquaresVelocity(windowTimes, windowPositions, 0, windowCount);
		return Math.max(-maxSpeed, Math.min(maxSpeed, fitted));
	}
	function reset() {
		count = 0;
		newestIndex = -1;
	}
	return {
		add,
		velocity,
		reset
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/motion/projection.js
function projectDistance(velocity, rate) {
	return velocity * rate / (1 - rate);
}
function chooseSnapTarget(input) {
	const { extent, velocity, candidates } = input;
	if (Math.abs(velocity) < input.minFlingVelocity) return nearestIndex(candidates, extent);
	const projected = extent + projectDistance(velocity, input.rate);
	const nextInDirection = firstBeyond(candidates, extent, Math.sign(velocity));
	let target = nearestIndex(candidates, projected);
	if ((velocity > 0 ? candidates[target] <= extent + .5 : candidates[target] >= extent - .5) && nextInDirection !== -1) target = nextInDirection;
	if (!input.skipSnapPoints && nextInDirection !== -1) target = velocity > 0 ? Math.min(target, nextInDirection) : Math.max(target, nextInDirection);
	return target;
}
function nearestIndex(candidates, value) {
	let best = 0;
	for (let index = 1; index < candidates.length; index++) if (Math.abs(candidates[index] - value) < Math.abs(candidates[best] - value)) best = index;
	return best;
}
function firstBeyond(candidates, extent, direction) {
	if (direction > 0) return candidates.findIndex((candidate) => candidate > extent + .5);
	for (let index = candidates.length - 1; index >= 0; index--) if (candidates[index] < extent - .5) return index;
	return -1;
}
//#endregion
export { rubberBand as a, createVelocityTracker as i, nearestIndex as n, rubberBandInverse as o, projectDistance as r, rubberBandSlope as s, chooseSnapTarget as t };

//# sourceMappingURL=projection-DixQHshI.js.map