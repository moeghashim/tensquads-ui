import { type RefObject, useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { carryView, type Fit, type Framing, fitWidth, type Padding, unproject, type View } from "./project.js";

export type { Padding };

export interface StreetsMap {
	resize(): unknown;
	jumpTo(options: { center: [number, number]; zoom: number }): unknown;
	redraw(): unknown;
}

const HOME: View = { k: 1, x: 0, y: 0 };
const MIN_SCALE = 0.25;
const MAX_SCALE = 8;
/** A new fit eases to its start view. */
const REFIT_MS = 400;
const isHome = ({ k, x, y }: View) => k === 1 && x === 0 && y === 0;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const reducedMotion = () =>
	typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

const sameView = (a: View, b: View) => a.k === b.k && a.x === b.x && a.y === b.y;

// A render can make an equal fit again.
const sameFraming = (a: Framing, b: Framing) =>
	a.padding === b.padding &&
	a.fit.spanX === b.fit.spanX &&
	a.fit.aspect === b.fit.aspect &&
	a.fit.x === b.fit.x &&
	a.fit.y === b.fit.y &&
	a.fit.origin.lat === b.fit.origin.lat &&
	a.fit.origin.lng === b.fit.origin.lng;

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
	const goal = useRef<View>(HOME);
	/** The reader has taken the camera. */
	const moved = useRef(false);
	const latest = useRef({ fit, padding });
	latest.current = { fit, padding };

	const scale = useCallback(() => fitWidth(latest.current, size.current), []);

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
		node.toggleAttribute("data-moved", !isHome(view.current));
		if (!size.current.width) return;
		const unit = scale();
		shapes.current?.setAttribute("transform", `translate(${x / unit} ${y / unit}) scale(${k})`);
		if (streets.current && !latest.current.fit.empty) {
			streets.current.jumpTo(camera());
			streets.current.redraw();
		}
	}, [camera, scale, shapes, stage, streets]);

	const stop = useCallback(() => cancelAnimationFrame(frame.current), []);

	const moveTo = useCallback(
		(target: View, duration = 0) => {
			stop();
			goal.current = target;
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
			const { k, x, y } = duration > 0 ? goal.current : view.current;
			const next = clamp(k * factor, Math.min(MIN_SCALE, k), Math.max(MAX_SCALE, k));
			const ratio = next / k;
			const target = {
				k: next,
				x: at[0]! - ratio * (at[0]! - x) + pan[0]!,
				y: at[1]! - ratio * (at[1]! - y) + pan[1]!,
			};
			moved.current = !isHome(target);
			moveTo(target, duration);
		},
		[moveTo],
	);

	const home = useCallback(
		(duration = 0) => {
			moved.current = false;
			moveTo(HOME, duration);
		},
		[moveTo],
	);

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
			const { k, x, y } = goal.current;
			const unit = scale() * k;
			const px = width / 2 + x + unit * fx;
			const py = height / 2 + (room.top - room.bottom) / 2 + y + unit * fy;
			const node = stage.current;
			if (!node || !width) return;
			const rect = node.getBoundingClientRect();
			const cx = rect.left + node.clientLeft + px;
			const cy = rect.top + node.clientTop + py;
			const controls = node.querySelectorAll(
				".ts-area-map__zoom, .ts-area-map__status:not(:empty), .ts-area-map__credit",
			);
			const covered = Array.from(controls).some((control) => {
				const box = control.getBoundingClientRect();
				return cx >= box.left && cx <= box.right && cy >= box.top && cy <= box.bottom;
			});
			if (covered || px < 24 || px > width - 24 || py < 24 || py > height - 24) {
				moved.current = true;
				moveTo({ k, x: x + width / 2 - px, y: y + height / 2 - py }, 240);
			}
		},
		[moveTo, scale, stage],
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

	/** Takes the size that the stage has now. */
	const measure = useCallback(() => {
		const node = stage.current;
		if (!node) return;
		const width = node.clientWidth;
		const height = node.clientHeight;
		if (!width || !height || (width === size.current.width && height === size.current.height)) return;
		const before = size.current.width ? scale() : 0;
		size.current = { width, height };
		streets.current?.resize();
		// A new size keeps the same place in the middle.
		if (before) {
			const ratio = scale() / before;
			const { k, x, y } = goal.current;
			moveTo({ k, x: x * ratio, y: y * ratio });
		} else apply();
	}, [apply, moveTo, scale, stage, streets]);

	useLayoutEffect(() => {
		const node = stage.current;
		if (!node) return;
		measure();
		if (typeof ResizeObserver === "undefined") return stop;
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => {
			observer.disconnect();
			stop();
		};
	}, [measure, stage, stop]);

	/**
	 * A new fit first shows the same ground at the same pixels. Then it eases to its start view. A reader who has
	 * moved the map keeps that ground.
	 */
	const framing = useRef<Framing>({ fit, padding });
	useLayoutEffect(() => {
		const before = framing.current;
		const next = { fit, padding };
		framing.current = next;
		if (fit.empty) return home();
		if (!size.current.width || before.fit.empty || sameFraming(before, next)) {
			apply();
			return;
		}
		if (!streets.current && moved.current) return home();
		view.current = carryView(view.current, before, next, size.current);
		goal.current = carryView(goal.current, before, next, size.current);
		apply();
		if (!moved.current) moveTo(HOME, REFIT_MS);
		else if (!sameView(view.current, goal.current)) moveTo(goal.current, REFIT_MS);
	}, [apply, home, moveTo, fit, padding, streets]);

	return useMemo(
		() => ({ apply, camera, measure, zoom, home, fly, reveal, fromAnchor }),
		[apply, camera, measure, zoom, home, fly, reveal, fromAnchor],
	);
}

export type Camera = ReturnType<typeof useCamera>;
