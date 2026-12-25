// MapLibre loads only when a map shows. Its worker is a file next to this module, which the build copies.
export async function loadMapLibre() {
	const lib = await import("maplibre-gl");
	lib.setWorkerUrl(new URL("./maplibre-worker.mjs", import.meta.url).href);
	return lib;
}
