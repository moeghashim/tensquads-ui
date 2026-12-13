"use client";

import { type Ref, useCallback } from "react";
import { animateLayoutFromRect, stopLayoutMotion } from "./motion/layout.js";
import { prefersReducedMotion } from "./motion/spring.js";

type Surface = "launcher" | "panel";
type Departure = { surface: Surface; rect: DOMRect; focused: boolean; reduced: boolean };
const departures = new WeakMap<Element, Departure>();

// A host can replace either surface in the same dock. Keep the outgoing
// geometry for this commit only, so unrelated chats never inherit it.
export function useChatDock<T extends HTMLElement>(surface: Surface, ref?: Ref<T>) {
	return useCallback(
		(node: T | null) => {
			const cleanup = typeof ref === "function" ? ref(node) : undefined;
			if (ref && typeof ref !== "function") ref.current = node;
			if (!node) return;
			const dock = node.parentElement;
			const from = dock && departures.get(dock);
			if (dock && from && from.surface !== surface) {
				departures.delete(dock);
				node.dataset.tsDockMorph = "";
				animateLayoutFromRect(node, from.rect, node, from.reduced);
				if (from.focused && node.ownerDocument.activeElement === node.ownerDocument.body) {
					const target = node.querySelector<HTMLElement>(".ts-chat__textarea:not(:disabled)") ?? node;
					target.focus({ preventScroll: true });
				}
			}
			return () => {
				if (dock) {
					const departure = {
						surface,
						focused: node.contains(node.ownerDocument.activeElement),
						rect: node.getBoundingClientRect(),
						reduced: prefersReducedMotion(node),
					};
					departures.set(dock, departure);
					queueMicrotask(() => {
						if (departures.get(dock) === departure) departures.delete(dock);
					});
				}
				stopLayoutMotion(node);
				if (typeof cleanup === "function") cleanup();
				else if (typeof ref === "function") ref(null);
				else if (ref) ref.current = null;
			};
		},
		[surface, ref],
	);
}
