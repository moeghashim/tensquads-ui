"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { createReorder, type ReorderDraft, type ReorderMessage, type ReorderOrientation } from "@ui-sdk/core";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "../../schemas/index.js";
import { formatNumber } from "./logic.js";

type State = { value: string[]; moving: ReorderDraft | null };

function createTinyStore(initial: State) {
	let state = initial;
	const listeners = new Set<() => void>();
	return {
		get: () => state,
		set: (patch: Partial<State>) => {
			state = { ...state, ...patch };
			for (const fn of listeners) fn();
		},
		subscribe: (fn: () => void) => {
			listeners.add(fn);
			return () => {
				listeners.delete(fn);
			};
		},
	};
}

function sameOrder(a: readonly string[], b: readonly string[]) {
	return a.length === b.length && a.every((x, i) => x === b[i]);
}

type ReorderContext = Parameters<typeof createReorder<State>>[0];

export function columnReorderMessage(
	{ type, label: name, count, position, total }: ReorderMessage,
	offset = 0,
	locale: Locale = "en",
	orientation: ReorderOrientation = "horizontal",
): string {
	const at = formatNumber(position + offset, locale);
	const totalText = formatNumber(total + offset, locale);
	if (locale === "ar") {
		const item = count > 1 ? `${formatNumber(count, "ar")} أعمدة` : `عمود ${name}`;
		if (type === "grab") {
			const keys = orientation === "vertical" ? "Alt+أعلى أو Alt+أسفل" : "الأسهم";
			return `تم التقاط ${item}. الموضع ${at} من ${totalText}. استخدم ${keys} للتحريك، وEscape للإنهاء.`;
		}
		if (type === "move") {
			return orientation === "vertical"
				? `نُقل ${item} إلى الموضع ${at} من ${totalText}. استخدم Alt+أعلى أو Alt+أسفل للتحريك، وEscape للإنهاء.`
				: `نُقل ${item} إلى العمود ${at} من ${totalText}.`;
		}
		if (type === "drop") {
			return orientation === "vertical"
				? `نُقل ${item} إلى الموضع ${at} من ${totalText}.`
				: `وُضع ${item} في العمود ${at} من ${totalText}.`;
		}
		return `أُلغي النقل. عاد ${item} إلى الموضع ${at} من ${totalText}.`;
	}
	const item = count > 1 ? `${formatNumber(count, "en")} columns` : name;
	if (type === "grab") {
		const keys = orientation === "vertical" ? "Alt+Up or Alt+Down" : "arrow keys";
		return `${item} picked up. Position ${at} of ${totalText}. Use ${keys} to move, Escape to finish.`;
	}
	if (type === "move") {
		return orientation === "vertical"
			? `${item} moved to position ${at} of ${totalText}. Use Alt+Up or Alt+Down to move, Escape to finish.`
			: `${item} moved to column ${at} of ${totalText}.`;
	}
	if (type === "drop") {
		return orientation === "vertical"
			? `${item} moved to position ${at} of ${totalText}.`
			: `${item} dropped in column ${at} of ${totalText}.`;
	}
	return `Move cancelled. ${item} is back at position ${at} of ${totalText}.`;
}

export function useColumnReorder({
	value,
	labels,
	offset = 0,
	locale = "en",
	orientation = "horizontal",
	preview = true,
	onCommit,
}: {
	value: string[];
	labels: Record<string, string>;
	offset?: number;
	locale?: Locale;
	orientation?: ReorderOrientation;
	preview?: boolean;
	onCommit: (next: string[]) => void;
}) {
	const [inst] = useState(() => {
		let latest = { onCommit, labels, offset, locale, orientation };
		const store = createTinyStore({ value, moving: null });
		const cleanups = new Set<() => void>();
		const reorder = createReorder<State>(
			{
				store,
				onDestroy: (fn: () => void) => cleanups.add(fn),
			} as unknown as ReorderContext,
			{
				slot: "column",
				key: "value",
				draft: "moving",
				set: (next) => {
					store.set({ value: next });
					latest.onCommit(next);
					return true;
				},
				orientation: () => latest.orientation,
				preview,
				createAutoScroll: preview ? { edge: 56, speed: 18 } : false,
				label: (key) => latest.labels[key],
				message: (m) => columnReorderMessage(m, latest.offset, latest.locale, latest.orientation),
			},
		);
		return {
			store,
			reorder,
			cleanups,
			update: (next: typeof latest) => {
				latest = next;
			},
		};
	});

	useEffect(() => {
		inst.update({ onCommit, labels, offset, locale, orientation });
	});

	const state = useSyncExternalStore(inst.store.subscribe, inst.store.get, inst.store.get);
	useEffect(() => {
		if (!state.moving && !sameOrder(state.value, value)) inst.store.set({ value });
	}, [inst, value, state.value, state.moving]);

	useEffect(
		() => () => {
			for (const fn of inst.cleanups) fn();
		},
		[inst],
	);

	return { state, order: inst.reorder.order(state), reorder: inst.reorder };
}
