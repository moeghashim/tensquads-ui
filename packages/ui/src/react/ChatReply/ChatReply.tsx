"use client";

import type { ActionEvent } from "@openuidev/react-lang";
import { type ElementType, type ReactNode, useEffect, useRef, useState } from "react";
import { ProgramRenderer, type TensquadsRendererProps } from "../../openui/TensquadsRenderer.js";
import type { Locale } from "../../schemas/index.js";
import { AutoHeight } from "../internal/AutoHeight.js";

type ReplyBlock = { kind: "markdown" | "openui"; value: ReactNode };
type BlockContext = {
	locale: Locale;
	streaming: boolean;
	openUI: (stream: string, key: string, closed: boolean) => ReactNode;
};

export type ChatReplyProps = {
	reply: string;
	locale?: Locale;
	plainText?: boolean;
	onError?: TensquadsRendererProps["onError"];
	onAction?: (event: ActionEvent, blockId: string) => ReturnType<NonNullable<TensquadsRendererProps["onAction"]>>;
	locked?: boolean | ((blockId: string) => boolean);
} & Omit<TensquadsRendererProps, "stream" | "locale" | "onError" | "onAction">;

export function ChatReply({
	reply,
	locale = "en",
	plainText = false,
	onError,
	onAction,
	locked = false,
	...rendererProps
}: ChatReplyProps) {
	const [streamed] = useState(Boolean(rendererProps.isStreaming));
	const hasContent = reply.trim().length > 0;
	const resolveAttrs = streamed
		? {
				className: "ts-chat-reply ts-motion-resolve",
				"data-ts-resolving": !hasContent ? "" : undefined,
				"data-ts-resolved": hasContent ? "" : undefined,
			}
		: { className: "ts-chat-reply" };
	const contentAttr = streamed ? "" : undefined;

	const wrap = (content: ReactNode) => (streamed ? <AutoHeight>{content}</AutoHeight> : content);
	if (plainText) {
		return wrap(
			<div {...resolveAttrs} dir="auto">
				<div className="ts-chat-reply__plain" data-ts-content={contentAttr}>
					{plainTextLinks(reply)}
				</div>
			</div>,
		);
	}
	const blocks = renderBlocks(
		reply.replace(/\r\n?/g, "\n"),
		{
			locale,
			streaming: Boolean(rendererProps.isStreaming),
			openUI: (stream, key, closed) => {
				const isLocked = typeof locked === "function" ? locked(key) : locked;
				const replyStreams = rendererProps.isStreaming;
				return (
					<OpenUIBlock
						className={streamed ? "ts-chat-reply__openui ts-motion-stream-enter" : "ts-chat-reply__openui"}
						key={key}
						locale={locale}
						locked={isLocked}
						finished={!replyStreams && (closed || replyStreams === false)}
					>
						<ProgramRenderer
							{...rendererProps}
							closed={closed}
							// A locked block is complete: its last line ends it.
							stream={isLocked && !replyStreams ? `${stream}\n` : stream}
							locale={locale}
							onError={onError}
							onAction={onAction ? (event) => onAction(event, key) : undefined}
							isStreaming={isLocked || replyStreams}
						/>
					</OpenUIBlock>
				);
			},
		},
		"",
		contentAttr,
	);
	const groups: { kind: ReplyBlock["kind"]; values: ReactNode[] }[] = [];
	for (const block of blocks) {
		const previous = groups.at(-1);
		if (block.kind === "markdown" && previous?.kind === "markdown") previous.values.push(block.value);
		else groups.push({ kind: block.kind, values: [block.value] });
	}
	return wrap(
		<div {...resolveAttrs} dir="auto">
			{groups.map((group, index) =>
				group.kind === "markdown" ? (
					<div className="ts-chat-reply__markdown" key={`markdown-${index}`}>
						{group.values}
					</div>
				) : (
					group.values
				),
			)}
		</div>,
	);
}

