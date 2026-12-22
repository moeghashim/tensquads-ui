import { Fragment } from "react";
import { slugifyHeading } from "../../markdown-path";
import { CopyCodeButton } from "../copy-code-button";

type MarkdownBlock = { lineNumber: number } & (
	| { type: "heading"; level: number; text: string; id: string }
	| { type: "paragraph"; text: string }
	| { type: "code"; language: string; text: string }
	| { type: "list"; ordered: boolean; items: string[][] }
	| { type: "table"; headers: string[]; rows: string[][] }
	| { type: "rule" }
);

type MarkdownLabels = {
	copy: string;
	copied: string;
	copyFailed: string;
	codeLabel: string;
	description: string;
	props: string;
	usage: string;
};

const listMarker = /^( *)([-*]|\d+\.)( +)(.+)$/;
const rule = /^---+\s*$/;
const tableDivider = /^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/;

function tableCells(line: string) {
	return line
		.trim()
		.slice(1, -1)
		.split(/(?<!\\)\|/)
		.map((cell) => cell.trim().replaceAll("\\|", "|"));
}

function parseMarkdown(markdown: string): MarkdownBlock[] {
	const lines = markdown.replaceAll("\r\n", "\n").split("\n");
	const blocks: MarkdownBlock[] = [];
	const headingIds = new Set<string>();
	let index = 0;

	while (index < lines.length) {
		const lineNumber = index + 1;
		const line = lines[index] ?? "";
		if (!line.trim()) {
			index += 1;
			continue;
		}
		const fence = line.match(/^```([\w-]*)\s*$/);
		if (fence) {
			const code: string[] = [];
			index += 1;
			while (index < lines.length && !lines[index]?.startsWith("```")) {
				code.push(lines[index] ?? "");
				index += 1;
			}
			index += 1;
			blocks.push({ lineNumber, type: "code", language: fence[1] ?? "", text: code.join("\n").trimEnd() });
			continue;
		}
		const heading = line.match(/^(#{1,6})\s+(.+)$/);
		if (heading) {
			const text = heading[2] ?? "";
			const base = slugifyHeading(text);
			let id = base;
			let suffix = 0;
			while (headingIds.has(id)) id = `${base}-${++suffix}`;
			headingIds.add(id);
			blocks.push({ lineNumber, type: "heading", level: heading[1]?.length ?? 1, text, id });
			index += 1;
			continue;
		}
		if (rule.test(line)) {
			blocks.push({ lineNumber, type: "rule" });
			index += 1;
			continue;
		}
		if (line.startsWith("|") && tableDivider.test(lines[index + 1] ?? "")) {
			const headers = tableCells(line);
			const rows: string[][] = [];
			index += 2;
			while (index < lines.length && lines[index]?.startsWith("|")) {
				rows.push(tableCells(lines[index] ?? ""));
				index += 1;
			}
			blocks.push({ lineNumber, type: "table", headers, rows });
			continue;
		}
		const listItem = line.match(listMarker);
		if (listItem) {
			const ordered = listItem[2]?.endsWith(".") ?? false;
			const items: string[][] = [];
			while (index < lines.length) {
				const item = lines[index]?.match(listMarker);
				if (!item || item[1] !== listItem[1] || (item[2]?.endsWith(".") ?? false) !== ordered) break;
				const indent = " ".repeat(item[0].length - (item[4]?.length ?? 0));
				const body = [item[4] ?? ""];
				index += 1;
				while (index < lines.length) {
					const continuation = lines[index] ?? "";
					if (!continuation.trim()) {
						while (index < lines.length && !lines[index]?.trim()) index += 1;
						if (lines[index]?.startsWith(indent)) body.push("");
						continue;
					}
					if (!continuation.startsWith(indent)) break;
					body.push(continuation.slice(indent.length));
					index += 1;
				}
				items.push(body);
			}
			blocks.push({ lineNumber, type: "list", ordered, items });
			continue;
		}
		const paragraph = [line.trim()];
		index += 1;
		while (
			index < lines.length &&
			lines[index]?.trim() &&
			!/^(#{1,6})\s|^```/.test(lines[index] ?? "") &&
			!listMarker.test(lines[index] ?? "") &&
			!rule.test(lines[index] ?? "") &&
			!tableDivider.test(lines[index + 1] ?? "")
		) {
			paragraph.push(lines[index]?.trim() ?? "");
			index += 1;
		}
		blocks.push({ lineNumber, type: "paragraph", text: paragraph.join(" ") });
	}

	return blocks;
}

// A long type may break after these characters, so no identifier is cut.
function withBreaks(type: string) {
	const parts = type.split(/(?<=[<(,])/);
	return parts.map((part, index) => (
		// biome-ignore lint/suspicious/noArrayIndexKey: the parts of one string never reorder.
		<Fragment key={index}>
			{index > 0 && <wbr />}
			{part}
		</Fragment>
	));
}

function InlineMarkdown({
	text,
	resolveHref,
	breakTypes = false,
}: {
	text: string;
	resolveHref?: (href: string) => string;
	breakTypes?: boolean;
}) {
	const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
	return (
		<>
			{segments.map((segment, index) => {
				const occurrence = segments.slice(0, index).filter((previous) => previous === segment).length;
				const key = `${segment}-${occurrence}`;
				if (segment.startsWith("`") && segment.endsWith("`")) {
					const code = segment.slice(1, -1);
					return <code key={key}>{breakTypes ? withBreaks(code) : code}</code>;
				}
				if (segment.startsWith("**") && segment.endsWith("**")) {
					return <strong key={key}>{segment.slice(2, -2)}</strong>;
				}
				const link = segment.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
				if (link?.[2]) {
					const href = resolveHref ? resolveHref(link[2]) : link[2];
					return (
						<a key={key} href={href}>
							{link[1]}
						</a>
					);
				}
				return segment;
			})}
		</>
	);
}

export function extractMarkdownToc(markdown: string, level = 2): { id: string; label: string }[] {
	return parseMarkdown(markdown)
		.filter(
			(block): block is Extract<MarkdownBlock, { type: "heading" }> =>
				block.type === "heading" && block.level === level,
		)
		.map((block) => ({ id: block.id, label: block.text.replace(/[`*]/g, "") }));
}

function ProseBlocks({
	blocks,
	headingOffset = 0,
	showCode = false,
	headingIds = false,
	resolveHref,
}: {
	blocks: MarkdownBlock[];
	headingOffset?: number;
	showCode?: boolean;
	headingIds?: boolean;
	resolveHref?: (href: string) => string;
}) {
	return (
		<>
			{blocks.map((block) => {
				const key = block.lineNumber;
				if (block.type === "heading") {
					const Heading = `h${Math.min(block.level + headingOffset, 6)}` as "h2" | "h3" | "h4" | "h5" | "h6";
					return (
						<Heading key={key} id={headingIds ? block.id : undefined}>
							<InlineMarkdown text={block.text} resolveHref={resolveHref} />
						</Heading>
					);
				}
				if (block.type === "paragraph")
					return (
						<p key={key}>
							<InlineMarkdown text={block.text} resolveHref={resolveHref} />
						</p>
					);
				if (block.type === "list") {
					const List = block.ordered ? "ol" : "ul";
					return (
						<List key={key}>
							{block.items.map(([first, ...continuation]) => (
								<li key={first}>
									{continuation.length ? (
										<ProseBlocks
											blocks={parseMarkdown([first, ...continuation].join("\n"))}
											showCode={showCode}
											resolveHref={resolveHref}
										/>
									) : (
										<InlineMarkdown text={first ?? ""} resolveHref={resolveHref} />
									)}
								</li>
							))}
						</List>
					);
				}
				if (block.type === "table") {
					return (
						// A narrow screen scrolls the table, so the keyboard must reach the wrapper.
						// biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls, and this is a table.
						<div
							key={key}
							className="doc-table-wrap"
							role="group"
							aria-label={block.headers.join(", ")}
							// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard.
							tabIndex={0}
						>
							<table className="foundation-table">
								<thead>
									<tr>
										{block.headers.map((cell) => (
											<th key={cell} scope="col" data-column={cell.toLowerCase()}>
												<InlineMarkdown text={cell} resolveHref={resolveHref} />
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{block.rows.map((row) => (
										<tr key={row.join("|")}>
											{row.map((cell, columnIndex) => (
												<td
													key={block.headers[columnIndex]}
													data-column={block.headers[columnIndex]?.toLowerCase()}
												>
													<InlineMarkdown
														text={cell}
														resolveHref={resolveHref}
														breakTypes={block.headers[columnIndex] === "Type"}
													/>
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					);
				}
				if (block.type === "rule") return <hr key={key} />;
				if (block.type === "code" && showCode)
					return (
						// biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard focusable
						<pre key={key} tabIndex={0}>
							<code>{block.text}</code>
						</pre>
					);
				return null;
			})}
		</>
	);
}

export function MarkdownProse({
	markdown,
	showCode = false,
	omitTitle = false,
	headingIds = false,
	resolveHref,
}: {
	markdown: string;
	showCode?: boolean;
	omitTitle?: boolean;
	headingIds?: boolean;
	resolveHref?: (href: string) => string;
}) {
	const blocks = parseMarkdown(markdown);
	if (omitTitle && blocks[0]?.type === "heading" && blocks[0].level === 1) blocks.shift();
	return <ProseBlocks blocks={blocks} showCode={showCode} headingIds={headingIds} resolveHref={resolveHref} />;
}

export function extractMarkdownCode(markdown: string): { hasUsage: boolean; firstCode: string | null } {
	const blocks = parseMarkdown(markdown);
	const codeBlocks = blocks.filter(
		(block): block is Extract<MarkdownBlock, { type: "code" }> => block.type === "code",
	);
	return {
		hasUsage: codeBlocks.length > 0,
		firstCode: codeBlocks[0]?.text ?? null,
	};
}

export function MarkdownDocument({
	markdown,
	labels,
	resolveHref,
}: {
	markdown: string;
	labels: MarkdownLabels;
	resolveHref?: (href: string) => string;
}) {
	const blocks = parseMarkdown(markdown).filter((block) => !(block.type === "heading" && block.level === 1));
	const descriptionIndex = blocks.findIndex((block) => block.type === "paragraph");
	const description = descriptionIndex >= 0 ? blocks[descriptionIndex] : undefined;
	// The localized section already supplies the Props heading and its fragment.
	// So a subheading of "## Props" moves up one level, to sit directly under it.
	let inProps = true;
	const levelled = blocks.map((block) => {
		if (block.type !== "heading") return block;
		if (block.level === 2) inProps = block.id === "props";
		return block.level > 2 && inProps ? { ...block, level: block.level - 1 } : block;
	});
	const props = levelled.filter(
		(block, index) =>
			index !== descriptionIndex &&
			block.type !== "code" &&
			!(block.type === "heading" && block.level === 2 && block.id === "props"),
	);
	const usage = blocks.filter((block): block is Extract<MarkdownBlock, { type: "code" }> => block.type === "code");

	return (
		<div className="markdown-document">
			<section id="description" className="doc-sec" aria-label={labels.description}>
				<h2>{labels.description}</h2>
				{description?.type === "paragraph" ? (
					<p lang="en" dir="ltr">
						<InlineMarkdown text={description.text} resolveHref={resolveHref} />
					</p>
				) : null}
			</section>
			<section id="props" className="doc-sec" aria-label={labels.props}>
				<h2>{labels.props}</h2>
				{/* Component docs are written in English; keep them left-to-right on Arabic pages. */}
				<div lang="en" dir="ltr" className="markdown-document__body">
					<ProseBlocks blocks={props} headingOffset={1} headingIds resolveHref={resolveHref} />
				</div>
			</section>
			{usage.length > 0 && (
				<section id="usage" className="doc-sec" aria-label={labels.usage}>
					<h2>{labels.usage}</h2>
					{usage.map((block) => (
						<div className="copyable-code" key={`${block.language}-${block.text}`}>
							<div className="copyable-code__header">
								<span>{block.language || labels.codeLabel}</span>
								<CopyCodeButton
									code={block.text}
									copyLabel={labels.copy}
									copiedLabel={labels.copied}
									failedLabel={labels.copyFailed}
								/>
							</div>
							<pre>
								<code>{block.text}</code>
							</pre>
						</div>
					))}
				</section>
			)}
		</div>
	);
}
