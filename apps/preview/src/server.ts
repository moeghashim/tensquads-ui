import files from "virtual:agent-docs";
import start, { createServerEntry } from "@tanstack/react-start/server-entry";

const types: Record<string, string> = {
	".md": "text/markdown; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".xml": "application/xml; charset=utf-8",
};

// The HTML pages of the site. Each one has a Markdown twin.
const pages = [
	...new Set(
		Object.keys(files)
			.filter((path) => path.endsWith(".md") && !path.includes("?"))
			.map((path) => (path === "/index.md" ? "/" : path.slice(0, -3))),
	),
];

const words = (path: string) =>
	path
		.toLowerCase()
		.replace(/\.md$/, "")
		.split(/[/_-]+/)
		.filter(Boolean);

function distance(left: string, right: string) {
	let row = Array.from({ length: right.length + 1 }, (_, index) => index);
	for (let i = 1; i <= left.length; i += 1) {
		const next = [i];
		for (let j = 1; j <= right.length; j += 1) {
			next[j] = Math.min(
				(next[j - 1] ?? 0) + 1,
				(row[j] ?? 0) + 1,
				(row[j - 1] ?? 0) + (left[i - 1] === right[j - 1] ? 0 : 1),
			);
		}
		row = next;
	}
	return row[right.length] ?? 0;
}

/** The pages with the last part of the path that is nearest to the one that was asked for. */
function closestPages(path: string) {
	const wanted = words(path);
	const last = wanted.at(-1) ?? "";
	return pages
		.map((page) => {
			const found = words(page);
			const shared = wanted.filter((word) => found.includes(word)).length;
			return { page, score: distance(last, found.at(-1) ?? "") - shared };
		})
		.sort((left, right) => left.score - right.score || left.page.localeCompare(right.page))
		.slice(0, 5)
		.map(({ page }) => (page === "/" ? "/index.md" : `${page}.md`));
}

/**
 * Browsers and `*\/*` get HTML. A client that asks for Markdown, at least as much as for HTML, gets text.
 * Plain text counts only when the client asks for neither HTML nor any type.
 */
function wantsText(request: Request) {
	const ranges = new Map(
		(request.headers.get("Accept") ?? "").split(",").map((range) => {
			const [type = "", ...parameters] = range.split(";").map((part) => part.trim().toLowerCase());
			const quality = parameters.find((parameter) => parameter.startsWith("q="));
			return [type, quality ? Number(quality.slice(2)) || 0 : 1] as const;
		}),
	);
	const markdown = ranges.get("text/markdown") ?? 0;
	if (markdown > 0) return markdown >= (ranges.get("text/html") ?? 0);
	return (ranges.get("text/plain") ?? 0) > 0 && !ranges.has("text/html") && !ranges.has("*/*");
}

function notFound(request: Request, path: string) {
	const text = [`No page at ${path}.`, "", "Closest pages:", ...closestPages(path), "", "All pages: /llms.txt", ""];
	return new Response(request.method === "HEAD" ? null : text.join("\n"), {
		status: 404,
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}

function textResponse(request: Request, body: string, type: string, headers?: Record<string, string>) {
	return new Response(request.method === "HEAD" ? null : body, { headers: { "Content-Type": type, ...headers } });
}

export default createServerEntry({
	async fetch(request, ...args) {
		const url = new URL(request.url);
		const path = url.pathname;
		const arabic = url.searchParams.get("locale") === "ar";
		const markdown = path.endsWith(".md");
		const reading = request.method === "GET" || request.method === "HEAD";
		if (markdown || Object.hasOwn(files, path)) {
			if (!reading) return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
			const key = markdown && arabic ? `${path}?locale=ar` : path;
			const body = files[Object.hasOwn(files, key) ? key : path];
			if (body === undefined) return notFound(request, path);
			return textResponse(request, body, types[path.slice(path.lastIndexOf("."))] ?? "text/plain; charset=utf-8");
		}
		const page = path.replace(/(?<=.)\/$/, "");
		if (!pages.includes(page)) {
			return reading && wantsText(request) ? notFound(request, path) : start.fetch(request, ...args);
		}
		// One address, two forms: a cache must keep them apart.
		if (reading && wantsText(request)) {
			const twin = page === "/" ? "/index.md" : `${page}.md`;
			const body = files[arabic ? `${twin}?locale=ar` : twin] ?? files[twin];
			if (body !== undefined) return textResponse(request, body, "text/markdown; charset=utf-8", { Vary: "Accept" });
		}
		const response = await start.fetch(request, ...args);
		const headers = new Headers(response.headers);
		headers.append("Vary", "Accept");
		return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
	},
});