/** True when the renderer put nothing on the page: no text and nothing but bare wrappers. */
function drawsNothing(block: Element): boolean {
	return [...block.childNodes].every((node) => {
		if (node instanceof Element) {
			if (node.matches(".ts-chat-reply__locked-note, .ts-chat-reply__fault")) return true;
			const drawn = "input,textarea,select,button,svg,img,canvas,video,iframe,table,[role],[class],[data-slot]";
			return !node.textContent?.trim() && !node.matches(drawn) && !node.querySelector(drawn);
		}
		return !node.textContent?.trim();
	});
}

function OpenUIBlock({
	children,
	className,
	locale,
	locked,
	finished,
}: {
	children: ReactNode;
	className: string;
	locale: Locale;
	locked: boolean;
	finished: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);
	// A finished block that drew something is not at fault when the reader then dismisses it.
	const drew = useRef(false);
	const [faulty, setFaulty] = useState(false);
	useEffect(() => {
		const block = ref.current;
		if (!block) return;
		const check = () => {
			drew.current ||= finished && !drawsNothing(block);
			setFaulty(finished && !drew.current);
		};
		check();
		const observer = new MutationObserver(check);
		observer.observe(block, { childList: true, subtree: true, characterData: true });
		return () => observer.disconnect();
	}, [finished]);
	return (
		<div ref={ref} className={className} data-locked={locked ? "" : undefined}>
			{children}
			{faulty && (
				<p className="ts-chat-reply__fault">
					{locale === "ar" ? "تعذّر عرض هذا الجزء." : "This part could not be shown."}
				</p>
			)}
			{locked && !faulty && (
				<p className="ts-chat-reply__locked-note">
					<svg
						aria-hidden="true"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="m3.5 8.5 3 3 6-7" />
					</svg>
					{locale === "ar" ? "أُرسلت" : "Sent"}
				</p>
			)}
		</div>
	);
}

function plainTextLinks(text: string): ReactNode[] {
	const nodes: ReactNode[] = [];
	const pattern = /https?:\/\/[^\s<>]+/g;
	let cursor = 0;
	for (const match of text.matchAll(pattern)) {
		let value = match[0];
		let depth = 0;
		for (let index = 0; index < value.length; index += 1) {
			if (value[index] === "(") depth += 1;
			else if (value[index] === ")") {
				if (depth === 0) {
					value = value.slice(0, index);
					break;
				}
				depth -= 1;
			}
		}
		value = value.replace(/[.,!?:;]+$/, "");
		const start = match.index ?? 0;
		if (start > cursor) nodes.push(text.slice(cursor, start));
		nodes.push(
			<a key={`${start}:${value}`} href={value} dir="ltr" rel="noreferrer">
				{value}
			</a>,
		);
		cursor = start + value.length;
	}
	if (cursor < text.length) nodes.push(text.slice(cursor));
	return nodes;
}

type Fence = { marker: string; info: string };
type Lines = { length: number; at(index: number): string | undefined };

function openingFence(line: string): Fence | undefined {
	const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
	if (!match || (match[1]?.startsWith("`") && match[2]?.includes("`"))) return undefined;
	return { marker: match[1] ?? "", info: (match[2] ?? "").trim() };
}

function closesFence(line: string, fence: Fence): boolean {
	const match = line.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);
	return !!match && match[1]?.[0] === fence.marker[0] && (match[1]?.length ?? 0) >= fence.marker.length;
}

function readFence(lines: Lines, start: number, fence: Fence) {
	let end = start + 1;
	while (end < lines.length && !closesFence(lines.at(end) ?? "", fence)) end += 1;
	const indentation = lineIndent(lines.at(start) ?? "");
	const code: string[] = [];
	for (let index = start + 1; index < end; index += 1) code.push(removeIndent(lines.at(index) ?? "", indentation));
	return {
		value: code.join("\n"),
		end: Math.min(end + 1, lines.length),
		closed: end < lines.length,
	};
}

