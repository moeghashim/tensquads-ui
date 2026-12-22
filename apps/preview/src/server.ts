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

function wantsText(request: Request) {
	const accept = request.headers.get("Accept") ?? "";
	return /text\/(?:markdown|plain)/.test(accept) && !accept.includes("text/html");
}

function notFound(request: Request, path: string) {
	const text = [`No page at ${path}.`, "", "Closest pages:", ...closestPages(path), "", "All pages: /llms.txt", ""];
	return new Response(request.method === "HEAD" ? null : text.join("\n"), {
		status: 404,
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}

export default createServerEntry({
	fetch(request, ...args) {
		const url = new URL(request.url);
		const path = url.pathname;
		const markdown = path.endsWith(".md");
		const type = types[path.slice(path.lastIndexOf("."))];
		if (markdown || Object.hasOwn(files, path)) {
			if (request.method !== "GET" && request.method !== "HEAD") {
				return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
			}
			const key = markdown && url.searchParams.get("locale") === "ar" ? `${path}?locale=ar` : path;
			const body = Object.hasOwn(files, key) ? files[key] : Object.hasOwn(files, path) ? files[path] : undefined;
			if (body === undefined) return notFound(request, path);
			return new Response(request.method === "HEAD" ? null : body, {
				headers: { "Content-Type": type ?? "text/plain; charset=utf-8" },
			});
		}
		if (wantsText(request) && !pages.includes(path.replace(/(?<=.)\/$/, ""))) return notFound(request, path);
		return start.fetch(request, ...args);
	},
});
