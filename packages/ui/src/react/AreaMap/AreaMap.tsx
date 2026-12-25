"use client";

import { useEffect, useRef } from "react";
import { loadMapLibre } from "./maplibre.js";

export function AreaMap() {
	const host = useRef<HTMLDivElement>(null);
	useEffect(() => {
		let off = false;
		let map: { remove: () => void } | undefined;
		void loadMapLibre().then((lib) => {
			if (off || !host.current) return;
			const next = new lib.Map({
				container: host.current,
				center: [46.685, 24.6935],
				zoom: 13,
				style: {
					version: 8,
					sources: {
						line: {
							type: "geojson",
							data: {
								type: "LineString",
								coordinates: [
									[46.67, 24.68],
									[46.7, 24.71],
								],
							},
						},
					},
					layers: [{ id: "line", type: "line", source: "line", paint: { "line-width": 6 } }],
				},
			});
			next.on("load", () => host.current?.setAttribute("data-loaded", ""));
			next.on("error", (event) => host.current?.setAttribute("data-error", event.error.message));
			map = next;
		});
		return () => {
			off = true;
			map?.remove();
		};
	}, []);
	return <div ref={host} data-slot="area-map" style={{ width: 400, height: 300 }} />;
}