function lineIndent(line: string): number {
	return line.match(/^[ \t]*/)?.[0].replace(/\t/g, "    ").length ?? 0;
}

function removeIndent(line: string, amount: number): string {
	let index = 0;
	let removed = 0;
	while (index < line.length && removed < amount && /[ \t]/.test(line[index] ?? "")) {
		removed += line[index++] === "\t" ? 4 : 1;
	}
	return " ".repeat(Math.max(0, removed - amount)) + line.slice(index);
}

function listItem(line: string) {
	const match = line.match(/^[ \t]*([-*+]|\d+\.)([ \t]+)(.*)$/);
	if (!match) return undefined;
	const marker = match[1] ?? "";
	return {
		indent: lineIndent(line),
		contentIndent: lineIndent(line) + marker.length + lineIndent(match[2] ?? ""),
		ordered: /^\d/.test(marker),
		start: Number.parseInt(marker, 10),
		text: match[3] ?? "",
	};
}

function matchHeading(line: string) {
	return line.match(/^ {0,3}(#{1,6})\s+(.+?)(?:[ \t]+#+)?[ \t]*$/);
}

function isBreakLine(line: string): boolean {
	return /^\s*<br\s*\/?>\s*$/i.test(line);
}

function isParagraphLine(line: string): boolean {
	return !!line.trim() && !openingFence(line) && !matchHeading(line) && !listItem(line) && !isBreakLine(line);
}

/** The cells of one table line. A bar after a backslash is text. */
function tableCells(line: string): string[] {
	const cells = line
		.trim()
		.replace(/^\|/, "")
		.replace(/(?<!\\)\|$/, "")
		.split(/(?<!\\)\|/);
	return cells.map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

type Align = "start" | "center" | "end";

function tableStart(header: string, delimiter: string): Align[] | undefined {
	if (!header.includes("|") || !delimiter.includes("-")) return undefined;
	const marks = tableCells(delimiter);
	if (marks.length !== tableCells(header).length || !marks.every((mark) => /^:?-+:?$/.test(mark))) return undefined;
	return marks.map((mark) => (mark.endsWith(":") ? (mark.startsWith(":") ? "center" : "end") : "start"));
}

/** A header line that streams in, before the line of dashes under it is complete. */
function pendingTable(lines: Lines, index: number): boolean {
	const line = lines.at(index) ?? "";
	if (!line.includes("|")) return false;
	// A line without its end is a header only when it starts with a bar.
	if (index === lines.length - 1) return line.trimStart().startsWith("|");
	const next = lines.at(index + 1) ?? "";
	return index === lines.length - 2 && /^[ \t|:-]*$/.test(next) && !tableStart(line, next);
}

function readListBody(lines: Lines, start: number, item: NonNullable<ReturnType<typeof listItem>>) {
	let firstContinuation = start + 1;
	while (firstContinuation < lines.length && !lines.at(firstContinuation)?.trim()) firstContinuation += 1;
	const indentation =
		openingFence(item.text) || listItem(item.text)
			? item.contentIndent
			: Math.min(item.contentIndent, lineIndent(lines.at(firstContinuation) ?? ""));
	const body: Lines = {
		length: lines.length - start,
		at(index) {
			if (index === 0) return item.text;
			const line = lines.at(start + index);
			return line === undefined ? undefined : removeIndent(line, indentation);
		},
	};
	let paragraph = false;
	function blockEnd(index: number): number {
		const line = body.at(index) ?? "";
		paragraph = isParagraphLine(line);
		const fence = openingFence(line);
		if (fence) return readFence(body, index, fence).end;
		const nested = listItem(line);
		if (nested) return readListBody(body, index, nested).end;
		return index + 1;
	}
	let end = blockEnd(0);
	while (end < body.length) {
		let next = end;
		while (next < body.length && !body.at(next)?.trim()) next += 1;
		if (next === body.length) {
			end = next;
			break;
		}
		const original = lines.at(start + next) ?? "";
		if (lineIndent(original) <= item.indent) {
			if (next === end && paragraph && isParagraphLine(body.at(next) ?? "")) {
				end = blockEnd(next);
				continue;
			}
			if (listItem(original)) end = next;
			break;
		}
		end = blockEnd(next);
	}
	return { lines: Array.from({ length: end }, (_, index) => body.at(index) ?? ""), end: start + end };
}

function renderBlocks(source: string, context: BlockContext, prefix = "", contentAttr?: ""): ReplyBlock[] {
	const lines = source.split("\n");
	const lineAt = (lineIndex: number) => lines[lineIndex] ?? "";
	const nodes: ReplyBlock[] = [];
	const entrance = () =>
		contentAttr === undefined
			? undefined
			: nodes.length === 0
				? { "data-ts-content": contentAttr }
				: { className: "ts-motion-stream-enter" };
	let index = 0;
	const pendingFence = (lineIndex: number) => {
		const candidate = lineAt(lineIndex).replace(/^ {0,3}/, "");
		return lineIndex === lines.length - 1 && !!candidate && "```openui".startsWith(candidate);
	};
	function readList(first: NonNullable<ReturnType<typeof listItem>>): ReactNode {
		const key = `list-${index}`;
		const items: ReactNode[] = [];
		while (index < lines.length) {
			const item = listItem(lineAt(index));
			if (!item || item.indent !== first.indent || item.ordered !== first.ordered) break;
			const itemKey = `${prefix}item-${index}`;
			const body = readListBody(lines, index, item);
			index = body.end;
			items.push(
				<li
					key={itemKey}
					className={contentAttr !== undefined && items.length > 0 ? "ts-motion-stream-enter" : undefined}
				>
					{renderBlocks(body.lines.join("\n"), context, `${itemKey}/`).map((block) => block.value)}
				</li>,
			);
		}
		return first.ordered ? (
			<ol key={key} start={first.start} {...entrance()}>
				{items}
			</ol>
		) : (
			<ul key={key} {...entrance()}>
				{items}
			</ul>
		);
	}
	function readTable(align: Align[]): ReactNode {
		const key = `table-${index}`;
		const row = (cells: string[], Cell: "th" | "td") => (
			<>
				{align.map((side, column) => (
					<Cell key={column} data-align={side} scope={Cell === "th" ? "col" : undefined}>
						{inline(cells[column] ?? "")}
					</Cell>
				))}
			</>
		);
		const header = tableCells(lineAt(index));
		const rows: string[][] = [];
		for (index += 2; index < lines.length; index += 1) {
			const line = lineAt(index);
			if (!line.includes("|") || !isParagraphLine(line)) break;
			rows.push(tableCells(line));
		}
		return (
			// biome-ignore lint/a11y/useSemanticElements: A named scroll area, not a set of form controls.
			<div
				key={key}
				role="group"
				aria-label={context.locale === "ar" ? "جدول" : "Table"}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users scroll a wide table.
				tabIndex={0}
				dir={context.locale === "ar" ? "rtl" : "ltr"}
				{...entrance()}
				className={`ts-chat-reply__table${entrance()?.className ? ` ${entrance()!.className}` : ""}`}
			>
				<table>
					<thead>
						<tr>{row(header, "th")}</tr>
					</thead>
					<tbody>
						{rows.map((cells, at) => (
							<tr key={at}>{row(cells, "td")}</tr>
						))}
					</tbody>
				</table>
			</div>
		);
	}
	while (index < lines.length) {
		const line = lineAt(index);
		if (!line.trim() || isBreakLine(line) || pendingFence(index)) {
			index += 1;
			continue;
		}
		const fence = openingFence(line);
		if (fence) {
			const key = `${prefix}fence-${index}`;
			const block = readFence(lines, index, fence);
			index = block.end;
			if (fence.info === "openui" && fence.marker[0] === "`") {
				nodes.push({ kind: "openui", value: context.openUI(block.value, key, block.closed) });
			} else {
				nodes.push({
					kind: "markdown",
					value: (
						<pre dir="ltr" key={key} {...entrance()}>
							<code>{block.value}</code>
						</pre>
					),
				});
			}
			continue;
		}
		const heading = matchHeading(line);
		if (heading) {
			const Tag = `h${heading[1]?.length ?? 1}` as ElementType;
			nodes.push({
				kind: "markdown",
				value: (
					<Tag key={`heading-${index}`} {...entrance()}>
						{inline(heading[2] ?? "")}
					</Tag>
				),
			});
			index += 1;
			continue;
		}
		const list = listItem(line);
		if (list) {
			nodes.push({ kind: "markdown", value: readList(list) });
			continue;
		}
		if (context.streaming && pendingTable({ length: lines.length, at: lineAt }, index)) break;
		const align = tableStart(line, lineAt(index + 1));
		if (align) {
			nodes.push({ kind: "markdown", value: readTable(align) });
			continue;
		}
		const key = `paragraph-${index}`;
		const paragraph = [line.trim()];
		index += 1;
		while (
			index < lines.length &&
			isParagraphLine(lineAt(index)) &&
			!pendingFence(index) &&
			!tableStart(lineAt(index), lineAt(index + 1)) &&
			!(context.streaming && pendingTable({ length: lines.length, at: lineAt }, index))
		) {
			paragraph.push(lineAt(index++).trim());
		}
		nodes.push({
			kind: "markdown",
			value: (
				<p key={key} {...entrance()}>
					{inline(paragraph.join(" "))}
				</p>
			),
		});
	}
	return nodes;
}

function inline(source: string): ReactNode[] {
	const nodes: ReactNode[] = [];
	const token = /(\\[\\`*_[\]{}()#+.!<>~|-]|`[^`]+`|\[([^\]]+)\]\(|\*\*((?:\\.|[^*\\])+)\*\*)/g;
	let cursor = 0;
	for (let match = token.exec(source); match; match = token.exec(source)) {
		if (match.index > cursor) nodes.push(source.slice(cursor, match.index));
		if (match[1]?.startsWith("\\")) nodes.push(match[1].slice(1));
		else if (match[1]?.startsWith("`")) nodes.push(<code key={match.index}>{match[1].slice(1, -1)}</code>);
		else if (match[2]) {
			const destination = linkDestination(source, token.lastIndex);
			if (!destination) {
				nodes.push(match[0]);
				cursor = token.lastIndex;
				continue;
			}
			token.lastIndex = destination.end;
			const href = safeHref(destination.value);
			nodes.push(
				href ? (
					<a key={match.index} href={href}>
						{match[2]}
					</a>
				) : (
					match[2]
				),
			);
		} else {
			nodes.push(
				<strong key={match.index}>{(match[3] ?? "").replace(/\\([\\`*_[\]{}()#+.!<>~|-])/g, "$1")}</strong>,
			);
		}
		cursor = token.lastIndex;
	}
	if (cursor < source.length) nodes.push(source.slice(cursor));
	return nodes;
}

function linkDestination(source: string, start: number): { value: string; end: number } | undefined {
	let depth = 1;
	for (let index = start; index < source.length; index += 1) {
		const character = source[index];
		if (character === "\\") index += 1;
		else if (character === "(") depth += 1;
		else if (character === ")") {
			depth -= 1;
			if (depth === 0) {
				return { value: source.slice(start, index).replace(/\\([()\\])/g, "$1"), end: index + 1 };
			}
		}
	}
	return undefined;
}

function safeHref(value: string): string | undefined {
	try {
		const url = new URL(value);
		if (["http:", "https:", "mailto:"].includes(url.protocol)) {
			return value;
		}
	} catch {
		return undefined;
	}
	return undefined;
}
