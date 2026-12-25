import { type RefObject, useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { type Fit, unproject } from "./project.js";

/** Room around the fitted area, in pixels: the status pill above, the credit and the spot label below. */
export interface Padding {
	x: number;
	top: number;
	bottom: number;
}

/** The camera as one scale and one translate from the fitted view. */
export interface View {
	k: number;
	x: number;
	y: number;
}

export interface StreetsMap {
	resize(): unknown;
	jumpTo(options: { center: [number, number]; zoom: number }): unknown;
	redraw(): unknown;
}

const HOME: View = { k: 1, x: 0, y: 0 };
const MIN_SCALE = 0.25;
const MAX_SCALE = 8;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const reducedMotion = () =>
	typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/**
 * Moves the overlay and the streets together. A move writes CSS variables and one SVG transform, and draws the
 * streets in the same frame. React does not render.
 */
export function useCamera({
	fit,
	padding,
	stage,
	shapes,
	streets,
}: {
	fit: Fit;
	padding: Padding;
	stage: RefObject<HTMLDivElement | null>;
	shapes: RefObject<SVGGElement | null>;
	streets: RefObject<StreetsMap | null>;
}) {
	const view = useRef<View>(HOME);
	const size = useRef({ width: 0, height: 0 });
	const frame = useRef(0);
	const latest = useRef({ fit, padding });
	latest.current = { fit, padding };

	const scale = useCallback(() => {
		const { fit: area, padding: room } = latest.current;
		const { width, height } = size.current;
		return Math.max(1, Math.min(width - 2 * room.x, (height - room.top - room.bottom) * area.aspect));
	}, []);

	/** What MapLibre shows now. */
	const camera = useCallback((): { center: [number, number]; zoom: number } => {
		const { fit: area, padding: room } = latest.current;
		const { k, x, y } = view.current;
		const pixels = (k * scale()) / area.spanX;
		const offset = (room.top - room.bottom) / 2;
		return {
			center: unproject(area, area.x - x / pixels, area.y - (offset + y) / pixels),
			zoom: Math.log2(pixels / 512),
		};
	}, [scale]);

	const apply = useCallback(() => {
		const node = stage.current;
		if (!node) return;
		const { k, x, y } = view.current;
		node.style.setProperty("--ts-map-k", String(k));
		node.style.setProperty("--ts-map-tx", `${x}px`);
		node.style.setProperty("--ts-map-ty", `${y}px`);
		node.dataset.zoom = String(Math.round(k * 100) / 100);
		node.toggleAttribute("data-moved", k !== 1 || x !== 0 || y !== 0);
		if (!size.current.width) return;
		const unit = scale();
		shapes.current?.setAttribute("transform", `translate(${x / unit} ${y / unit}) scale(${k})`);
		if (streets.current) {
			streets.current.jumpTo(camera());
			streets.current.redraw();
		}
	}, [camera, scale, shapes, stage, streets]);

	const stop = useCallback(() => cancelAnimationFrame(frame.current), []);

	const moveTo = useCallback(
		(target: View, duration = 0) => {
			stop();
			const from = view.current;
			if (duration <= 0 || reducedMotion()) {
				view.current = target;
				apply();
				return;
			}
			let start: number | undefined;
			const step = (now: number) => {
				start ??= now;
				const progress = Math.min(1, (now - start) / duration);
				const eased = 1 - (1 - progress) ** 3;
				view.current = {
					k: from.k * (target.k / from.k) ** eased,
					x: from.x + (target.x - from.x) * eased,
					y: from.y + (target.y - from.y) * eased,
				};
				apply();
				if (progress < 1) frame.current = requestAnimationFrame(step);
			};
			frame.current = requestAnimationFrame(step);
		},
		[apply, stop],
	);

	/** Scales around a point given from the anchor of the view, and then pans. */
	const zoom = useCallback(
		(factor: number, { at = [0, 0], pan = [0, 0], duration = 0 } = {}) => {
			const { k, x, y } = view.current;
			const next = clamp(k * factor, MIN_SCALE, MAX_SCALE);
			const ratio = next / k;
			moveTo(
				{
					k: next,
					x: at[0]! - ratio * (at[0]! - x) + pan[0]!,
					y: at[1]! - ratio * (at[1]! - y) + pan[1]!,
				},
				duration,
			);
		},
		[moveTo],
	);

	const home = useCallback((duration = 0) => moveTo(HOME, duration), [moveTo]);

	/** The camera flies in from far away. */
	const fly = useCallback(
		(duration: number) => {
			moveTo({ k: 0.2, x: 0, y: 0 });
			moveTo(HOME, duration);
		},
		[moveTo],
	);

	/** Moves the view so that a position, as a fraction of the fit, is on screen. */
	const reveal = useCallback(
		([fx, fy]: [number, number]) => {
			const { padding: room } = latest.current;
			const { width, height } = size.current;
			const { k, x, y } = view.current;
			const unit = scale() * k;
			const px = width / 2 + x + unit * fx;
			const py = height / 2 + (room.top - room.bottom) / 2 + y + unit * fy;
			const dx = clamp(px, 24, width - 24) - px;
			const dy = clamp(py, 24, height - 24) - py;
			if (width && (dx || dy)) moveTo({ k, x: x + dx, y: y + dy }, 240);
		},
		[moveTo, scale],
	);

	/** A point of the page, from the anchor of the view. */
	const fromAnchor = useCallback(
		(clientX: number, clientY: number): [number, number] => {
			const rect = stage.current!.getBoundingClientRect();
			const { padding: room } = latest.current;
			return [
				clientX - rect.left - rect.width / 2,
				clientY - rect.top - rect.height / 2 - (room.top - room.bottom) / 2,
			];
		},
		[stage],
	);

	useLayoutEffect(() => {
		const node = stage.current;
		if (!node) return;
		const measure = () => {
			const width = node.clientWidth;
			const height = node.clientHeight;
			const before = size.current.width ? scale() : 0;
			size.current = { width, height };
			// A new size keeps the same place in the middle.
			if (before) {
				const ratio = scale() / before;
				view.current = { k: view.current.k, x: view.current.x * ratio, y: view.current.y * ratio };
			}
			streets.current?.resize();
			apply();
		};
		measure();
		if (typeof ResizeObserver === "undefined") return stop;
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => {
			observer.disconnect();
			stop();
		};
	}, [apply, scale, stage, stop, streets]);

	// A new fit moves the streets too.
	useLayoutEffect(apply, [apply, fit, padding]);

	return useMemo(
		() => ({ apply, camera, zoom, home, fly, stop, reveal, fromAnchor }),
		[apply, camera, zoom, home, fly, stop, reveal, fromAnchor],
	);
}

export type Camera = ReturnType<typeof useCamera>;
