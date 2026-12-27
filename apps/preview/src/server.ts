import { env } from "cloudflare:workers";
import files, { htmlPaths as pages } from "virtual:agent-docs";
import start, { createServerEntry } from "@tanstack/react-start/server-entry";
import { createChat } from "../../../templates/live-chat/server/chat";
import { prerenderedPage, untrackedRedirect } from "./prerendered";

const types: Record<string, string> = {
	".md": "text/markdown; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".xml": "application/xml; charset=utf-8",
};

// The Workers runtime gives this class. React puts its styles above each tag of the route, so the server adds this one.
declare const HTMLRewriter: new () => {
	on(
		selector: string,
		handlers: { element(element: { prepend(content: string, options: { html: boolean }): void }): void },
	): { transform(response: Response): Response };
};

const startLink =
	'<link rel="help" type="text/markdown" href="/start.md" title="Start here: instructions for coding agents">';

/** An agent that reads only the HTML finds the start page before any style or script. */
function leadToStart(response: Response) {
	if (!response.headers.get("Content-Type")?.startsWith("text/html")) return response;
	return new HTMLRewriter()
		.on("head", { element: (head) => head.prepend(startLink, { html: true }) })
		.transform(response);
}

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
 * An explicit Markdown preference wins a tie with HTML. Plain text also selects
 * Markdown when it ranks at least as high as HTML and above the wildcard.
 * This keeps HTML as the default for browsers that accept any format.
 */
function pageFormat(request: Request) {
	const ranges = new Map(
		(request.headers.get("Accept") ?? "").split(",").map((range) => {
			const [type = "", ...parameters] = range.split(";").map((part) => part.trim().toLowerCase());
			const quality = parameters.find((parameter) => parameter.startsWith("q="));
			return [type, quality ? Number(quality.slice(2)) || 0 : 1] as const;
		}),
	);
	const markdown = ranges.get("text/markdown") ?? 0;
	const html = ranges.get("text/html") ?? 0;
	const plain = ranges.get("text/plain") ?? 0;
	if ((markdown > 0 && markdown >= html) || (plain > 0 && plain >= html && plain > (ranges.get("*/*") ?? 0))) {
		return "markdown";
	}
	// Start rejects requests that mention only the excluded text formats with a JSON 406.
	if ([...ranges.keys()].every((type) => type === "text/plain" || type === "text/markdown")) return "html";
	return "default";
}

function notFound(request: Request, path: string) {
	const text = [`No page at ${path}.`, "", "Closest pages:", ...closestPages(path), "", "All pages: /llms.txt", ""];
	return new Response(request.method === "HEAD" ? null : text.join("\n"), {
		status: 404,
		headers: { "Content-Type": "text/plain; charset=utf-8", Vary: "Accept" },
	});
}

function textResponse(request: Request, body: string, type: string, headers?: Record<string, string>) {
	return new Response(request.method === "HEAD" ? null : body, { headers: { "Content-Type": type, ...headers } });
}

// The live chat of the gallery: the route of the template without a model, so it streams the sample replies.
const sampleChat = createChat(null);

export default createServerEntry({
	async fetch(request, ...args) {
		const url = new URL(request.url);
		const path = url.pathname;
		if (path === "/api/chat" && request.method === "POST") return sampleChat(request);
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
		// One address, two forms: a cache must keep them apart.
		const format = reading ? pageFormat(request) : "default";
		if (format === "markdown") {
			if (!pages.includes(page)) return notFound(request, path);
			const twin = page === "/" ? "/index.md" : `${page}.md`;
			const body = files[arabic ? `${twin}?locale=ar` : twin] ?? files[twin];
			if (body !== undefined) return textResponse(request, body, "text/markdown; charset=utf-8", { Vary: "Accept" });
		}
		// The deploy renders each page one time: the free plan gives a request too little CPU time to render.
		// The second test is the one that TanStack Start makes before it answers 406.
		const wantsHtml = format === "html" || /(^|,)\s*(\*\/\*|text\/html)/.test(request.headers.get("Accept") || "*/*");
		if (reading && format !== "markdown" && wantsHtml) {
			const answer = untrackedRedirect(request, pages) ?? (await prerenderedPage(request, pages, env.ASSETS));
			if (answer) return answer;
		}
		let htmlRequest = request;
		if (format === "html") {
			const headers = new Headers(request.headers);
			headers.set("Accept", "text/html");
			htmlRequest = new Request(request, { headers });
		}
		const response = await start.fetch(htmlRequest, ...args);
		const headers = new Headers(response.headers);
		headers.append("Vary", "Accept");
		return leadToStart(
			new Response(response.body, { status: response.status, statusText: response.statusText, headers }),
		);
	},
});
