import type { StyleSpecification } from "maplibre-gl";
import type { Locale } from "../../schemas/index.js";
import type { AreaMapPoint, AreaMapSource } from "./types.js";

export const STREET_COLORS = [
	"ground",
	"park",
	"water",
	"building",
	"road",
	"road-edge",
	"road-major",
	"motorway",
	"road-name",
	"area-name",
] as const;

export type StreetColors = Record<(typeof STREET_COLORS)[number], string>;

export interface KeepClear {
	point: AreaMapPoint;
	kind: "pin" | "spot";
}

/** Transparent images: they take room in the label placement, so that no name shows under the spot or a pin. */
export const KEEP_CLEAR_SIZE = {
	"keep-pin": { width: 40, height: 40 },
	"keep-spot": { width: 92, height: 56 },
} as const;

export function streetStyle({
	colors,
	locale,
	source,
	keepClear,
}: {
	colors: StreetColors;
	locale: Locale;
	source: Pick<AreaMapSource, "tiles" | "glyphs">;
	keepClear: readonly KeepClear[];
}): StyleSpecification {
	const name = ["coalesce", ["get", `name:${locale}`], ["get", "name"]];
	const classes = (...values: string[]) => ["match", ["get", "class"], values, true, false];
	const width = (far: number, near: number, close: number) => [
		"interpolate",
		["exponential", 1.4],
		["zoom"],
		10,
		far,
		14,
		near,
		17,
		close,
	];
	const fill = (id: string, layer: string, color: string, extra: object = {}) => ({
		id,
		type: "fill",
		source: "streets",
		"source-layer": layer,
		paint: { "fill-color": color },
		...extra,
	});
	const road = (id: string, values: string[], color: string, size: unknown, extra: object = {}) => ({
		id,
		type: "line",
		source: "streets",
		"source-layer": "transportation",
		filter: classes(...values),
		layout: { "line-cap": "round", "line-join": "round" },
		paint: { "line-color": color, "line-width": size },
		...extra,
	});
	const text = (color: string) => ({ "text-color": color, "text-halo-color": colors.ground, "text-halo-width": 1.4 });
	const vector = source.tiles.includes("{z}")
		? { type: "vector", tiles: [source.tiles], maxzoom: 14 }
		: { type: "vector", url: source.tiles };
	const layers = [
		{ id: "ground", type: "background", paint: { "background-color": colors.ground } },
		fill("park", "park", colors.park),
		fill("green", "landcover", colors.park, { filter: classes("grass", "wood") }),
		fill("water", "water", colors.water),
		fill("building", "building", colors.building, { minzoom: 13 }),
		road("road", ["minor", "service"], colors.road, width(0.2, 2.4, 12), { minzoom: 12 }),
		road(
			"road-edge",
			["primary", "secondary", "tertiary", "trunk", "motorway"],
			colors["road-edge"],
			width(1.6, 7, 26),
		),
		road("road-major", ["primary", "secondary", "tertiary"], colors["road-major"], width(0.7, 5, 22)),
		road("motorway", ["trunk", "motorway"], colors.motorway, width(1.2, 6.5, 26)),
		{
			id: "road-name",
			type: "symbol",
			source: "streets",
			"source-layer": "transportation_name",
			minzoom: 11.5,
			filter: classes("primary", "secondary", "tertiary", "trunk", "motorway"),
			layout: {
				"symbol-placement": "line",
				"text-field": name,
				"text-font": ["Noto Sans Regular"],
				"text-size": 11,
			},
			paint: text(colors["road-name"]),
		},
		{
			id: "area-name",
			type: "symbol",
			source: "streets",
			"source-layer": "place",
			filter: classes("city", "suburb", "quarter", "neighbourhood"),
			layout: {
				"text-field": name,
				"text-font": ["Noto Sans Regular"],
				"text-size": ["match", ["get", "class"], "city", 16, 12],
				"text-padding": 12,
			},
			paint: text(colors["area-name"]),
		},
		// The last symbol layer is placed first, so it takes its room before the names.
		{
			id: "keep-clear",
			type: "symbol",
			source: "keep-clear",
			layout: {
				"icon-image": ["get", "icon"],
				"icon-allow-overlap": true,
				"icon-anchor": ["match", ["get", "icon"], "keep-spot", "top", "center"],
				"icon-offset": ["match", ["get", "icon"], "keep-spot", ["literal", [0, -10]], ["literal", [0, 0]]],
			},
		},
	];
	return {
		version: 8,
		// A new theme shows at once, also on a page that is about to print.
		transition: { duration: 0, delay: 0 },
		glyphs: source.glyphs,
		sources: {
			streets: vector,
			"keep-clear": {
				type: "geojson",
				data: {
					type: "FeatureCollection",
					features: keepClear.map(({ point, kind }) => ({
						type: "Feature",
						properties: { icon: `keep-${kind}` },
						geometry: { type: "Point", coordinates: [point.lng, point.lat] },
					})),
				},
			},
		},
		layers,
	} as unknown as StyleSpecification;
}
