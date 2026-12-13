"use client";

import { type PointerEvent, type PointerEventHandler, useRef } from "react";
import { prefersReducedMotion } from "./motion/spring.js";
import { useDragDismiss } from "./motion/useDragDismiss.js";

type Handlers<T extends HTMLElement> = {
	onPointerDownCapture?: PointerEventHandler<T>;
	onPointerMove?: PointerEventHandler<T>;
	onPointerUp?: PointerEventHandler<T>;
	onPointerCancel?: PointerEventHandler<T>;
	onLostPointerCapture?: PointerEventHandler<T>;
};

export function useSurfaceDrag<T extends HTMLElement>(
	props: Handlers<T>,
	edge: "start" | "end" | "top" | "bottom",
	dismiss?: () => void,
) {
	const surface = useRef<T | null>(null);
	const drag = useDragDismiss({
		axis: edge === "top" || edge === "bottom" ? "block" : "inline",
		direction: edge === "top" || edge === "start" ? "start" : "end",
		onDismiss: () => {
			const node = surface.current;
			if (!node?.isConnected) return;
			// The spring has already carried the surface offscreen. Skip the SDK's second exit.
			if (!prefersReducedMotion(node)) {
				node.dataset.tsThrown = "";
				node.addEventListener(
					"toggle",
					() => {
						delete node.dataset.tsThrown;
					},
					{ once: true },
				);
			}
			dismiss?.();
		},
	});
	if (!dismiss) return {};
	function compose(name: Exclude<keyof Handlers<T>, "onPointerDownCapture">) {
		return (event: PointerEvent<T>) => {
			props[name]?.(event);
			drag[name](event);
		};
	}
	return {
		onPointerDownCapture(event: PointerEvent<T>) {
			props.onPointerDownCapture?.(event);
			const node = event.currentTarget;
			const blocked = (event.target as Element).closest('[data-drawer-no-drag], [role="button"], [role="slider"]');
			if (!node.contains(event.target as Node) || !node.setPointerCapture || (blocked && blocked !== node)) return;
			drag.onPointerDown(event);
			// Claim only captured gestures before the SDK's native pointer listener.
			if (node.hasPointerCapture(event.pointerId)) {
				surface.current = node;
				event.preventDefault();
			}
		},
		onPointerMove: compose("onPointerMove"),
		onPointerUp: compose("onPointerUp"),
		onPointerCancel: compose("onPointerCancel"),
		onLostPointerCapture: compose("onLostPointerCapture"),
	};
}
