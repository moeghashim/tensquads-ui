import { dragThreshold } from "@ui-sdk/core";
import { type RefObject, useEffect, useState } from "react";
import type { Camera } from "./camera.js";

const HINT_MS = 1600;

/**
 * A mouse drags the map. A wheel and one finger scroll the page. Two fingers move and zoom the map. Returns true
 * while the hint shows: one finger started sideways, so the person tries to move the map.
 */
export function useGestures(stage: RefObject<HTMLDivElement | null>, camera: Camera, enabled: boolean): boolean {
	const [hint, setHint] = useState(false);

	useEffect(() => {
		const node = stage.current;
		if (!node || !enabled) return;
		let timer: ReturnType<typeof setTimeout> | undefined;
		let drag: { x: number; y: number } | null = null;
		let fingers: { x: number; y: number; distance: number } | null = null;
		let single: { x: number; y: number } | null = null;

		const onControl = (target: EventTarget | null) => target instanceof Element && target.closest("button, a");
		const pointerdown = (event: PointerEvent) => {
			if (event.pointerType !== "mouse" || event.button !== 0 || onControl(event.target)) return;
			drag = { x: event.clientX, y: event.clientY };
			node.setPointerCapture?.(event.pointerId);
		};
		const pointermove = (event: PointerEvent) => {
			if (!drag) return;
			const dx = event.clientX - drag.x;
			const dy = event.clientY - drag.y;
			if (!node.hasAttribute("data-dragging") && Math.max(Math.abs(dx), Math.abs(dy)) < dragThreshold) return;
			node.toggleAttribute("data-dragging", true);
			camera.zoom(1, { pan: [dx, dy] });
			drag = { x: event.clientX, y: event.clientY };
		};
		const pointerup = () => {
			drag = null;
			node.removeAttribute("data-dragging");
		};

		const center = ({ touches }: TouchEvent) => {
			const [a, b] = [touches[0]!, touches[1]!];
			return {
				x: (a.clientX + b.clientX) / 2,
				y: (a.clientY + b.clientY) / 2,
				distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
			};
		};
		const touchstart = (event: TouchEvent) => {
			const [first] = event.touches;
			single = event.touches.length === 1 && first ? { x: first.clientX, y: first.clientY } : null;
			fingers = event.touches.length >= 2 ? center(event) : null;
			if (fingers) {
				clearTimeout(timer);
				setHint(false);
			}
		};
		const touchmove = (event: TouchEvent) => {
			const [first] = event.touches;
			if (fingers && event.touches.length >= 2) {
				event.preventDefault();
				const next = center(event);
				if (next.x === fingers.x && next.y === fingers.y && next.distance === fingers.distance) return;
				camera.zoom(fingers.distance ? next.distance / fingers.distance : 1, {
					at: camera.fromAnchor(fingers.x, fingers.y),
					pan: [next.x - fingers.x, next.y - fingers.y],
				});
				fingers = next;
			} else if (single && first) {
				const [across, down] = [Math.abs(first.clientX - single.x), Math.abs(first.clientY - single.y)];
				if (Math.hypot(across, down) < 10) return;
				single = null;
				// A vertical move scrolls the page, and that needs no hint.
				if (across <= down) return;
				setHint(true);
				clearTimeout(timer);
				timer = setTimeout(() => setHint(false), HINT_MS);
			}
		};
		const touchend = (event: TouchEvent) => {
			fingers = event.touches.length >= 2 ? center(event) : null;
			single = null;
		};

		node.addEventListener("pointerdown", pointerdown);
		node.addEventListener("pointermove", pointermove);
		node.addEventListener("pointerup", pointerup);
		node.addEventListener("pointercancel", pointerup);
		node.addEventListener("touchstart", touchstart, { passive: true });
		node.addEventListener("touchmove", touchmove, { passive: false });
		node.addEventListener("touchend", touchend);
		node.addEventListener("touchcancel", touchend);
		return () => {
			clearTimeout(timer);
			setHint(false);
			node.removeAttribute("data-dragging");
			node.removeEventListener("pointerdown", pointerdown);
			node.removeEventListener("pointermove", pointermove);
			node.removeEventListener("pointerup", pointerup);
			node.removeEventListener("pointercancel", pointerup);
			node.removeEventListener("touchstart", touchstart);
			node.removeEventListener("touchmove", touchmove);
			node.removeEventListener("touchend", touchend);
			node.removeEventListener("touchcancel", touchend);
		};
	}, [stage, camera, enabled]);

	return hint;
}
