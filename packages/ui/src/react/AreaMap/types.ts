import type { ReactNode } from "react";
import type { CompetitorMapPlaceDetails } from "../CompetitorMap/CompetitorMap.js";

/** A place on the earth, in degrees. */
export interface AreaMapPoint {
	lat: number;
	lng: number;
}

export interface AreaMapSpot extends AreaMapPoint {
	label: string;
}

export interface AreaMapPlace extends AreaMapPoint {
	id: string;
	number: number;
	name: string;
	dimmed?: boolean;
	details?: CompetitorMapPlaceDetails;
}

export type AreaMapDirection =
	| "north"
	| "northeast"
	| "east"
	| "southeast"
	| "south"
	| "southwest"
	| "west"
	| "northwest";

export interface AreaMapGap {
	/** The compass direction of the middle of the gap. */
	direction: AreaMapDirection;
	/** A closed shape on the ground: the outer arc, then the inner arc in the other direction. */
	shape: readonly AreaMapPoint[];
}

export interface AreaMapSource {
	/** The address of a TileJSON document, or a tile template with `{z}`, `{x}` and `{y}`. */
	tiles: string;
	/** A glyph template with `{fontstack}` and `{range}`. */
	glyphs: string;
	/** The credit of the map data. It always shows on the map. */
	attribution: ReactNode;
}
