"use client";

import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./onboarding-logic";

/*
 * One continuous surface (PLAN.md D75). Every change of the work view runs through
 * `transitionStage`. With the View Transitions API, the elements that stay keep a
 * `view-transition-name` and move to their new place, and the new view arrives in parts.
 * Without it, or with reduced motion, the change applies at once and only the CSS arrival runs.
 *
 * Names and attributes exist only while a change plays.
 */

export type StageMotion = "forward" | "back" | "report" | "expand" | "collapse";

type Names = readonly (readonly [selector: string, name: string])[];

/** The rail has its own live handoff, so the picture of it is never shown (see onboarding.css). */
const RAIL: Names = [[".ob-rail", "ob-rail"]];
const STAGE: Names = [
	[".ob-work-content", "ob-work"],
	[".ob-tools", "ob-tools"],
	[".ob-petra-bar", "ob-bar"],
	[".ob-composer", "ob-composer"],
	...RAIL,
];
const REPORT: Names = [
	...STAGE,
	['[data-ob-morph="head"]', "ob-head"],
	['[data-ob-morph="stat-0"]', "ob-stat-0"],
	['[data-ob-morph="stat-1"]', "ob-stat-1"],
	['[data-ob-morph="stat-2"]', "ob-stat-2"],
	['[data-ob-morph="stat-3"]', "ob-stat-3"],
	['[data-ob-morph="feed"]', "ob-feed"],
	['[data-ob-morph="map"]', "ob-map"],
];
const SURFACE: Names = [[".ob-workspace", "ob-surface"], [".ob-topbar", "ob-top"], ...RAIL];

const NAMES: Record<StageMotion, Names> = {
	forward: STAGE,
	back: STAGE,
	report: REPORT,
	expand: SURFACE,
	collapse: SURFACE,
};

interface Run {
	/** Applies the pending change and ends the motion at once. */
	readonly settle: () => void;
}

const runs = new WeakMap<Document, Run>();
let applying = false;

/** A morph whose new place is scrolled out of the work view stays part of that view. */
function scrolledOut(element: Element): boolean {
	if (!element.hasAttribute("data-ob-morph")) return false;
	const view = element.closest(".ob-work-content")?.getBoundingClientRect();
	const box = element.getBoundingClientRect();
	return Boolean(view?.height && box.height && (box.bottom <= view.top || box.top >= view.bottom));
}

function name(shell: HTMLElement, names: Names): () => void {
	const named: [HTMLElement, string][] = [];
	for (const [selector, value] of names) {
		const element = shell.querySelector<HTMLElement>(selector);
		if (!element || element.closest("[hidden]")) continue;
		if (scrolledOut(element)) continue;
		named.push([element, value]);
	}
	// Finish measuring report cards before any name invalidates style. The browser
	// already excludes elements without a rendered box from capture.
	for (const [element, value] of named) element.style.setProperty("view-transition-name", value);
	return () => {
		for (const [element] of named) {
			element.style.removeProperty("view-transition-name");
			if (!element.getAttribute("style")) element.removeAttribute("style");
		}
	};
}

/**
 * The old picture of the work view sits in the box of the new one, which can start higher or lower
 * (the address bar comes and goes). These offsets keep it where it was while it leaves.
 */
function holdOldPlace(shell: HTMLElement, before: DOMRect) {
	const after = shell.querySelector(".ob-work-content")?.getBoundingClientRect();
	if (!after) return;
	const x = shell.dir === "rtl" ? before.right - after.right : before.left - after.left;
	const root = shell.ownerDocument.documentElement;
	if (x) root.style.setProperty("--ob-old-x", `${x}px`);
	if (before.top !== after.top) root.style.setProperty("--ob-old-y", `${before.top - after.top}px`);
}

const CONTROL = "button, a[href], input, textarea, select, label, summary, [role='button'], [tabindex]";

/*
 * A browser does not hit test an element while its picture plays, so a press there reaches its
 * container. The press ends the motion, and the click goes on to the control under the pointer.
 */
function forwardPresses(shell: HTMLElement, settle: () => void): () => void {
	const window = shell.ownerDocument.defaultView;
	if (!window) return () => {};
	const press = (event: PointerEvent) => {
		const { clientX: x, clientY: y } = event;
		const covered = Array.from(shell.querySelectorAll<HTMLElement>("[style*='view-transition-name']")).some(
			(element) => {
				const box = element.getBoundingClientRect();
				return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
			},
		);
		if (!covered || event.button !== 0) return;
		settle();
		const controlAt = (point: MouseEvent) =>
			shell.ownerDocument.elementFromPoint?.(point.clientX, point.clientY)?.closest<HTMLElement>(CONTROL);
		const control = controlAt(event);
		if (!control) return;
		const gesture = new window.AbortController();
		const options = { capture: true, once: true, signal: gesture.signal };
		const cancel = () => gesture.abort();
		const click = (next: MouseEvent) => {
			cancel();
			const target = next.target as Node;
			if (control.contains(target) || !target.contains(control)) return;
			next.stopPropagation();
			control.focus();
			control.click();
		};
		const release = (up: PointerEvent) => {
			if (up.pointerId !== event.pointerId || controlAt(up) !== control) return cancel();
			window.addEventListener("click", click, options);
		};
		// A press that ends in no click must not catch a later one.
		window.addEventListener("pointerdown", cancel, options);
		window.addEventListener("pointercancel", cancel, options);
		window.addEventListener("pointerup", release, options);
	};
	window.addEventListener("pointerdown", press, true);
	return () => window.removeEventListener("pointerdown", press, true);
}

