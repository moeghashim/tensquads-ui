"use client";

import type { ActionEvent } from "@openuidev/react-lang";
import { createContext } from "react";

/**
 * The form state of the runtime keeps every name that was ever set. This remembers which names the form shows,
 * so that a name that was there for a moment, while the reply streamed or changed, is not submitted.
 */
export function createFieldTracker() {
	const shown = new Map<string, number>();
	const seen = new Set<string>();
	/** Names that a finished form showed. A field that a finished form hides again keeps its value. */
	const settled = new Set<string>();
	const renamed = new Set<string>();
	const key = (form: string, name: string) => JSON.stringify([form, name]);
	const gone = (form: string, name: string) => {
		const field = key(form, name);
		return seen.has(field) && !shown.get(field) && (renamed.has(field) || !settled.has(field));
	};
	return {
		show(form: string, name: string) {
			const field = key(form, name);
			seen.add(field);
			renamed.delete(field);
			shown.set(field, (shown.get(field) ?? 0) + 1);
			return () => {
				shown.set(field, shown.get(field)! - 1);
			};
		},
		settle(form: string, name: string) {
			settled.add(key(form, name));
		},
		rename(form: string, from: string) {
			renamed.add(key(form, from));
		},
		filter(state: ActionEvent["formState"]): ActionEvent["formState"] {
			if (!state) return state;
			return Object.fromEntries(
				Object.entries(state).map(([form, fields]) => [
					form,
					fields && typeof fields === "object" && !Array.isArray(fields)
						? Object.fromEntries(Object.entries(fields).filter(([name]) => !gone(form, name)))
						: fields,
				]),
			);
		},
	};
}

export const FieldTrackerContext = createContext<ReturnType<typeof createFieldTracker> | null>(null);
