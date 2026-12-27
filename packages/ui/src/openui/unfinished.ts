"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createContext, useContext, useId, useLayoutEffect, useState } from "react";

type Notes = { shared: number; local: number };

export function useProgramNote(damaged: boolean, locked: boolean) {
	const id = useId();
	const [notes, setNotes] = useState<Notes>({ shared: 0, local: 0 });
	const noteId = damaged && notes.shared > 0 && !notes.local ? id : undefined;
	return { damaged, locked, noteId, setNotes };
}

export const UnsentContext = createContext<ReturnType<typeof useProgramNote> | null>(null);

export function useHideEmpty(empty: boolean) {
	const streaming = useIsStreaming();
	const context = useContext(UnsentContext);
	return empty && (streaming || Boolean(context?.damaged));
}

export function useControlsDisabled() {
	const streaming = useIsStreaming();
	const context = useContext(UnsentContext);
	return streaming || Boolean(context?.locked);
}

export function useUnsent(action: boolean | "local"): boolean {
	const context = useContext(UnsentContext);
	const damaged = Boolean(context?.damaged);
	const setNotes = context?.setNotes;
	useLayoutEffect(() => {
		if (!damaged || !action || !setNotes) return;
		const kind = action === "local" ? "local" : "shared";
		setNotes((notes) => ({ ...notes, [kind]: notes[kind] + 1 }));
		return () => setNotes((notes) => ({ ...notes, [kind]: notes[kind] - 1 }));
	}, [action, damaged, setNotes]);
	return damaged;
}

export const UNSENT_LINES = {
	part: { en: "This part is not complete. Ask for it again.", ar: "هذا الجزء غير مكتمل. اطلبه مرة أخرى." },
	form: { en: "This form is not complete. Ask for it again.", ar: "هذا النموذج غير مكتمل. اطلبه مرة أخرى." },
	request: { en: "This request is not complete. Ask for it again.", ar: "هذا الطلب غير مكتمل. اطلبه مرة أخرى." },
} as const;
