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

beforeAll(() => {
	Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});
afterEach(cleanup);

describe("real replies", () => {
	it("cuts and repairs every program at every character, and the parser reads each result", () => {
		const parser = createParser(schema);
		for (const { id, text } of replies) {
			for (const program of programs(text)) {
				for (let end = 1; end <= program.length; end += 1) {
					const prepared = prepareProgram(program.slice(0, end), schema, { streaming: true });
					expect(() => parser.parse(prepared), `${id} at ${end}`).not.toThrow();
				}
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

	// Rendering at every character takes minutes, so the reply grows in small steps of changing size.
	it.each(replies)("renders $id while it streams in", ({ text, locale }) => {
		const errors = vi.spyOn(console, "error");
		const view = render(<ChatReply reply="" locale={locale} isStreaming />);
		for (let end = 1; end < text.length; end += 1 + (end % 23)) {
			view.rerender(<ChatReply reply={text.slice(0, end)} locale={locale} isStreaming />);
		}
		act(() => view.rerender(<ChatReply reply={text} locale={locale} isStreaming={false} onError={() => {}} />));
		expect(errors).not.toHaveBeenCalled();
		errors.mockRestore();
	});
});
