import { markdownPath } from "./markdown-path";
import type { Locale } from "./state";
import { isTemplate } from "./template-catalog";

export const REPO_BLOB_BASE = "https://github.com/moeghashim/tensquads-ui/blob/main";

export function formatSiteHref(sitePath: string, hash: string, search: Record<string, unknown>): string {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(search)) {
		if (value === undefined || value === null || key === "group" || key === "frame") continue;
		params.set(key, String(value));
	}
	const query = params.toString();
	return `${sitePath}${query ? `?${query}` : ""}${hash}`;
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
	if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("/") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
		return href;
	}

	const normalizedDir = sourceDir.replace(/^\/+|\/+$/g, "");
	const base = normalizedDir ? `https://repo.invalid/${normalizedDir}/` : "https://repo.invalid/";
	const resolved = new URL(trimmed, base);
	if (resolved.origin !== "https://repo.invalid") return href;

	const repoPath = resolved.pathname.replace(/^\/+/, "");
	const hash = resolved.hash;
	const sitePath = sitePathForRepoFile(repoPath, options.mode);

	if (sitePath) {
		if (sitePath === "/llms.txt") return `${sitePath}${hash}`;
		if (options.mode === "markdown") {
			const twinLocale = sitePath.startsWith("/components/") ? undefined : options.locale;
			return `${markdownPath(sitePath, twinLocale)}${hash}`;
		}
		return options.siteHref ? options.siteHref(sitePath, hash) : `${sitePath}${hash}`;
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
