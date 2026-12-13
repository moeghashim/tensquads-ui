"use client";

import { type PointerEvent, useLayoutEffect, useRef } from "react";
import { animateSpring, prefersReducedMotion } from "./spring.js";

type Drag = {
	id: number;
	sign: number;
	start: number;
	previous: number;
	time: number;
	velocity: number;
	base: number;
};

export function useDragDismiss({
	axis = "inline",
	direction = "end",
	onDismiss,
}: {
	axis?: "inline" | "block";
	direction?: "start" | "end";
	onDismiss: () => void;
}) {
	const drag = useRef<Drag | null>(null);
	const offset = useRef(0);
	const flight = useRef<ReturnType<typeof animateSpring> | null>(null);
	const inline = axis === "inline";
	const coordinate = (event: PointerEvent) => (inline ? event.clientX : event.clientY);
	useLayoutEffect(
		() => () => {
			flight.current?.cancel();
		},
		[],
	);

	function draw(element: HTMLElement, value: number, sign: number) {
		offset.current = value;
		const distance = `${value * sign}px`;
		element.style.translate = value === 0 ? "" : inline ? distance : `0 ${distance}`;
	}
	function onPointerDown(event: PointerEvent<HTMLElement>) {
		if (drag.current || event.button !== 0 || event.isPrimary === false || event.defaultPrevented) return;
		const element = event.currentTarget;
		if ((event.target as Element).closest("button, a, input, select, textarea, [contenteditable]")) return;
		element.setPointerCapture(event.pointerId);
		flight.current?.cancel();
		const rtl = inline && getComputedStyle(element).direction === "rtl";
		const start = coordinate(event);
		drag.current = {
			id: event.pointerId,
			sign: (rtl ? -1 : 1) * (direction === "start" ? -1 : 1),
			start,
			previous: start,
			time: event.timeStamp,
			velocity: 0,
			base: offset.current,
		};
	}
	function onPointerMove(event: PointerEvent<HTMLElement>) {
		const state = drag.current;
		if (!state || state.id !== event.pointerId) return;
		const point = coordinate(event);
		const delta = state.base + state.sign * (point - state.start);
		state.velocity = (state.sign * (point - state.previous) * 1000) / Math.max(1, event.timeStamp - state.time);
		state.previous = point;
		state.time = event.timeStamp;
		draw(event.currentTarget, delta < 0 ? -3 * Math.sqrt(-delta) : delta, state.sign);
	}
	function release(event: PointerEvent<HTMLElement>) {
		const state = drag.current;
		if (!state || state.id !== event.pointerId) return;
		drag.current = null;
		const element = event.currentTarget;
		if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
		const size = inline ? element.offsetWidth : element.offsetHeight;
		const velocity = event.timeStamp - state.time > 90 ? 0 : state.velocity;
		const dismiss = event.type === "pointerup" && (offset.current > size * 0.36 || velocity > 550);
		const finish = () => {
			draw(element, 0, state.sign);
			if (dismiss) onDismiss();
		};
		if (prefersReducedMotion(element) || (!offset.current && !velocity)) return finish();
		flight.current = animateSpring({
			element,
			from: offset.current,
			to: dismiss ? Math.max(size * 1.2, offset.current) : 0,
			velocity,
			preset: "snappy",
			onUpdate: (value) => draw(element, value, state.sign),
			onComplete: finish,
		});
	}
	return {
		style: { touchAction: inline ? "pan-y" : "pan-x" },
		onPointerDown,
		onPointerMove,
		onPointerUp: release,
		onPointerCancel: release,
		onLostPointerCapture: release,
	};
}
