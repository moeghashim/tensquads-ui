"use client";

import { flushSync } from "react-dom";

import { prefersReducedMotion } from "./spring.js";

type LayoutRun = { stop: (commitPending?: boolean) => void };
const nativeRuns = new WeakMap<Document, LayoutRun>();
const layoutRuns = new WeakMap<HTMLElement, LayoutRun>();

function items(scope: HTMLElement) {
	return new Map(
		Array.from(scope.querySelectorAll<HTMLElement>("[data-ts-layout-key]"), (element) => [
			element.dataset.tsLayoutKey,
			element,
		]),
	);
}

function duration(style: CSSStyleDeclaration, token: string) {
	const time = style.getPropertyValue(token).trim();
	return Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1000);
}

export function stopLayoutMotion(scope: HTMLElement, commitPending = false) {
	layoutRuns.get(scope)?.stop(commitPending);
}

export function animateLayout(scope: HTMLElement, update: () => void, reduceAnimation: boolean, synchronous = false) {
	const document = scope.ownerDocument;
	const preference = document.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
	const reduced = reduceAnimation || prefersReducedMotion(scope);
	nativeRuns.get(document)?.stop(true);
	const before = items(scope);

	if (!synchronous && !reduced && typeof document.startViewTransition === "function" && before.size) {
		stopLayoutMotion(scope);
		const names = new Map(Array.from(before.keys(), (key, index) => [key, `ts-layout-${index}`]));
		const previousNames = new Map<HTMLElement, string>();
		const nameItems = (elements: ReturnType<typeof items>) => {
			for (const [key, element] of elements) {
				const name = names.get(key);
				if (!name || previousNames.has(element)) continue;
				previousNames.set(element, element.style.viewTransitionName);
				element.style.viewTransitionName = name;
			}
		};
		const root = document.documentElement;
		const clean = () => {
			if (nativeRuns.get(document) !== run) return;
			preference?.removeEventListener("change", onPreference);
			root.removeAttribute("data-ts-layout-transition");
			for (const [element, name] of previousNames) element.style.viewTransitionName = name;
			nativeRuns.delete(document);
			layoutRuns.delete(scope);
		};
		let pending = true;
		const commit = () => {
			if (!pending) return;
			pending = false;
			flushSync(update);
		};
		nameItems(before);
		root.setAttribute("data-ts-layout-transition", "");
		const transition = document.startViewTransition(() => {
			if (!pending) return;
			commit();
			nameItems(items(scope));
		});
		const run = {
			stop: (commitPending = false) => {
				transition.skipTransition();
				clean();
				if (commitPending) commit();
				else pending = false;
			},
		};
		const onPreference = (event: MediaQueryListEvent) => {
			if (event.matches) run.stop(true);
		};
		preference?.addEventListener("change", onPreference);
		nativeRuns.set(document, run);
		layoutRuns.set(scope, run);
		// A skipped capture still runs the update callback.
		void transition.ready.catch(() => {});
		void transition.finished.then(clean, clean);
		return;
	}

	const first = measureLayout(scope);
	stopLayoutMotion(scope);
	flushSync(update);
	animateLayoutChanges(scope, first, reduceAnimation);
}

function layoutPosition(element: HTMLElement) {
	let x = 0;
	let y = 0;
	for (let current: HTMLElement | null = element; current; current = current.offsetParent as HTMLElement | null) {
		x += current.offsetLeft;
		y += current.offsetTop;
	}
	return { x, y };
}

export function measureLayout(scope: HTMLElement) {
	const base = layoutPosition(scope);
	return new Map(
		Array.from(items(scope), ([key, element]) => {
			const position = layoutPosition(element);
			// Include only our active FLIP transform, excluding scroll and unrelated entrances.
			const matrix =
				moving.get(element)?.playState === "running" && typeof DOMMatrixReadOnly === "function"
					? new DOMMatrixReadOnly(getComputedStyle(element).transform.replace(/^none$/, "") || undefined)
					: undefined;
			return [
				key,
				{
					x: position.x - base.x + (matrix?.e ?? 0),
					y: position.y - base.y + (matrix?.f ?? 0),
					width: element.offsetWidth * (matrix?.a ?? 1),
					height: element.offsetHeight * (matrix?.d ?? 1),
				},
			];
		}),
	);
}

const moving = new WeakMap<HTMLElement, Animation>();

function timing(scope: HTMLElement, reduced: boolean, preset: "smooth" | "snappy") {
	const style = getComputedStyle(scope);
	return {
		duration: duration(style, reduced ? "--ts-duration-basic" : `--ts-duration-spring-${preset}`) || 0,
		easing: style.getPropertyValue(reduced ? "--ts-ease-basic" : `--ts-spring-${preset}`).trim() || undefined,
	};
}

