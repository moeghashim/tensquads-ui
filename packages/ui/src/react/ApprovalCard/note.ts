"use client";

import { createContext } from "react";

/** A line that says why the buttons of a card are disabled. Only the OpenUI adapter sets it. */
export const ApprovalNoteContext = createContext<string | undefined>(undefined);
