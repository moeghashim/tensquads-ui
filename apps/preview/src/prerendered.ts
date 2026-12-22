/**
 * Pages that the deploy renders one time and the Worker then sends as files. The Worker and
 * `scripts/render-pages.ts` share this module, so both find the same file for one address.
 * It has no imports: Node runs it as it is.
 */

/** Static files under this prefix reach the Worker first (`run_worker_first`), so no visitor reads them. */
export const pagesFolder = "/__pages";

export const locales = ["en", "ar"] as const;
export const themes = ["system", "light", "dark"] as const;

type Assets = { fetch(input: URL, init?: RequestInit): Promise<Response> };

const defaultDirection = (locale: string) => (locale === "ar" ? "rtl" : "ltr");

/** `siteSearch` holds the address of the page around a phone frame. The default values say nothing there either. */
function siteSearch(value: string) {
	let parsed: unknown;
	try {
		parsed = JSON.parse(value);
	} catch {
		return value;
	}
	if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return value;
	const entries = Object.entries(parsed).filter(([key, entry]) => {
		const locale = (parsed as { locale?: unknown }).locale === "ar" ? "ar" : "en";
		return !(
			(key === "locale" && entry === "en") ||
			(key === "theme" && entry === "system") ||
			(key === "dir" && entry === defaultDirection(locale))
		);
	});
	entries.sort(([left], [right]) => left.localeCompare(right));
	return entries.length ? JSON.stringify(Object.fromEntries(entries)) : "";
}

/**
 * The parts of an address that change the page: the variant and the other parameters in one order.
 * Addresses that differ only in default values give the same parts. There is no result for a value
 * that the gallery does not make, such as `dir=rtl` in English.
 */
export function pageAddress(url: URL) {
	const names = [...url.searchParams.keys()];
	if (new Set(names).size !== names.length) return undefined;
	const locale = url.searchParams.get("locale") ?? "en";
	const theme = url.searchParams.get("theme") ?? "system";
	const direction = url.searchParams.get("dir") ?? defaultDirection(locale);
	if (!(locales as readonly string[]).includes(locale)) return undefined;
	if (!(themes as readonly string[]).includes(theme)) return undefined;
	if (direction !== defaultDirection(locale)) return undefined;
	const rest = new URLSearchParams();
	for (const [name, value] of url.searchParams) {
		if (name === "locale" || name === "theme" || name === "dir") continue;
		const kept = name === "siteSearch" ? siteSearch(value) : value;
		if (name !== "siteSearch" || kept) rest.append(name, kept);
	}
	rest.sort();
	return { path: url.pathname, locale, theme, rest: rest.toString() };
}

/** The file of an address: one folder for each variant, and a hash of the path and the other parameters. */
export async function pageFile(url: URL) {
	const address = pageAddress(url);
	if (!address) return undefined;
	const bytes = new TextEncoder().encode(`${address.path}?${address.rest}`);
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
	const name = Array.from(digest.slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
	// Not `.html`: the asset server redirects those to the address without the extension.
	return `${pagesFolder}/${address.locale}-${address.theme}/${name}.page`;
}

/** Parameters that only tell where a visitor came from. No page reads them. */
const tracking = /^(utm_.*|fbclid|gclid|msclkid|igshid|mc_cid|mc_eid|ref_src)$/;

/**
 * A page copies its address into its links, so a tracked address has no file and would render.
 * The answer sends the visitor to the same address without the tracking parameters.
 */
export function untrackedRedirect(request: Request, pages: readonly string[]) {
	const { pathname, search } = new URL(request.url);
	// The path of a listed page starts with one slash, so `Location` cannot name another host.
	if (!pages.includes(pathname)) return undefined;
	const parts = search.slice(1).split("&");
	// The parts that stay keep their spelling.
	const kept = parts.filter((part) => !tracking.test(new URLSearchParams(part).keys().next().value ?? ""));
	if (kept.length === parts.length) return undefined;
	const query = kept.join("&");
	return new Response(null, {
		status: 302,
		headers: { Location: query ? `${pathname}?${query}` : pathname, Vary: "Accept" },
	});
}

/** The answer from the file of this page, or nothing when the Worker must render it. */
export async function prerenderedPage(request: Request, pages: readonly string[], assets: Assets | undefined) {
	const url = new URL(request.url);
	if (!assets || !pages.includes(url.pathname)) return undefined;
	const file = await pageFile(url);
	if (!file) return undefined;
	const found = await assets.fetch(new URL(file, url), { method: request.method });
	if (found.status !== 200) return undefined;
	return new Response(request.method === "HEAD" ? null : found.body, {
		headers: { "Content-Type": "text/html; charset=utf-8", Vary: "Accept" },
	});
}
