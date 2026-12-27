"use client";

import { FormNameContext } from "@openuidev/react-lang";
import { createContext, useContext } from "react";

/**
 * What a finished program cannot send: everything when it stopped early, else the forms that lost a child. While it
 * streams nothing is held, because the controls wait for the end anyway.
 */
export type Unsent = { all: boolean; forms: ReadonlySet<string> };

export const NOTHING_UNSENT: Unsent = { all: false, forms: new Set() };

export const UnsentContext = createContext(NOTHING_UNSENT);

export function isUnsent({ all, forms }: Unsent, formName: string | undefined): boolean {
	return all || (formName !== undefined && forms.has(formName));
}

/** True when a control in this place must not send. */
export function useUnsent(): boolean {
	return isUnsent(useContext(UnsentContext), useContext(FormNameContext));
}

export const UNSENT_LINES = {
	form: { en: "This form is not complete. Ask for it again.", ar: "هذا النموذج غير مكتمل. اطلبه مرة أخرى." },
	request: { en: "This request is not complete. Ask for it again.", ar: "هذا الطلب غير مكتمل. اطلبه مرة أخرى." },
} as const;
