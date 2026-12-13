"use client";

export const SPRING_PRESETS = {
	snappy: { stiffness: 480, damping: 34, mass: 1 },
	smooth: { stiffness: 300, damping: 30, mass: 1 },
	bouncy: { stiffness: 380, damping: 20, mass: 1 },
	gentle: { stiffness: 180, damping: 24, mass: 1 },
} as const;

export type SpringPreset = keyof typeof SPRING_PRESETS;

// Time is in seconds and velocity is in units per second.
export function stepSpring(
	{ stiffness, damping, mass }: { stiffness: number; damping: number; mass: number },
	x: number,
	v: number,
	target: number,
	dt: number,
): [number, number] {
	const acceleration = (position: number, speed: number) => (stiffness * (target - position) - damping * speed) / mass;
	const a1 = acceleration(x, v);
	const v2 = v + (dt * a1) / 2;
	const a2 = acceleration(x + (dt * v) / 2, v2);
	const v3 = v + (dt * a2) / 2;
	const a3 = acceleration(x + (dt * v2) / 2, v3);
	const v4 = v + dt * a3;
	const a4 = acceleration(x + dt * v3, v4);
	return [x + (dt * (v + 2 * v2 + 2 * v3 + v4)) / 6, v + (dt * (a1 + 2 * a2 + 2 * a3 + a4)) / 6];
}

export function prefersReducedMotion(element?: Element | null) {
	const view = element?.ownerDocument.defaultView ?? (typeof window === "undefined" ? null : window);
	return Boolean(
		element?.closest("[data-ts-motion-reduced]") || view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
	);
}

export function animateSpring({
	element,
	from,
	to,
	velocity = 0,
	preset = "smooth",
	onUpdate,
	onComplete,
}: {
	element?: Element;
	from: number;
	to: number;
	velocity?: number;
	preset?: SpringPreset;
	onUpdate: (value: number, velocity: number) => void;
	onComplete?: () => void;
}) {
	let value = from;
	let frame: number | undefined;
	let last = 0;
	let running = true;
	function cancel() {
		running = false;
		if (frame !== undefined) cancelAnimationFrame(frame);
	}
	function settle() {
		cancel();
		onUpdate(to, 0);
		onComplete?.();
	}
	function tick(now: number) {
		frame = undefined;
		if (prefersReducedMotion(element)) return settle();
		// Bound catch-up after a suspended tab and keep RK4 stable at low frame rates.
		for (let dt = Math.min(now - last, 64) / 1000; dt > 0; dt -= 1 / 120) {
			[value, velocity] = stepSpring(SPRING_PRESETS[preset], value, velocity, to, Math.min(dt, 1 / 120));
		}
		last = now;
		if (Math.abs(value - to) < 0.001 && Math.abs(velocity) < 0.01) return settle();
		onUpdate(value, velocity);
		if (running) frame = requestAnimationFrame(tick);
	}
	if (typeof requestAnimationFrame !== "function" || prefersReducedMotion(element)) settle();
	else {
		last = performance.now();
		frame = requestAnimationFrame(tick);
	}
	return {
		cancel,
		get running() {
			return running;
		},
		setTarget(next: number) {
			if (!running) return;
			to = next;
			if (prefersReducedMotion(element)) settle();
		},
	};
}