const arrivals = new WeakMap<HTMLElement, symbol>();

/**
 * Sets the attributes of the CSS arrival. Call it after the change commits: before the commit, it
 * makes the browser style the view that leaves. The returned function removes them when the arrival
 * has played.
 */
function arrive(shell: HTMLElement, motion: StageMotion | "report-fallback" | "fade"): () => void {
	const token = Symbol();
	arrivals.set(shell, token);
	// A second change restarts the arrival from its first frame.
	if (shell.hasAttribute("data-ob-arrive")) {
		shell.removeAttribute("data-ob-arrive");
		void shell.offsetWidth;
	}
	shell.setAttribute("data-ob-arrive", motion);
	const clean = () => {
		if (arrivals.get(shell) !== token) return;
		shell.removeAttribute("data-ob-arrive");
	};
	return () => {
		const animations = (shell.querySelector(".ob-workspace")?.getAnimations?.({ subtree: true }) ?? []).filter(
			(animation) => (animation as CSSAnimation).animationName?.startsWith("ob-arrive"),
		);
		if (!animations.length) clean();
		else void Promise.allSettled(animations.map((animation) => animation.finished)).then(clean);
	};
}

/** Applies a waiting change now. Call it before a handler reads state. */
export function settleStageTransition(shell: HTMLElement | null) {
	if (shell && !applying) runs.get(shell.ownerDocument)?.settle();
}

/**
 * Applies `update` (React state setters) with the motion of `motion`. The update always runs, in the
 * order of the calls. A call during a motion ends that motion and starts the next one.
 */
export function transitionStage(shell: HTMLElement | null, motion: StageMotion, update: () => void) {
	// A change inside a change (a kiosk callback) joins the one that runs.
	if (applying || !shell) {
		update();
		return;
	}
	const document = shell.ownerDocument;
	settleStageTransition(shell);

	let pending = true;
	const commit = () => {
		if (!pending) return false;
		pending = false;
		applying = true;
		try {
			flushSync(update);
		} finally {
			applying = false;
		}
		return true;
	};
	const reduced = prefersReducedMotion() || Boolean(shell.closest("[data-ts-motion-reduced]"));
	const applyNow = () => {
		commit();
		const arrival = motion === "report" ? "report-fallback" : motion;
		arrive(shell, reduced ? "fade" : arrival)();
	};
	if (reduced || typeof document.startViewTransition !== "function") {
		applyNow();
		return;
	}

	const root = document.documentElement;
	const before =
		motion === "forward" || motion === "back"
			? shell.querySelector(".ob-work-content")?.getBoundingClientRect()
			: undefined;
	let unname = name(shell, NAMES[motion]);
	// Set from the change until the arrival is under way.
	let played: (() => void) | undefined;
	const swap = () => {
		if (!commit()) return false;
		// Only the report and the dark kiosk animate parts under the native transition.
		if (motion === "report" || (motion === "forward" && shell.querySelector('.ob-kiosk[data-theme="dark"]'))) {
			played = arrive(shell, motion);
		}
		return true;
	};
	const arrived = () => {
		played?.();
		played = undefined;
	};
	const apply = () => {
		if (!swap()) return;
		unname();
		unname = name(shell, NAMES[motion]);
	};
	let release = () => {};
	const clean = () => {
		if (runs.get(document) !== run) return;
		runs.delete(document);
		release();
		unname();
		arrived();
		root.removeAttribute("data-ob-transition");
		root.removeAttribute("data-ob-dir");
		root.removeAttribute("data-ob-old-preview");
		root.style.removeProperty("--ob-old-x");
		root.style.removeProperty("--ob-old-y");
		if (!root.getAttribute("style")) root.removeAttribute("style");
	};
	let transition: ViewTransition | undefined;
	const run: Run = {
		settle: () => {
			swap();
			transition?.skipTransition();
			clean();
		},
	};
	root.setAttribute("data-ob-transition", motion);
	root.setAttribute("data-ob-dir", shell.dir || "ltr");
	// The old picture keeps the surface that it sat on.
	const preview = shell.querySelector(".ob-workspace")?.getAttribute("data-preview") === "true";
	root.toggleAttribute("data-ob-old-preview", preview);
	runs.set(document, run);
	release = forwardPresses(shell, run.settle);
	const fallback = () => {
		if (runs.get(document) !== run) return;
		clean();
		applyNow();
	};
	try {
		transition = document.startViewTransition(apply);
	} catch {
		fallback();
		return;
	}
	// Read the new geometry after capture has laid it out, before the first animated frame.
	transition.ready.then(() => {
		if (runs.get(document) !== run) return;
		arrived();
		if (before) holdOldPlace(shell, before);
	}, fallback);
	transition.finished.then(clean, clean);
}
