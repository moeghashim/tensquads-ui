// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { catalogGroups, componentDocumentName } from "../../catalog-groups";
import { formatSiteHref, REPO_BLOB_BASE, rewriteRepoLink } from "../../markdown-links";
import { extractMarkdownToc, MarkdownDocument, MarkdownProse } from "./markdown-document";

const repoRoot = resolve(process.cwd(), "../..");

afterEach(cleanup);

test("renders escaped union pipes inside their Markdown table cells", () => {
	render(
		<MarkdownProse
			markdown={String.raw`| Prop | Type | Behaviour |
| --- | --- | --- |
| locale | "en" \| "ar" | Selects the language. |
| icon | ReactNode | Accepts ${"`"}"inbox" \| "code"${"`"} or a React node. |`}
		/>,
	);

	const [headerRow, localeRow, iconRow] = within(screen.getByRole("table")).getAllByRole("row");
	if (!headerRow || !localeRow || !iconRow) {
		throw new Error("Expected three table rows");
	}
	expect(within(headerRow).getAllByRole("columnheader")).toHaveLength(3);
	expect(
		within(localeRow)
			.getAllByRole("cell")
			.map((cell) => cell.textContent),
	).toEqual(["locale", '"en" | "ar"', "Selects the language."]);
	expect(
		within(iconRow)
			.getAllByRole("cell")
			.map((cell) => cell.textContent),
	).toEqual(["icon", "ReactNode", 'Accepts "inbox" | "code" or a React node.']);
});

test("rewriteRepoLink maps component docs, site pages and GitHub fallbacks", () => {
	const dir = "packages/ui/src/react/Inspector";
	const htmlOptions = {
		mode: "html" as const,
		siteHref: (sitePath: string, hash: string) => `${sitePath}?locale=ar${hash}`,
	};
	expect(rewriteRepoLink("../Form/Form.md", dir, htmlOptions)).toBe("/components/Form?locale=ar");
	expect(rewriteRepoLink("../OwnerMessage/OwnerMessage.md#platform-contract", dir, htmlOptions)).toBe(
		"/components/OwnerMessageView?locale=ar#platform-contract",
	);
	expect(rewriteRepoLink("../../../../../DESIGN.md#46-builder", dir, htmlOptions)).toBe(
		"/foundations/guide?locale=ar#46-builder",
	);
	expect(rewriteRepoLink("../../../../../templates/workflow-builder/README.md#accessibility", dir, htmlOptions)).toBe(
		`${REPO_BLOB_BASE}/templates/workflow-builder/README.md#accessibility`,
	);
	expect(rewriteRepoLink("../../../../../templates/workflow-builder/StepInspector.tsx", dir, htmlOptions)).toBe(
		`${REPO_BLOB_BASE}/templates/workflow-builder/StepInspector.tsx`,
	);
	expect(rewriteRepoLink("../../../../../README.md#styles-locale-and-theme", dir, htmlOptions)).toBe(
		`${REPO_BLOB_BASE}/README.md#styles-locale-and-theme`,
	);
	expect(rewriteRepoLink("../../openui/TensquadsRenderer.md", dir, htmlOptions)).toBe(
		`${REPO_BLOB_BASE}/packages/ui/src/openui/TensquadsRenderer.md`,
	);
	expect(rewriteRepoLink("../OwnerMessage/OwnerMessage.md#platform-contract", dir, { mode: "markdown" })).toBe(
		"/components/OwnerMessageView.md#platform-contract",
	);
	expect(rewriteRepoLink("../../../../../DESIGN.md#46-builder", dir, { mode: "markdown" })).toBe(
		"/foundations/guide.md#46-builder",
	);
});

test("gallery Markdown links inherit reader settings without replacing destination choices", () => {
	const search = { locale: "ar", dir: "rtl", theme: "dark", stage: "thread" };
	const options = {
		mode: "html" as const,
		siteHref: (path: string, hash: string) => formatSiteHref(path, hash, search),
	};
	const live = "https://tensquads-ui-preview.moe-678.workers.dev";
	for (const origin of ["", live]) {
		const images = `${origin}/dashboards/admin?view=images#registry`;
		const dashboard = new URL(rewriteRepoLink(images, "", options), "https://preview.invalid");
		expect(dashboard.origin).toBe("https://preview.invalid");
		expect(dashboard.pathname).toBe("/dashboards/admin");
		expect(dashboard.hash).toBe("#registry");
		expect(Object.fromEntries(dashboard.searchParams)).toEqual({
			view: "images",
			locale: "ar",
			dir: "rtl",
			theme: "dark",
		});
		expect(rewriteRepoLink(images, "", { mode: "markdown", locale: "ar" })).toBe(images);
		expect(rewriteRepoLink(`${origin}/foundations/mascots/motion`, "", options)).toBe(
			"/foundations/mascots/motion?locale=ar&dir=rtl&theme=dark",
		);
		expect(rewriteRepoLink(`${origin}/templates?theme=light&group=data`, "", options)).toBe(
			"/templates?theme=light&group=data&locale=ar&dir=rtl",
		);
		for (const file of [
			"/start.md?locale=en",
			"/llms.txt",
			"/components.json",
			"/logo.svg",
			"/design/Main.dc.html",
		]) {
			expect(rewriteRepoLink(origin + file, "", options)).toBe(origin + file);
		}
	}
	for (const href of [
		"#props",
		"https://example.org/components",
		"https://[invalid",
		"//example.org/templates",
		"mailto:info@example.org",
	]) {
		expect(rewriteRepoLink(href, "", options)).toBe(href);
	}
});

