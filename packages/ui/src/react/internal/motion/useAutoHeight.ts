"use client";

import { useLayoutEffect, useRef } from "react";
import { animateSpring, type SpringPreset } from "./spring.js";

// The outer wrapper is unpadded. Keep padding and borders on the measured inner box.
export function useAutoHeight(preset: SpringPreset = "smooth") {
	const outerRef = useRef<HTMLDivElement>(null);
	const innerRef = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const outer = outerRef.current;
		const inner = innerRef.current;
		if (!outer || !inner || typeof ResizeObserver !== "function") return;

		// The first observation supplies the baseline without forcing layout during mount.
		let height: number | undefined;
		let flight: ReturnType<typeof animateSpring> | undefined;
		const { blockSize, overflow } = outer.style;
		const reset = () => {
			Object.assign(outer.style, { blockSize, overflow });
		};
		const observer = new ResizeObserver(() => {
			const next = inner.offsetHeight;
			const from = height;
			height = next;
			if (from === undefined || from === next) return;
			if (flight?.running) {
				flight.setTarget(next);
				return;
			}
			// Freeze the old height before paint, even if the first frame arrives late.
			outer.style.blockSize = `${from}px`;
			outer.style.overflow = "clip";
			flight = animateSpring({
				element: outer,
				from,
				to: next,
				preset,
				onUpdate: (value) => {
					outer.style.blockSize = `${Math.max(0, value)}px`;
				},
				onComplete: reset,
			});
		});
		observer.observe(inner, { box: "border-box" });
		return () => {
			observer.disconnect();
			flight?.cancel();
			reset();
		};
	}, [preset]);
	return { outerRef, innerRef };
}