function track(scope: HTMLElement, animations: Animation[], reduced: boolean) {
	const preference = scope.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
	if (!animations.length) return;
	const run = {
		stop: () => {
			preference?.removeEventListener("change", onPreference);
			layoutRuns.delete(scope);
			for (const animation of animations) animation.cancel();
		},
	};
	const onPreference = (event: MediaQueryListEvent) => {
		if (event.matches && !reduced) run.stop();
	};
	preference?.addEventListener("change", onPreference);
	layoutRuns.set(scope, run);
	void Promise.allSettled(animations.map(({ finished }) => finished)).then(() => {
		preference?.removeEventListener("change", onPreference);
		if (layoutRuns.get(scope) === run) layoutRuns.delete(scope);
	});
}

type Box = Pick<DOMRect, "x" | "y" | "width" | "height">;

function flip(element: HTMLElement, from: Box, to: Box, reduced: boolean, options: KeyframeAnimationOptions) {
	if (!to.width || !to.height || !from.width || !from.height || typeof element.animate !== "function") return;
	const x = from.x - to.x;
	const y = from.y - to.y;
	const width = from.width / to.width;
	const height = from.height / to.height;
	if (x === 0 && y === 0 && width === 1 && height === 1) return;
	const frames = reduced
		? [{ opacity: 0 }, { opacity: 1 }]
		: [
				{ transform: `translate(${x}px, ${y}px) scale(${width}, ${height})`, transformOrigin: "0 0" },
				{ transform: "none", transformOrigin: "0 0" },
			];

	const animation = element.animate(frames, options);
	if (!reduced) {
		moving.set(element, animation);
		const clean = () => {
			if (moving.get(element) === animation) moving.delete(element);
		};
		void animation.finished.then(clean, clean);
	}
	return animation;
}

export function animateLayoutChanges(
	scope: HTMLElement,
	first: ReturnType<typeof measureLayout>,
	reduceAnimation = false,
) {
	const reduced = reduceAnimation || prefersReducedMotion(scope);
	stopLayoutMotion(scope);
	const current = measureLayout(scope);
	const options = timing(scope, reduced, "smooth");
	const animations: Animation[] = [];
	for (const [key, element] of items(scope)) {
		const from = first.get(key);
		const to = current.get(key);
		if (!from || !to) continue;
		const animation = flip(element, from, to, reduced, options);
		if (animation) animations.push(animation);
	}
	track(scope, animations, reduced);
}

export function measureOffsets(scope: HTMLElement) {
	const base = scope.getBoundingClientRect().top;
	const offsets = new Map<string, number>();
	for (const [key, element] of items(scope)) {
		if (key) offsets.set(key, element.getBoundingClientRect().top - base);
	}
	return offsets;
}

export function animateReorderedItems(
	scope: HTMLElement,
	previousOffsets: ReadonlyMap<string, number>,
	reduceAnimation = false,
) {
	const reduced = reduceAnimation || prefersReducedMotion(scope);
	stopLayoutMotion(scope);
	const base = scope.getBoundingClientRect().top;
	const options = timing(scope, reduced, "smooth");
	const animations: Animation[] = [];
	for (const [key, element] of items(scope)) {
		if (!key || typeof element.animate !== "function") continue;
		const from = previousOffsets.get(key);
		if (from === undefined) continue;
		const to = element.getBoundingClientRect().top - base;
		const delta = from - to;
		if (Math.abs(delta) < 0.5) continue;
		const frames = reduced
			? [{ opacity: 0 }, { opacity: 1 }]
			: [{ transform: `translateY(${delta}px)` }, { transform: "none" }];
		animations.push(element.animate(frames, options));
	}
	track(scope, animations, reduced);
}

export function animateLayoutFromRect(
	element: HTMLElement,
	from: DOMRect,
	scope: HTMLElement = element,
	reduceAnimation = false,
) {
	stopLayoutMotion(scope);
	if (element !== scope) stopLayoutMotion(element);
	const reduced = reduceAnimation || prefersReducedMotion(element) || prefersReducedMotion(scope);
	const animation = flip(element, from, element.getBoundingClientRect(), reduced, timing(scope, reduced, "snappy"));
	if (animation) track(scope, [animation], reduced);
}

// Read the visible source before cancelling its flight. The update may replace it entirely.
export function morphElement(source: HTMLElement, update: () => HTMLElement) {
	const from = source.getBoundingClientRect();
	const sourceReduced = prefersReducedMotion(source);
	stopLayoutMotion(source);
	const target = update();
	stopLayoutMotion(target);
	const reduced = sourceReduced || prefersReducedMotion(target);
	const animation = flip(target, from, target.getBoundingClientRect(), reduced, timing(target, reduced, "smooth"));
	if (animation) track(target, [animation], reduced);
}
