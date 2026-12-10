// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { catalogGroups, componentDocumentName } from "../../catalog-groups";
import { REPO_BLOB_BASE, rewriteRepoLink } from "../../markdown-links";
import { MarkdownDocument, MarkdownProse } from "./markdown-document";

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
		"/nodes?locale=ar#accessibility",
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

test("every component doc renders without repository-relative links", () => {
	const components = Object.values(catalogGroups).flat();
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
		unmount();
	}
});
