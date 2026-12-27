"use client";

import { createContext } from "react";

/** True when the program stopped early: a form in it must not be submitted. */
export const UnfinishedContext = createContext(false);
