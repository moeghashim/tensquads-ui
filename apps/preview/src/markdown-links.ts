import { galleryOrigin } from "../../../scripts/gallery-origin";
import { markdownPath } from "./markdown-path";
import { type Locale, readerSearch } from "./state";
import { isTemplate } from "./template-catalog";

export const REPO_BLOB_BASE = "https://github.com/moeghashim/tensquads-ui/blob/main";

export function formatSiteHref(sitePath: string, hash: string, search: Record<string, unknown>): string {
	const url = new URL(sitePath, galleryOrigin);
	const hasDestinationLocale = url.searchParams.has("locale");
	for (const [key, value] of Object.entries(readerSearch(search))) {
		if (key === "dir" && hasDestinationLocale) continue;
		if (value === undefined || value === null || url.searchParams.has(key)) continue;
		url.searchParams.set(key, String(value));
	}
	return `${url.pathname}${url.search}${hash}`;
}

export type RewriteRepoLinkOptions =
	| {
			mode: "html";
			siteHref?: (sitePath: string, hash: string) => string;
	  }
	| {
			mode: "markdown";
			locale?: Locale;
	  };

function sitePathForRepoFile(repoPath: string, mode: RewriteRepoLinkOptions["mode"]): string | null {
	const componentMatch = /^packages\/ui\/src\/react\/([^/]+)\/\1\.md$/.exec(repoPath);
	if (componentMatch?.[1]) {
		const component = componentMatch[1] === "OwnerMessage" ? "OwnerMessageView" : componentMatch[1];
		return `/components/${component}`;
	}
	if (repoPath === "DESIGN.md") return "/foundations/guide";
	if (repoPath === "design/agent-ui/README.md") return "/foundations/principles";
	if (repoPath === "templates/workflow-builder/README.md") return mode === "markdown" ? "/nodes" : null;
	if (repoPath === "templates/workflows/README.md") return mode === "markdown" ? "/workflows" : null;
	const templateMatch = /^templates\/([^/]+)\/README\.md$/.exec(repoPath);
	if (templateMatch?.[1] && isTemplate(templateMatch[1])) {
		return `/templates/${templateMatch[1]}`;
	}
	if (repoPath === "llms.txt") return "/llms.txt";
	return null;
}

export function rewriteRepoLink(href: string, sourceDir: string, options: RewriteRepoLinkOptions): string {
	const trimmed = href.trim();
	if (!trimmed || trimmed.startsWith("#")) return href;
	if (trimmed.startsWith("/") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
		if (options.mode !== "html") return href;
		let url: URL;
		try {
			url = new URL(trimmed, galleryOrigin);
		} catch {
			return href;
		}
		if (url.origin !== galleryOrigin || url.pathname.startsWith("//") || /\.[^/]+$/.test(url.pathname)) return href;
		const path = url.pathname + url.search;
		return options.siteHref ? options.siteHref(path, url.hash) : path + url.hash;
	}

	const normalizedDir = sourceDir.replace(/^\/+|\/+$/g, "");
	const base = normalizedDir ? `https://repo.invalid/${normalizedDir}/` : "https://repo.invalid/";
	const resolved = new URL(trimmed, base);
	if (resolved.origin !== "https://repo.invalid") return href;

	const repoPath = resolved.pathname.replace(/^\/+/, "");
	const hash = resolved.hash;
	const sitePath = sitePathForRepoFile(repoPath, options.mode);

	if (sitePath) {
		if (sitePath === "/llms.txt") return `${sitePath}${resolved.search}${hash}`;
		if (options.mode === "markdown") {
			const twinLocale = sitePath.startsWith("/components/") ? undefined : options.locale;
			return `${markdownPath(sitePath, twinLocale)}${hash}`;
		}
		const path = sitePath + resolved.search;
		return options.siteHref ? options.siteHref(path, hash) : path + hash;
	}

	return `${REPO_BLOB_BASE}/${repoPath}${resolved.search}${hash}`;
}

export function rewriteMarkdownRepoLinks(markdown: string, sourceDir: string, options: RewriteRepoLinkOptions): string {
	let inFence = false;
	return markdown
		.split(/\r?\n/)
		.map((line) => {
			if (/^\s*(`{3,}|~{3,})/.test(line)) {
				inFence = !inFence;
				return line;
			}
			if (inFence) return line;
			return line.replace(
				/\]\(([^)\s]+)\)/g,
				(_, target: string) => `](${rewriteRepoLink(target, sourceDir, options)})`,
			);
		})
		.join("\n");
}
