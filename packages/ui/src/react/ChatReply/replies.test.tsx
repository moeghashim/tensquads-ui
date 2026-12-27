import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createParser } from "@openuidev/lang-core";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary } from "../../openui/library.js";
import { prepareProgram } from "../../openui/prepare-program.js";
import { ChatReply } from "./ChatReply.js";

// Real replies of two models, from the questions of D83.
const root = join(process.cwd(), "packages/ui/src/react/ChatReply/replies");
const replies = ["before", "draft"].flatMap((set) =>
	["haiku", "sonnet"].flatMap((model) =>
		readdirSync(join(root, set, model)).map((file) => ({
			id: `${set}/${model}/${file}`,
			locale: file.endsWith("-ar.txt") ? ("ar" as const) : ("en" as const),
			text: readFileSync(join(root, set, model, file), "utf8"),
		})),
	),
);
const programs = (text: string) => [...text.matchAll(/```openui\n([\s\S]*?)\n```/g)].map((match) => match[1]!);
const schema = createTensquadsLibrary("en").toJSONSchema();

/** Parts that a chart or a list works out from all its items, so they change while the items arrive. */
const DERIVED =
	".ts-bar-chart__axis, .ts-visually-hidden, [aria-live], [class*='count'], [class*='__summary'], .ts-live-runs__subtitle, [data-title-pending] .ts-task-queue__heading";

/** Small steps inside an OpenUI block, where values form, and larger ones around it. A long reply takes larger steps. */
const step = (text: string, end: number) =>
	Math.ceil((1 + (end % (text.slice(0, end).split("```").length % 2 ? 97 : 23))) * Math.max(1, text.length / 1200));

/** Each text, field value and highlighted bar that the OpenUI blocks show. */
function valuesOf(container: HTMLElement): string[] {
	return Array.from(container.querySelectorAll(".ts-chat-reply__openui"), (block) => {
		const values: string[] = [];
		const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const value = node.textContent!.trim();
			if (value && !node.parentElement!.closest(DERIVED)) values.push(value);
		}
		for (const field of block.querySelectorAll("input, textarea")) {
			const { value, placeholder } = field as HTMLInputElement;
			values.push(...[value, placeholder].filter(Boolean));
		}
		for (const segment of block.querySelectorAll(".ts-bar-chart__segment--strong")) {
			values.push(`highlighted ${segment.closest(".ts-bar-chart__column")!.getAttribute("aria-label")}`);
		}
		return values;
	}).flat();
}

/** What the reader has at the end: the text, the values and the elements in order. */
function shown(container: HTMLElement) {
	return {
		values: valuesOf(container),
		// Without the announcements of what arrived while the reply streamed.
		text: Array.from(container.querySelectorAll(".ts-chat-reply__openui, .ts-chat-reply__markdown"), (part) => {
			const copy = part.cloneNode(true) as Element;
			for (const live of copy.querySelectorAll("[aria-live], .ts-visually-hidden")) live.remove();
			return copy.textContent;
		}),
		elements: Array.from(
			container.querySelectorAll(".ts-chat-reply__openui *"),
			(element) =>
				`${element.tagName} ${element.getAttribute("data-slot") ?? ""} ${element.hasAttribute("disabled")}`,
		),
	};
}

beforeAll(() => {
	Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});
afterEach(cleanup);

describe("real replies", () => {
	it.each(replies)("cuts and repairs $id at every character, and the parser reads each result", ({ text }) => {
		const parser = createParser(schema);
		for (const program of programs(text)) {
			for (let end = 1; end <= program.length; end += 1) {
				const prepared = prepareProgram(program.slice(0, end), schema, { streaming: true });
				expect(() => parser.parse(prepared), `at ${end}`).not.toThrow();
			}
		}
	});

	it("leaves no parse fault after the repair", () => {
		const parser = createParser(schema);
		const faulty = replies.filter(({ text }) =>
			programs(text).some((program) => parser.parse(prepareProgram(program, schema)).meta.errors.length),
		);
		expect(faulty.map(({ id }) => id)).toEqual([]);
	});

	// Rendering at every character takes minutes, so the reply grows in steps of changing size.
	it.each(replies)("ends $id as a fresh render does, and shows nothing wrong on the way", async ({ text, locale }) => {
		const fresh = render(<ChatReply reply={text} locale={locale} isStreaming={false} />);
		const expected = shown(fresh.container);
		const values = new Set(valuesOf(fresh.container));
		fresh.unmount();

		const errors = vi.spyOn(console, "error");
		const view = render(<ChatReply reply="" locale={locale} isStreaming />);
		const wrong = new Set<string>();
		for (let end = 1; end < text.length; end += step(text, end)) {
			view.rerender(<ChatReply reply={text.slice(0, end)} locale={locale} isStreaming />);
			for (const value of valuesOf(view.container)) if (!values.has(value)) wrong.add(value);
		}
		// Controls turn on one tick after the stream ends.
		await act(async () => view.rerender(<ChatReply reply={text} locale={locale} isStreaming={false} />));
		expect(shown(view.container)).toEqual(expected);
		expect([...wrong]).toEqual([]);
		expect(errors).not.toHaveBeenCalled();
		errors.mockRestore();
	});
});
