import type { Locale } from "../schemas/index.js";
import { createLibrary } from "./react-lang.js";
import { getRegisteredComponents } from "./registry.js";

type TensquadsLibrary = ReturnType<typeof createLibrary<never>>;

const libraries = new Map<Locale, TensquadsLibrary>();

export function createTensquadsLibrary(locale: Locale): TensquadsLibrary {
	const cached = libraries.get(locale);
	if (cached) return cached;

	const library = createLibrary({ components: [...getRegisteredComponents()] });
	libraries.set(locale, library);
	return library;
}
