"use client";

import { type RefObject, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "./onboarding-logic";

/*
 * Travelling finding (PLAN.md D73). At the live Market stage, a copy of a new finding chip in the
 * rail travels to the number of its stat tile, and the tile shows the number when the copy lands.
 *
 * `ResearchSnapshot.statsLanded` stays the source of truth. This hook only holds back what a tile
 * shows, for the time of one travel. The number lands on the end event of the travel, never on a
 * timer. When no travel can play, the number lands at once.
 */

const EMPTY: ReadonlySet<number> = new Set();
const TRAVEL = "ob-finding-travel";
const OUT = "ob-finding-out";
const CHIP = '[data-slot="search-activity-finding"]';
const ROLLING_FADE = "--motion-rolling-fade-animation";
const TILE = '.ob-research-stats [data-slot="stat-tile"]';

export interface FindingTravel {
	/** Tiles whose number waits for its travel. They show "—". */
	readonly held: ReadonlySet<number>;
	/** Tiles whose number landed at the end of a travel. They pop once. */
	readonly arrived: ReadonlySet<number>;
}

interface Travel {
	readonly copy: HTMLElement;
	readonly animation: Animation;
}

function canAnimate(): boolean {
	return (
		typeof Element !== "undefined" &&
		typeof Element.prototype.animate === "function" &&
		typeof Element.prototype.getAnimations === "function" &&
		!prefersReducedMotion()
	);
}

function landedKey(statsLanded: readonly boolean[]): string {
	return statsLanded.map((landed) => (landed ? "1" : "0")).join("");
}

function inView(rect: DOMRect, frame: DOMRect | undefined): boolean {
	if (rect.width <= 0 || rect.height <= 0) return false;
	const inside = (box: { left: number; right: number; top: number; bottom: number }) =>
		rect.right > box.left && rect.left < box.right && rect.bottom > box.top && rect.top < box.bottom;
	const viewport = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
	return inside(viewport) && (!frame || inside(frame));
}

function cssAnimation(element: Element, name: string): Animation | undefined {
	return element.getAnimations().find((animation) => (animation as CSSAnimation).animationName === name);
}

function add(set: ReadonlySet<number>, items: readonly number[]): ReadonlySet<number> {
	if (items.every((item) => set.has(item))) return set;
	return new Set([...set, ...items]);
}

function remove(set: ReadonlySet<number>, items: readonly number[]): ReadonlySet<number> {
	if (!items.some((item) => set.has(item))) return set;
	return new Set([...set].filter((item) => !items.includes(item)));
}

/**
 * Starts the travel for stat tile `index`. Returns undefined when no travel can play: the chip is
 * not in the rail (the rail is folded), the chip or the tile is out of view, or no CSS animation
 * runs. The copy is the chip's content in an element with the chip's class, so it looks like the
 * chip in both themes. It reads the real places of the chip and the tile, so it mirrors in RTL.
 */
function startTravel(shell: HTMLElement, index: number, chipIndex: number): Travel | undefined {
	if (!canAnimate()) return undefined;
	const rail = shell.querySelector<HTMLElement>(".ob-rail");
	const chip = rail?.querySelectorAll<HTMLElement>(CHIP)[chipIndex];
	const tile = shell.querySelectorAll<HTMLElement>(TILE)[index];
	if (!rail || !chip || !tile) return undefined;
	const target = tile.querySelector(".ts-stat-tile__value") ?? tile;
	const from = chip.getBoundingClientRect();
	const to = target.getBoundingClientRect();
	const work = tile.closest(".ob-work-content")?.getBoundingClientRect();
	if (!inView(from, rail.getBoundingClientRect()) || !inView(to, work)) return undefined;

	const copy = document.createElement("span");
	copy.className = `${chip.className} ob-finding-copy`;
	copy.setAttribute("aria-hidden", "true");
	copy.inert = true;
	copy.append(...Array.from(chip.childNodes, (node) => node.cloneNode(true)));
	// The chip may still be in its own pop, so take its layout size and the centre of its box.
	const inlineSize = getComputedStyle(chip).inlineSize;
	copy.style.inlineSize = inlineSize.endsWith("px") ? inlineSize : `${from.width}px`;
	shell.append(copy);
	const origin = copy.getBoundingClientRect();
	const centre = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
	// Client rects include host CSS zoom. Translations use the copy's local CSS pixels.
	const zoom = copy.currentCSSZoom || 1;
	const px = (value: number) => `${value / zoom}px`;
	copy.style.setProperty("--ob-finding-from-x", px(centre.x - origin.width / 2 - origin.left));
	copy.style.setProperty("--ob-finding-from-y", px(centre.y - origin.height / 2 - origin.top));
	copy.style.setProperty("--ob-finding-x", px(to.left + to.width / 2 - centre.x));
	copy.style.setProperty("--ob-finding-y", px(to.top + to.height / 2 - centre.y));
	copy.setAttribute("data-travel", "");
	const animation = cssAnimation(copy, TRAVEL);
	if (!animation) {
		copy.remove();
		return undefined;
	}
	return { copy, animation };
}

/**
 * Plays one travel for each finding that appears after the first render while `live` is true.
 * `statsLanded[i]` is the flag of stat tile `i`; its chip is the finding at the same place among
 * the landed searches (finding `k` is the `k`-th landed search).
 */
export function useFindingTravel(
	shellRef: RefObject<HTMLElement | null>,
	live: boolean,
	statsLanded: readonly boolean[],
): FindingTravel {
	const key = landedKey(statsLanded);
	const [seen, setSeen] = useState(key);
	const [motion, setMotion] = useState(false);
	const [held, setHeld] = useState<ReadonlySet<number>>(EMPTY);
	const [arrived, setArrived] = useState<ReadonlySet<number>>(EMPTY);
	const travels = useRef(new Map<number, Travel>());
	const copies = useRef(new Set<HTMLElement>());

	// A tile that newly landed waits for its travel. The decision is made in render, so the tile
	// never shows its number before the travel starts.
	if (seen !== key) {
		setSeen(key);
		const before = Array.from(seen, (flag) => flag === "1");
		const landed = statsLanded.flatMap((flag, index) => (flag ? [index] : []));
		const gone = [...held, ...arrived].filter((index) => !statsLanded[index]);
		const fresh = landed.filter((index) => !before[index]);
		setArrived((current) => remove(current, gone));
		setHeld((current) => add(remove(current, gone), live && motion ? fresh : []));
	}

	const arrive = useCallback(
		(indices: number[]) => {
			const shell = shellRef.current;
			if (!shell || prefersReducedMotion() || shell.closest("[data-ts-motion-reduced]")) return;
			const tiles = shell.querySelectorAll(TILE);
			for (const index of indices) tiles[index]?.setAttribute("data-stat-edge", "");
			setArrived((current) => add(current, indices));
		},
		[shellRef],
	);

	const cancelAll = useCallback((animateArrival = true) => {
		const cancelled = [...travels.current.keys()];
		for (const travel of travels.current.values()) travel.animation.cancel();
		for (const copy of copies.current) copy.remove();
		travels.current.clear();
		copies.current.clear();
		setHeld(EMPTY);
		if (animateArrival) {
			if (cancelled.length) arrive(cancelled);
		} else {
			setArrived(EMPTY);
			for (const tile of shellRef.current?.querySelectorAll(TILE) ?? []) tile.removeAttribute("data-stat-edge");
		}
	}, [arrive, shellRef]);

	// Read the motion preference after hydration, and stop every travel when it changes.
	useEffect(() => {
		const read = () => {
			const allowed = canAnimate();
			if (!allowed) cancelAll(false);
			setMotion(allowed);
		};
		read();
		const query = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
		query?.addEventListener?.("change", read);
		const observer = typeof MutationObserver === "function" ? new MutationObserver(read) : null;
		observer?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ts-motion-reduced"] });
		return () => {
			query?.removeEventListener?.("change", read);
			observer?.disconnect();
		};
	}, [cancelAll]);

	// Leaving the live run (the stage changes, the finished research opens, unmount) lands every
	// number at once and removes the copies.
	useEffect(() => {
		if (!live) return;
		return () => cancelAll(false);
	}, [live, cancelAll]);

	// RollingDigits keeps its play marker after a value change. Once a number has
	// landed, a later switch to reduced motion must not start another entrance.
	useLayoutEffect(() => {
		const shell = shellRef.current;
		if (!live || !shell) return;
		const reduced = prefersReducedMotion() || shell.closest("[data-ts-motion-reduced]");
		for (const [index, tile] of shell.querySelectorAll<HTMLElement>(TILE).entries()) {
			if (!statsLanded[index] || held.has(index)) tile.style.removeProperty(ROLLING_FADE);
			else if (!reduced) tile.style.setProperty(ROLLING_FADE, "none");
		}
	}, [held, live, shellRef, statsLanded]);

	useLayoutEffect(() => {
		const shell = shellRef.current;
		if (!live || !shell) return;
		const settle = (event: AnimationEvent) => {
			if (!(event.target instanceof Element)) return;
			const tile = event.target.closest<HTMLElement>(TILE);
			if (!tile) return;
			if (event.animationName === "ts-motion-fade" && tile.dataset.landed === "true") {
				tile.style.setProperty(ROLLING_FADE, "none");
			} else if (event.animationName === "ob-stat-edge") {
				tile.removeAttribute("data-stat-edge");
			} else if (event.animationName === "ob-stat-pop") {
				const index = Array.from(shell.querySelectorAll(TILE)).indexOf(tile);
				setArrived((current) => remove(current, [index]));
			}
		};
		shell.addEventListener("animationend", settle);
		shell.addEventListener("animationcancel", settle);
		return () => {
			shell.removeEventListener("animationend", settle);
			shell.removeEventListener("animationcancel", settle);
		};
	}, [live, shellRef]);

	useLayoutEffect(() => {
		const shell = shellRef.current;
		const failed: number[] = [];
		for (const index of held) {
			if (travels.current.has(index)) continue;
			const chipIndex = statsLanded.slice(0, index).filter(Boolean).length;
			const travel = shell ? startTravel(shell, index, chipIndex) : undefined;
			if (!travel) {
				failed.push(index);
				continue;
			}
			travels.current.set(index, travel);
			copies.current.add(travel.copy);
			const { copy, animation } = travel;
			const land = (completed: boolean) => {
				if (travels.current.get(index) !== travel) return;
				travels.current.delete(index);
				setHeld((current) => remove(current, [index]));
				arrive([index]);
				const done = () => {
					copy.remove();
					copies.current.delete(copy);
				};
				const out = completed && cssAnimation(copy, OUT);
				if (out) out.finished.then(done, done);
				else done();
			};
			animation.finished.then(
				() => land(true),
				() => land(false),
			);
		}
		if (failed.length) setHeld((current) => remove(current, failed));
		if (!shell || !travels.current.size) return;
		const cancel = () => cancelAll();
		window.addEventListener("resize", cancel);
		shell.addEventListener("scroll", cancel, true);
		return () => {
			window.removeEventListener("resize", cancel);
			shell.removeEventListener("scroll", cancel, true);
		};
	}, [arrive, cancelAll, held, shellRef, statsLanded]);

	return useMemo(() => ({ held: live ? held : EMPTY, arrived: live ? arrived : EMPTY }), [live, held, arrived]);
}
