import { createContext } from "react";
import type { SiteCommandGroup } from "./site-command-palette";

export const SiteCommandGroups = createContext<SiteCommandGroup[]>([]);

/** The header search button fires this on pages that own ⌘K, such as the Nodes builder. */
export const siteSearchEvent = "tensquads:site-search";

export const tryExampleEvent = "tensquads:try-example";
