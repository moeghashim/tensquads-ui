"use client";

import { createContext, type ReactNode, useMemo } from "react";
import type { AreaMapPlace, AreaMapSource, AreaMapSpot } from "./types.js";

const link = (href: string, label: string) => (
	<a href={href} target="_blank" rel="noreferrer">
		{label}
	</a>
);

export const DEFAULT_SOURCE: AreaMapSource = {
	tiles: "https://tiles.openfreemap.org/planet",
	glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
	attribution: (
		<>
			{link("https://openfreemap.org", "OpenFreeMap")} {link("https://www.openmaptiles.org/", "© OpenMapTiles")} Data
			from {link("https://www.openstreetmap.org/copyright", "OpenStreetMap")}
		</>
	),
};

export const SourceContext = createContext<AreaMapSource | null>(DEFAULT_SOURCE);

export interface AreaMapData {
	spot: AreaMapSpot;
	places: readonly AreaMapPlace[];
}

export const DataContext = createContext<AreaMapData | null>(null);

export interface AreaMapSourceProviderProps {
	source: AreaMapSource | null;
	children?: ReactNode;
}

/** Sets the streets of every AreaMap below it. `null` draws the plain ground and asks no service. */
export function AreaMapSourceProvider({ source, children }: AreaMapSourceProviderProps) {
	return <SourceContext value={source}>{children}</SourceContext>;
}

export interface AreaMapDataProviderProps extends AreaMapData {
	children?: ReactNode;
}

/** The places of an agent's map. An OpenUI AreaMap gets its coordinates from here only. */
export function AreaMapDataProvider({ spot, places, children }: AreaMapDataProviderProps) {
	const data = useMemo(() => ({ spot, places }), [spot, places]);
	return <DataContext value={data}>{children}</DataContext>;
}
