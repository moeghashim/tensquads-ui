import type { Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import type { Camera, StreetsMap } from "./camera.js";
import { loadMapLibre } from "./maplibre.js";
import { KEEP_CLEAR_SIZE, type KeepClear, STREET_COLORS, type StreetColors, streetStyle } from "./style.js";
import type { AreaMapSource } from "./types.js";

/** "plain" is the ground without streets: no WebGL, no network or an error. */
export type StreetsStatus = "loading" | "ready" | "plain";

function hasWebGL(): boolean {
	if (typeof window === "undefined" || !("WebGL2RenderingContext" in window)) return false;
	const context = document.createElement("canvas").getContext("webgl2");
	context?.getExtension("WEBGL_lose_context")?.loseContext();
	return Boolean(context);
}

// MapLibre does not read CSS variables, so the browser resolves them to rgb first.
function readColors(host: HTMLElement): StreetColors {
	const probe = document.createElement("i");
	host.append(probe);
	const colors = Object.fromEntries(
		STREET_COLORS.map((name) => {
			probe.style.color = `var(--ts-area-map-${name})`;
			return [name, getComputedStyle(probe).color];
		}),
	) as StreetColors;
	probe.remove();
	return colors;
}

/** Counts the changes of the theme, so that the streets take the new colors. */
function useThemeChanges(): number {
	const [changes, setChanges] = useState(0);
	useEffect(() => {
		const bump = () => setChanges((count) => count + 1);
		const observer = new MutationObserver(bump);
		observer.observe(document.documentElement, { attributeFilter: ["data-theme"], subtree: true });
		const media = window.matchMedia?.("(prefers-color-scheme: dark)");
		media?.addEventListener("change", bump);
		return () => {
			observer.disconnect();
			media?.removeEventListener("change", bump);
		};
	}, []);
	return changes;
}

export function useStreets({
	host,
	map,
	camera,
	near,
	source,
	locale,
	keepClear,
}: {
	host: RefObject<HTMLDivElement | null>;
	map: RefObject<StreetsMap | null>;
	camera: Camera;
	near: boolean;
	source: AreaMapSource | null;
	locale: Locale;
	keepClear: readonly KeepClear[];
}): StreetsStatus {
	const [status, setStatus] = useState<StreetsStatus>("loading");
	const [created, setCreated] = useState<MapLibreMap | null>(null);
	const theme = useThemeChanges();
	// With no source there is no download and no request.
	const tiles = source?.tiles;
	const glyphs = source?.glyphs;
	const points = JSON.stringify(keepClear);
	// The style that the map has, so that a change of theme, language or places replaces it one time.
	const styleKey = `${locale}|${theme}|${points}`;
	const current = useRef({ key: styleKey, style: (_host: HTMLElement) => ({}) as StyleSpecification });
	current.current = {
		key: styleKey,
		style: (node) =>
			streetStyle({
				colors: readColors(node),
				locale,
				source: { tiles: tiles!, glyphs: glyphs! },
				keepClear: JSON.parse(points),
			}),
	};
	const applied = useRef("");

	useLayoutEffect(() => {
		const node = host.current;
		if (!near || !node || !tiles) return;
		if (!hasWebGL()) {
			setStatus("plain");
			return;
		}
		let off = false;
		let made: MapLibreMap | null = null;
		const fail = () => {
			made?.remove();
			made = null;
			map.current = null;
			setCreated(null);
			setStatus("plain");
		};
		loadMapLibre()
			.then((lib) => {
				if (off) return;
				let loaded = false;
				let hasStreets = false;
				made = new lib.Map({
					container: node,
					// Without this a printed page has no streets.
					canvasContextAttributes: { preserveDrawingBuffer: true },
					...camera.camera(),
					interactive: false,
					attributionControl: false,
					trackResize: false,
					style: current.current.style(node),
				});
				applied.current = current.current.key;
				made.setMissingStyleImageResolver((id) => {
					const size = KEEP_CLEAR_SIZE[id as keyof typeof KEEP_CLEAR_SIZE];
					if (size && !made?.hasImage(id)) {
						made?.addImage(id, { ...size, data: new Uint8Array(size.width * size.height * 4) });
					}
				});
				const tilesLoaded = made.on("sourcedata", (event) => {
					if (event.sourceId === "streets" && event.tile?.latestRawTileData) hasStreets = true;
				});
				made.once("webglcontextlost", fail);
				made.on("error", (event) => {
					if (!loaded && !("tile" in event)) fail();
				});
				made.once("load", () => {
					if (off || !made) return;
					tilesLoaded.unsubscribe();
					if (!hasStreets) return fail();
					loaded = true;
					setStatus("ready");
				});
				map.current = made;
				made.once("style.load", () => {
					if (!off && made) setCreated(made);
				});
			})
			.catch(() => {
				if (!off) fail();
			});
		return () => {
			off = true;
			made?.remove();
			made = null;
			map.current = null;
			setCreated(null);
			setStatus("loading");
		};
	}, [near, tiles, glyphs, host, map, camera]);

	useEffect(() => {
		if (!created || !host.current || map.current !== created || applied.current === styleKey) return;
		applied.current = styleKey;
		created.setStyle(current.current.style(host.current), { diff: true });
		camera.apply();
	}, [created, styleKey, host, map, camera]);

	// Paper has another width than the screen, and no observer runs before the browser prints. So the map takes its
	// size on paper and draws itself, with the colors that the page has for print, while the event runs.
	// A layout effect, so that the listeners are there when the page says "ready".
	useLayoutEffect(() => {
		const stage = host.current?.parentElement;
		if (!created || !stage || status !== "ready") return;
		const draw = (printing: boolean) => {
			const styles = getComputedStyle(stage);
			const width = Number.parseFloat(styles.getPropertyValue("--ts-map-print-width"));
			const aspect = Number.parseFloat(styles.getPropertyValue("--ts-map-print-aspect"));
			if (width > 0 && aspect > 0) {
				stage.style.inlineSize = printing ? `${width}px` : "";
				stage.style.blockSize = printing ? `${width / aspect}px` : "";
				stage.style.minBlockSize = printing ? "0" : "";
			}
			camera.measure();
			if (map.current !== created || !host.current) return;
			created.setStyle(current.current.style(host.current), { diff: true });
			camera.apply();
		};
		const before = () => draw(true);
		const after = () => draw(false);
		window.addEventListener("beforeprint", before);
		window.addEventListener("afterprint", after);
		return () => {
			window.removeEventListener("beforeprint", before);
			window.removeEventListener("afterprint", after);
		};
	}, [created, status, host, map, camera]);

	return tiles ? status : "plain";
}
