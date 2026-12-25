"use client";

import { type HTMLAttributes, type ReactNode, useContext, useEffect, useRef } from "react";
import type { Locale } from "../../schemas/index.js";
import { SourceContext } from "./context.js";
import { loadMapLibre } from "./maplibre.js";
import type { AreaMapGap, AreaMapPlace, AreaMapSource, AreaMapSpot } from "./types.js";

export interface AreaMapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	spot: AreaMapSpot;
	places: readonly AreaMapPlace[];
	radiusKm?: number | null;
	highlightIds?: readonly string[] | null;
	gap?: AreaMapGap | null;
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	onSelectedChange?: (id: string | null) => void;
	renderDetails?: ((place: AreaMapPlace) => ReactNode) | null;
	status?: ReactNode;
	label?: string;
	locale?: Locale;
	source?: AreaMapSource;
}

export function AreaMap({ spot, source }: AreaMapProps) {
	const host = useRef<HTMLDivElement>(null);
	const provided = useContext(SourceContext);
	const { tiles } = source ?? provided;
	useEffect(() => {
		let off = false;
		let map: { remove: () => void } | undefined;
		void loadMapLibre().then((lib) => {
			if (off || !host.current) return;
			map = new lib.Map({
				container: host.current,
				center: [spot.lng, spot.lat],
				zoom: 13,
				style: { version: 8, sources: { streets: { type: "vector", url: tiles } }, layers: [] },
			});
		});
		return () => {
			off = true;
			map?.remove();
		};
	}, [spot, tiles]);
	return <div ref={host} data-slot="area-map" />;
}
