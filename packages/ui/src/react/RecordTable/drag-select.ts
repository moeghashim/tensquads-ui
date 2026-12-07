"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";

type DragSelectOptions = {
	ids: () => string[];
	selection: () => string[];
	setSelection: (ids: string[]) => void;
	preview?: (ids: string[] | null) => void;
	viewport: () => HTMLElement | null;
	onAnchorChange?: (rowId: string) => void;
};

const EDGE = 36;
const SPEED = 14;

export function useDragSelect({ ids, selection, setSelection, preview, viewport, onAnchorChange }: DragSelectOptions) {
	const opts = useRef({ ids, selection, setSelection, preview, viewport, onAnchorChange });
	useEffect(() => {
		opts.current = { ids, selection, setSelection, preview, viewport, onAnchorChange };
	});
	const anchor = useRef<number | null>(null);
	const cleanup = useRef<(() => void) | null>(null);
	const swallowCleanup = useRef<(() => void) | null>(null);
	useEffect(
		() => () => {
			cleanup.current?.();
			swallowCleanup.current?.();
		},
		[],
	);

	const pick = (from: number, to: number, on: boolean, base: string[]) => {
		const list = opts.current.ids();
		const range = list.slice(Math.min(from, to), Math.max(from, to) + 1);
		const set = new Set(base);
		for (const id of range) {
			if (on) set.add(id);
			else set.delete(id);
		}
		return list.filter((id) => set.has(id));
	};

	const swallowNextClick = () => {
		swallowCleanup.current?.();
		const stop = (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
		};
		const clear = () => {
			window.removeEventListener("click", stop, true);
			window.clearTimeout(timer);
			if (swallowCleanup.current === clear) swallowCleanup.current = null;
		};
		window.addEventListener("click", stop, { capture: true, once: true });
		const timer = window.setTimeout(clear, 0);
		swallowCleanup.current = clear;
	};

	const setAnchorIndex = (ri: number) => {
		anchor.current = ri;
		const id = opts.current.ids()[ri];
		if (id !== undefined) opts.current.onAnchorChange?.(id);
	};

	const onPointerDown = (e: ReactPointerEvent, ri: number) => {
		if (e.button !== 0 || e.pointerType === "touch") return;
		const list = opts.current.ids();
		const id = list[ri];
		if (id === undefined) return;
		const base = opts.current.selection();

		if (e.shiftKey && anchor.current !== null) {
			e.preventDefault();
			opts.current.setSelection(pick(anchor.current, ri, true, base));
			setAnchorIndex(ri);
			swallowNextClick();
			return;
		}

		setAnchorIndex(ri);
		const on = !base.includes(id);
		let last = ri;
		let moved = false;
		let pointer = { x: e.clientX, y: e.clientY };
		let lastTarget: EventTarget | null = null;
		let frame = 0;
		let latest: string[] | null = null;
		const root = (e.currentTarget as HTMLElement).closest<HTMLElement>(".ts-record-table");

		const rowAt = (x: number, y: number, fallbackTarget: EventTarget | null): number | null => {
			const fromPoint =
				typeof document.elementFromPoint === "function"
					? document.elementFromPoint(x, y)?.closest<HTMLElement>("tr[data-ri]")
					: null;
			const tr =
				fromPoint ??
				(fallbackTarget instanceof Element ? fallbackTarget.closest<HTMLElement>("tr[data-ri]") : null);
			return tr?.dataset.ri !== undefined ? Number(tr.dataset.ri) : null;
		};

		const update = () => {
			const idx = rowAt(pointer.x, pointer.y, lastTarget);
			if (idx === null || idx === last) return;
			if (!moved) {
				moved = true;
				root?.setAttribute("data-drag-selecting", "");
			}
			last = idx;
			const next = pick(ri, idx, on, base);
			latest = next;
			const show = opts.current.preview;
			if (show) show(next);
			else opts.current.setSelection(next);
		};

		let dirty = false;
		const tick = () => {
			if (dirty) {
				dirty = false;
				update();
			}
			const vp = opts.current.viewport();
			if (vp && moved) {
				const r = vp.getBoundingClientRect();
				const dy = pointer.y < r.top + EDGE ? -SPEED : pointer.y > r.bottom - EDGE ? SPEED : 0;
				if (dy) {
					vp.scrollTop += dy;
					update();
				}
			}
			frame = requestAnimationFrame(tick);
		};

		const move = (ev: PointerEvent) => {
			pointer = { x: ev.clientX, y: ev.clientY };
			lastTarget = ev.target;
			dirty = true;
		};

		const up = () => {
			if (dirty) update();
			if (latest && opts.current.preview) {
				opts.current.setSelection(latest);
				opts.current.preview(null);
			}
			cleanup.current?.();
			if (moved) swallowNextClick();
		};

		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", up, { once: true });
		window.addEventListener("pointercancel", up, { once: true });
		frame = requestAnimationFrame(tick);
		cleanup.current = () => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", up);
			window.removeEventListener("pointercancel", up);
			cancelAnimationFrame(frame);
			root?.removeAttribute("data-drag-selecting");
			cleanup.current = null;
		};
	};

	return { onPointerDown, setAnchorIndex };
}
