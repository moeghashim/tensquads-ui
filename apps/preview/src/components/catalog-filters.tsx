import { createContext, type ReactNode, useState } from "react";
import { type ComponentName, openUIComponents } from "../catalog";

type ComponentTypeFilter = "all" | "openui" | "react";

export const CatalogFilters = createContext<{
	query: string;
	setQuery: (value: string) => void;
	filter: ComponentTypeFilter;
	setFilter: (value: ComponentTypeFilter) => void;
	includes: (name: ComponentName) => boolean;
} | null>(null);

export function CatalogFilterProvider({ children }: { children: ReactNode }) {
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<ComponentTypeFilter>("all");
	const includes = (name: ComponentName) => filter === "all" || openUIComponents.has(name) === (filter === "openui");
	return (
		<CatalogFilters.Provider value={{ query, setQuery, filter, setFilter, includes }}>
			{children}
		</CatalogFilters.Provider>
	);
}
