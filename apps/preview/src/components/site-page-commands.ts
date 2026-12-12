import type { SiteCommandGroup } from "./site-command-palette";
import { createContext } from "react";

export const SiteCommandGroups = createContext<SiteCommandGroup[]>([]);

/** The header search button fires this on pages that own ⌘K, such as the Nodes builder. */
export const siteSearchEvent = "tensquads:site-search";
