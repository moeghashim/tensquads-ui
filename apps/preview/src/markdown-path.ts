import type { Locale } from "./state";

export function markdownPath(path: string, locale: Locale = "en") {
	const base = path.replace(/\/$/, "") || "/index";
	return `${base}.md${locale === "ar" ? "?locale=ar" : ""}`;
}

export function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, "")
		.replaceAll(" ", "-");
}
