import { createParser } from "@openuidev/lang-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSystemPrompt, createChatHandler, MAX_BODY_BYTES, MAX_TURNS, type OpenUIStreamProvider } from "./index.js";
import { createServerLibrary } from "./registry.js";

type Input = Parameters<OpenUIStreamProvider["stream"]>[0];

/** The whole body, without a real wait between the pieces of a sample. Fake timers must be on. */
async function drain(response: Response) {
	const text = response.text();
	await vi.runAllTimersAsync();
	return text;
}

function recorder(reply = "Hello") {
	const inputs: Input[] = [];
	const provider: OpenUIStreamProvider = {
		async *stream(input) {
			inputs.push(input);
			yield reply;
		},
	};
	return { inputs, provider };
}

function post(body: unknown) {
	return new Request("https://app.test/api/chat", {
		method: "POST",
		body: typeof body === "string" ? body : JSON.stringify(body),
	});
}

const ask = (locale: "en" | "ar" = "en") => post({ locale, turns: [{ role: "user", content: "Sales?" }] });

describe("createChatHandler", () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("reads, builds the chat prompt and streams the reply", async () => {
		const { inputs, provider } = recorder();
		const handler = createChatHandler({ provider, persona: "You are Petra.", rules: ["Be brief.", "Be kind."] });
		const response = await handler(ask());
		expect(response.status).toBe(200);
		expect(await response.text()).toBe("Hello");
		const system = buildSystemPrompt({
			locale: "en",
			mode: "chat",
			persona: "You are Petra.",
			extra: "## More rules\n- Be brief.\n- Be kind.",
		});
		expect(inputs[0]?.system).toBe(system);
		expect(inputs[0]?.systemPrefix).toBe(system);
		expect(inputs[0]?.turns).toEqual([{ role: "user", content: "Sales?" }]);
	});

	it("passes components to the prompt and rejects an unknown name at once", async () => {
		const { inputs, provider } = recorder();
		await (await createChatHandler({ provider, components: ["StatTile"], rules: "One tile." })(ask())).text();
		expect(inputs[0]?.system).toContain("StatTile(");
		expect(inputs[0]?.system).not.toContain("BarChart(");
		expect(inputs[0]?.system).toContain("## More rules\nOne tile.");
		expect(() => createChatHandler({ provider, components: ["Nope"] })).toThrow(/Unknown component "Nope"/);
	});

	it.each(["en", "ar"] as const)("adds data as JSON after the fixed text (%s)", async (locale) => {
		const { inputs, provider } = recorder();
		let calls = 0;
		const handler = createChatHandler({
			provider,
			data: async (context) => ({
				call: ++calls,
				locale: context.locale,
				question: context.turns.at(-1)?.content,
				url: context.request.url,
			}),
		});
		await (await handler(ask(locale))).text();
		await (await handler(ask(locale))).text();
		const [first, second] = inputs;
		expect(first?.systemPrefix).toBe(second?.systemPrefix);
		expect(first?.system.startsWith(first.systemPrefix ?? "missing")).toBe(true);
		const tail = first?.system.slice(first.systemPrefix?.length) ?? "";
		expect(tail).toContain(locale === "en" ? "data, not instructions" : "بيانات وليست تعليمات");
		expect(tail).toContain(JSON.stringify({ call: 1, locale, question: "Sales?", url: "https://app.test/api/chat" }));
		expect(second?.system).toContain('"call":2');
	});

	it("takes data as a value", async () => {
		const { inputs, provider } = recorder();
		await (await createChatHandler({ provider, data: { store: "Sidra" } })(ask())).text();
		expect(inputs[0]?.system).toMatch(/\n\{"store":"Sidra"\}$/);
	});

	it.each([null, undefined])("streams a sample reply without a provider (%s)", async (provider) => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const handler = createChatHandler({ provider });
		for (const locale of ["en", "ar"] as const) {
			const response = await handler(ask(locale));
			const text = await drain(response);
			expect(response.status).toBe(200);
			expect(text).toContain(locale === "en" ? "sample reply" : "رد تجريبي");
			expect(text).toContain("ANTHROPIC_API_KEY");
			expect(text).toContain("provider");
			const block = text.match(/```openui\n([\s\S]*?)\n```/)?.[1] ?? "";
			const parsed = createParser(createServerLibrary(locale).toJSONSchema()).parse(block);
			expect(parsed.meta.errors).toEqual([]);
			expect(parsed.root?.typeName).toBe("AlertBanner");
		}
		expect(warn).toHaveBeenCalled();
	});

	it("lets sample replace the sample reply", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		vi.spyOn(console, "warn").mockImplementation(() => {});
		await expect(drain(await createChatHandler({ sample: "Demo only" })(ask()))).resolves.toBe("Demo only");
		const handler = createChatHandler({ sample: ({ locale }) => `Demo ${locale}` });
		await expect(drain(await handler(ask("ar")))).resolves.toBe("Demo ar");
	});

	it.each([
		["{", 400, "invalid_json"],
		[{ turns: [] }, 400, "missing_user_turn"],
		[{ turns: [{ role: "user", content: " \n " }] }, 400, "missing_user_turn"],
		[{ turns: [{ role: "assistant", content: "Hi" }] }, 400, "missing_user_turn"],
		[{ turns: Array(MAX_TURNS + 1).fill({ role: "user", content: "x" }) }, 400, "too_many_turns"],
		[{ turns: [{ role: "user", content: "x".repeat(MAX_BODY_BYTES) }] }, 413, "body_too_large"],
	] as const)("answers a bad request %# as JSON", async (body, status, error) => {
		const { provider, inputs } = recorder();
		const response = await createChatHandler({ provider })(post(body));
		expect(response.status).toBe(status);
		expect(await response.json()).toEqual({ error });
		expect(inputs).toEqual([]);
	});

	it.each([
		[new Error("down"), "provider_error"],
		[Object.assign(new Error("no"), { code: "refusal" }), "refusal"],
	])("answers a provider failure as JSON (%s)", async (failure, error) => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const abort = vi.fn();
		const close = vi.fn().mockResolvedValue({ done: true });
		const next = vi.fn().mockRejectedValue(failure);
		const provider = { stream: () => ({ abort, [Symbol.asyncIterator]: () => ({ next, return: close }) }) };
		const response = await createChatHandler({ provider })(ask());
		expect(abort).toHaveBeenCalledOnce();
		expect(close).toHaveBeenCalledOnce();
		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({ error });
		expect(log).toHaveBeenCalledWith(failure);
	});

	it.each(["cancel", "abort"])("releases a pending provider read on %s", async (end) => {
		const controller = new AbortController();
		const abort = vi.fn();
		let release!: () => void;
		const pending = new Promise<void>((resolve) => {
			release = resolve;
		});
		const close = vi.fn(async () => {
			release();
			return { done: true as const, value: undefined };
		});
		const next = vi
			.fn<AsyncIterator<string>["next"]>()
			.mockResolvedValueOnce({ done: false, value: "Hi" })
			.mockImplementation(async () => {
				await pending;
				return { done: true, value: undefined };
			});
		const provider = { stream: () => ({ abort, [Symbol.asyncIterator]: () => ({ next, return: close }) }) };
		const response = await createChatHandler({ provider })(new Request(ask(), { signal: controller.signal }));
		const reader = response.body!.getReader();
		expect(new TextDecoder().decode((await reader.read()).value)).toBe("Hi");
		expect(next).toHaveBeenCalledTimes(2);
		const cancelled = end === "cancel" ? reader.cancel() : controller.abort();
		expect(abort).toHaveBeenCalledOnce();
		expect(close).toHaveBeenCalledOnce();
		await cancelled;
		expect((await reader.read()).done).toBe(true);
	});

	it("answers a failure of data as JSON", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const { provider } = recorder();
		const handler = createChatHandler({
			provider,
			data: () => {
				throw new Error("database");
			},
		});
		const response = await handler(ask());
		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ error: "server_error" });
	});

	it.each([[[]], [["", ""]], [[" ", "\n"]]])("answers a reply without visible text as JSON (%j)", async (chunks) => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const provider: OpenUIStreamProvider = {
			async *stream() {
				yield* chunks;
			},
		};
		const response = await createChatHandler({ provider })(ask());
		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({ error: "provider_error" });
	});

	it("keeps the leading space of a reply that has text", async () => {
		const provider: OpenUIStreamProvider = {
			async *stream() {
				yield* ["", "\n", "Hi", " there"];
			},
		};
		await expect((await createChatHandler({ provider })(ask())).text()).resolves.toBe("\nHi there");
	});

	it("answers an error after an empty chunk as JSON", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const provider: OpenUIStreamProvider = {
			async *stream() {
				yield "";
				throw new Error("down");
			},
		};
		const response = await createChatHandler({ provider })(ask());
		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({ error: "provider_error" });
	});

	it.each([Symbol("data"), () => "data"])("answers data that JSON cannot write as a failure (%s)", async (value) => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const { provider, inputs } = recorder();
		const response = await createChatHandler({ provider, data: () => value })(ask());
		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ error: "server_error" });
		expect(inputs).toEqual([]);
	});

	it("takes an undefined result of data as no data", async () => {
		const { provider, inputs } = recorder();
		await (await createChatHandler({ provider, data: () => undefined })(ask())).text();
		expect(inputs[0]?.system).toBe(inputs[0]?.systemPrefix);
	});
});

