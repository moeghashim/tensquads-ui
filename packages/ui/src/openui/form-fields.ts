"use client";

import type { ActionEvent } from "@openuidev/react-lang";
import { createContext } from "react";

/**
 * The form state of the runtime keeps every name that was ever set. A field that returns does not get its typed value
 * back: it starts with its default again. This counts the fields on the page, so that a form submits only those.
 */
export function createFieldTracker() {
	const shown = new Map<string, number>();
	const key = (form: string, name: string) => JSON.stringify([form, name]);
	return {
		show(form: string, name: string) {
			const field = key(form, name);
			shown.set(field, (shown.get(field) ?? 0) + 1);
			return () => {
				const remaining = shown.get(field)! - 1;
				if (remaining) shown.set(field, remaining);
				else shown.delete(field);
			};
		},
		filter(state: ActionEvent["formState"]): ActionEvent["formState"] {
			if (!state) return state;
			return Object.fromEntries(
				Object.entries(state).flatMap(([form, fields]) => {
					if (!fields || typeof fields !== "object" || Array.isArray(fields)) return [];
					const mounted = Object.entries(fields).filter(([name]) => shown.has(key(form, name)));
					return mounted.length ? [[form, Object.fromEntries(mounted)]] : [];
				}),
			);
		},
	};
}

export const FieldTrackerContext = createContext<ReturnType<typeof createFieldTracker> | null>(null);