test("a Markdown destination with its own locale controls its direction", () => {
	const english = { locale: "en", dir: "ltr", theme: "dark" };
	const arabic = { locale: "ar", dir: "rtl", theme: "dark" };
	expect(formatSiteHref("/dashboards/home?locale=ar", "", english)).toBe("/dashboards/home?locale=ar&theme=dark");
	expect(formatSiteHref("/dashboards/home?locale=en", "", arabic)).toBe("/dashboards/home?locale=en&theme=dark");
	expect(formatSiteHref("/dashboards/home?locale=ar&dir=rtl", "", english)).toBe(
		"/dashboards/home?locale=ar&dir=rtl&theme=dark",
	);
});

test("every component doc renders without repository-relative links", () => {
	const components = Object.values(catalogGroups).flat();
	const destinations = new Map<string, Set<string>>();
	const fragmentLinks: URL[] = [];
	const labels = {
		copy: "Copy",
		copied: "Copied",
		copyFailed: "Copy failed",
		codeLabel: "Code",
		description: "Description",
		props: "Props",
		usage: "Usage",
	};

	for (const name of components) {
		const sourceName = componentDocumentName(name);
		const dir = `packages/ui/src/react/${sourceName}`;
		const raw = readFileSync(`${repoRoot}/${dir}/${sourceName}.md`, "utf8");
		const { container, unmount } = render(
			<MarkdownDocument
				markdown={raw}
				labels={labels}
				resolveHref={(href) => rewriteRepoLink(href, dir, { mode: "html" })}
			/>,
		);
		const relativeHrefs = Array.from(container.querySelectorAll("a[href]"))
			.map((anchor) => anchor.getAttribute("href") ?? "")
			.filter((href) => href.startsWith(".") || href.includes("../"));
		expect(relativeHrefs, `Rendered ${name} doc still has relative links`).toEqual([]);
		destinations.set(
			`/components/${name}`,
			new Set(Array.from(container.querySelectorAll("[id]"), (node) => node.id)),
		);
		for (const anchor of container.querySelectorAll("a[href]")) {
			const target = new URL(anchor.getAttribute("href") ?? "", "https://preview.invalid");
			if (target.origin === "https://preview.invalid" && target.pathname.startsWith("/components/") && target.hash) {
				fragmentLinks.push(target);
			}
		}
		unmount();
	}
	expect(fragmentLinks.length).toBeGreaterThan(0);
	for (const target of fragmentLinks) {
		expect(destinations.get(target.pathname)?.has(decodeURIComponent(target.hash.slice(1))), target.href).toBe(true);
	}
});

test("headings and TOC use GitHub fragments, including repeated and colliding slugs", () => {
	const markdown =
		"# Title\n\n## 4.8 Gallery site shell\n\n## A & B: `code`\n\n## Café العربية\n\n## Repeat\n\n## Repeat\n\n## Repeat-1\n\n## Repeat";
	const ids = ["48-gallery-site-shell", "a--b-code", "café-العربية", "repeat", "repeat-1", "repeat-1-1", "repeat-2"];
	const { container } = render(<MarkdownProse markdown={markdown} headingIds omitTitle />);
	expect(Array.from(container.querySelectorAll("h2"), (heading) => heading.id)).toEqual(ids);
	expect(extractMarkdownToc(markdown).map(({ id }) => id)).toEqual(ids);
});

test("workflow README mappings depend on whether the destination renders the document", () => {
	for (const [directory, route] of [
		["workflow-builder", "/nodes"],
		["workflows", "/workflows"],
	]) {
		const path = `templates/${directory}/README.md#accessibility`;
		expect(rewriteRepoLink(path, "", { mode: "html" })).toBe(`${REPO_BLOB_BASE}/${path}`);
		expect(rewriteRepoLink(path, "", { mode: "markdown", locale: "ar" })).toBe(`${route}.md?locale=ar#accessibility`);
	}
});

test("the rendered guide resolves repository paths from the repository root", () => {
	const markdown = readFileSync(`${repoRoot}/DESIGN.md`, "utf8");
	const { container } = render(
		<MarkdownProse
			markdown={markdown}
			headingIds
			resolveHref={(href) => rewriteRepoLink(href, "", { mode: "html" })}
		/>,
	);
	const hrefs = Array.from(container.querySelectorAll("a[href]"), (anchor) => anchor.getAttribute("href") ?? "");
	expect(hrefs).toContain(`${REPO_BLOB_BASE}/templates/workflow-builder/README.md`);
	for (const href of hrefs) {
		const target = new URL(href, "https://preview.invalid/foundations/guide");
		expect(target.pathname, href).not.toMatch(/^\/foundations\/(?:templates|packages|design)\//);
	}
});