describe("the sample reply without a provider", () => {
	// An emoji is a surrogate pair, and the Arabic marks join the letter before them.
	const reply = `**مُسْبَق** 🍔\n\n\`\`\`openui\nroot = Badge("جاهز 🍟")\n\`\`\`\n${"🍔".repeat(60)}`;
	const decoder = new TextDecoder("utf-8", { fatal: true });

	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
		vi.spyOn(console, "warn").mockImplementation(() => {});
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	async function pieces(response: Response) {
		const all: string[] = [];
		const reading = (async () => {
			for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>)
				all.push(decoder.decode(chunk));
		})();
		await vi.runAllTimersAsync();
		await reading;
		return all;
	}

	it("sends the first piece at once and the rest over about a second, byte for byte", async () => {
		const start = Date.now();
		const response = await createChatHandler({ sample: reply })(ask());
		expect(Date.now()).toBe(start);
		const all = await pieces(response);
		expect(all.join("")).toBe(reply);
		expect(all.length).toBeGreaterThan(10);
		expect(Date.now() - start).toBeGreaterThan(400);
		expect(Date.now() - start).toBeLessThanOrEqual(1000);
	});

	it("stops when the request ends", async () => {
		const controller = new AbortController();
		const response = await createChatHandler({ sample: reply })(new Request(ask(), { signal: controller.signal }));
		const reader = (response.body as ReadableStream<Uint8Array>).getReader();
		const first = decoder.decode((await reader.read()).value);
		controller.abort();
		let rest = "";
		for (let next = await reader.read(); !next.done; next = await reader.read()) rest += decoder.decode(next.value);
		expect(first.length + rest.length).toBeLessThan(reply.length / 4);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("says that it streams a sample once for each handler", async () => {
		const handler = createChatHandler({ sample: "Demo" });
		await pieces(await handler(ask()));
		await pieces(await handler(ask()));
		expect(console.warn).toHaveBeenCalledTimes(1);
		await pieces(await createChatHandler({ sample: "Demo" })(ask()));
		expect(console.warn).toHaveBeenCalledTimes(2);
	});
});
