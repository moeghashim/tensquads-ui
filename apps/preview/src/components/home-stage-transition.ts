import { startTransition } from "react";

/*
 * One crossing for every change of the screen (PLAN.md D75, D76). A soft edge moves across the screen
 * in the reading direction: the old picture is complete in front of it and the new one behind it.
 * The mask and its animation are in `styles/home-stage.css`.
 */

const CONTROL = "button, a[href], input, textarea, select, label, summary, [role='button'], [tabindex]";

let active: ViewTransition | undefined;

export function motionPreference() {
	return window.matchMedia("(prefers-reduced-motion: reduce)");
}

/*
 * A browser does not hit test an element while its picture plays, so a press there reaches its
 * container. The press ends the crossing, and the click goes on to the control under the pointer.
 */
function forwardPresses(screen: HTMLElement, transition: ViewTransition) {
	const press = (event: PointerEvent) => {
		const box = screen.getBoundingClientRect();
		const { clientX: x, clientY: y } = event;
		if (event.button !== 0 || x < box.left || x > box.right || y < box.top || y > box.bottom) return;
		transition.skipTransition();
		const controlAt = (point: MouseEvent) =>
			document.elementFromPoint(point.clientX, point.clientY)?.closest<HTMLElement>(CONTROL);
		let pressed: HTMLElement | null | undefined;
		transition.finished.then(
			() => {
				pressed = controlAt(event);
			},
			() => undefined,
		);
		const finish = (up: PointerEvent) => {
			if (up.pointerId !== event.pointerId) return;
			window.removeEventListener("pointerup", finish, true);
			window.removeEventListener("pointercancel", finish, true);
			if (up.type === "pointercancel") return;
			const control = controlAt(up);
			if (!control || control !== pressed || !screen.contains(control)) return;
			const click = (next: MouseEvent) => {
				if (!(next instanceof PointerEvent) || next.pointerId !== event.pointerId) return;
				const target = next.target as Node;
				if (control.contains(target) || !target.contains(control)) return;
				next.stopPropagation();
				control.focus();
				control.click();
			};
			window.addEventListener("click", click, { capture: true, once: true });
		};
		window.addEventListener("pointerup", finish, true);
		window.addEventListener("pointercancel", finish, true);
	};
	window.addEventListener("pointerdown", press, true);
	return () => window.removeEventListener("pointerdown", press, true);
}

/**
 * Applies `update` with the crossing. A call during a crossing ends it and starts the next one.
 * `update` must be safe to run late: it reads the latest state.
 */
export function crossing(
	screen: HTMLElement | null,
	direction: "ltr" | "rtl",
	update: (ready: (() => void) | null) => void,
) {
	const motion = motionPreference();
	if (!screen || motion.matches || typeof document.startViewTransition !== "function") {
		update(null);
		return;
	}
	active?.skipTransition();
	const root = document.documentElement;
	root.dataset.hxCross = direction;
	const transition = document.startViewTransition(
		() => new Promise<void>((ready) => startTransition(() => update(ready))),
	);
	active = transition;
	const settle = () => transition.skipTransition();
	const release = forwardPresses(screen, transition);
	motion.addEventListener("change", settle);
	const done = () => {
		motion.removeEventListener("change", settle);
		release();
		if (active !== transition) return;
		active = undefined;
		delete root.dataset.hxCross;
	};
	transition.ready.catch(() => undefined);
	transition.finished.then(done, done);
}
