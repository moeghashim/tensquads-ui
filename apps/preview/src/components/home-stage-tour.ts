import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { motionPreference } from "./home-stage-transition";

export type TourStep = readonly [at: number, run: () => void];

/**
 * One tour of the screen. It plays once, when at least a third of the screen is in view. A press or
 * a key inside the first screen stops it. It tells a screen reader nothing.
 */
export function useTour(
	region: RefObject<HTMLElement | null>,
	screen: RefObject<HTMLElement | null>,
	steps: () => readonly TourStep[],
) {
	const [playing, setPlaying] = useState(false);
	const timers = useRef<number[]>([]);
	const touched = useRef(false);
	const latest = useRef(steps);
	latest.current = steps;

	const stop = useCallback(() => {
		touched.current = true;
		for (const timer of timers.current) window.clearTimeout(timer);
		timers.current = [];
		setPlaying(false);
	}, []);

	const play = useCallback(() => {
		stop();
		if (motionPreference().matches) return;
		const list = latest.current();
		timers.current = list.map(([at, run], index) =>
			window.setTimeout(() => {
				run();
				if (index === list.length - 1) setPlaying(false);
			}, at),
		);
		setPlaying(true);
	}, [stop]);

	useEffect(() => {
		const node = screen.current;
		if (!node) return;
		const motion = motionPreference();
		const onMotionChange = () => {
			if (motion.matches) stop();
		};
		motion.addEventListener("change", onMotionChange);
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting || entry.intersectionRatio < 1 / 3) return;
				observer.disconnect();
				if (!touched.current) play();
			},
			{ threshold: 1 / 3 },
		);
		observer.observe(node);
		return () => {
			motion.removeEventListener("change", onMotionChange);
			observer.disconnect();
			for (const timer of timers.current) window.clearTimeout(timer);
		};
	}, [play, screen, stop]);

	// The window hears a press that a crossing keeps from the screen.
	useEffect(() => {
		const press = (event: PointerEvent) => {
			const node = region.current;
			if (!node || (event.target as Element).closest?.("[data-hx-tour]")) return;
			const box = node.getBoundingClientRect();
			const { clientX: x, clientY: y } = event;
			if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) stop();
		};
		window.addEventListener("pointerdown", press, true);
		return () => window.removeEventListener("pointerdown", press, true);
	}, [region, stop]);

	return { playing, play, stop };
}
