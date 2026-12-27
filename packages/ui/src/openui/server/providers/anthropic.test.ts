import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnthropicProviderConfigError, AnthropicProviderRefusalError, createAnthropicProvider } from "./anthropic.js";

const fake = vi.hoisted(() => ({ construct: vi.fn(), stream: vi.fn() }));

vi.mock("@anthropic-ai/sdk", () => ({
	default: class {
		constructor(options: unknown) {
			fake.construct(options);
		}
		messages = { stream: fake.stream };
	},
}));

function replay(events: object[]) {
	return Object.assign(
		(async function* () {
			yield* events;
		})(),
		{ abort: vi.fn() },
	);
}

async function collect(stream: AsyncIterable<string>) {
	const chunks: string[] = [];
	for await (const chunk of stream) chunks.push(chunk);
	return chunks;
}

describe("Anthropic provider", () => {
	beforeEach(() => {
		fake.construct.mockClear();
		fake.stream.mockClear();
	});

	it.each([undefined, "custom-model"])("maps the SDK stream with model %s without network access", async (model) => {
		const abort = vi.fn();
		const events = Object.assign(
			(async function* () {
				yield { type: "message_start" };
				yield { type: "content_block_delta", delta: { type: "thinking_delta", thinking: "hidden" } };
				yield { type: "content_block_delta", delta: { type: "text_delta", text: "root = " } };
				yield { type: "content_block_delta", delta: { type: "text_delta", text: "" } };
				yield { type: "content_block_delta", delta: { type: "text_delta", text: 'Example("مرحبا")' } };
				yield { type: "message_stop" };
			})(),
			{ abort },
		);
		fake.stream.mockReturnValue(events);
		const provider = createAnthropicProvider("test-key", model);
		const signal = new AbortController().signal;
		const stream = provider.stream({
			system: "System instructions",
			turns: [
				{ role: "user", content: "Hello" },
				{ role: "assistant", content: "Welcome" },
			],
			signal,
		});
		const chunks: string[] = [];
		for await (const chunk of stream) chunks.push(chunk);
		expect(chunks).toEqual(["root = ", 'Example("مرحبا")']);
		expect(fake.construct).toHaveBeenCalledExactlyOnceWith({ apiKey: "test-key", maxRetries: 1, timeout: 30_000 });
		expect(fake.stream).toHaveBeenCalledExactlyOnceWith(
			{
				model: model ?? "claude-haiku-5-5",
				max_tokens: 8192,
				system: [{ type: "text", text: "System instructions", cache_control: { type: "ephemeral" } }],
				messages: [
					{ role: "user", content: "Hello" },
					{ role: "assistant", content: "Welcome" },
				],
				...(model ? {} : { thinking: { type: "disabled" } }),
				output_config: { effort: "low" },
			},
			{ signal },
		);
		stream.abort?.();
		expect(abort).toHaveBeenCalledOnce();
	});

	it("passes options.maxTokens as max_tokens", async () => {
		const abort = vi.fn();
		fake.stream.mockReturnValue(
			Object.assign(
				(async function* () {
					yield { type: "content_block_delta", delta: { type: "text_delta", text: "ok" } };
				})(),
				{ abort },
			),
		);
		const provider = createAnthropicProvider("test-key", "claude-sonnet-4-5", { maxTokens: 4096 });
		const chunks: string[] = [];
		for await (const chunk of provider.stream({
			system: "System instructions",
			turns: [{ role: "user", content: "Hello" }],
		})) {
			chunks.push(chunk);
		}
		expect(chunks).toEqual(["ok"]);
		expect(fake.stream).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({
				model: "claude-sonnet-4-5",
				max_tokens: 4096,
			}),
			{ signal: undefined },
		);
	});

	it.each([
		["claude-haiku-5-5", undefined, { type: "disabled" }, "low"],
		["claude-haiku-5-5", "high", { type: "disabled" }, "high"],
		["claude-haiku-5-5", "max", undefined, "max"],
		["claude-sonnet-5-6", undefined, undefined, "low"],
		["claude-opus-5-6", "medium", undefined, "medium"],
	] as const)("sets thinking and effort for %s at %s", async (model, effort, thinking, sent) => {
		fake.stream.mockReturnValue(replay([]));
		await collect(createAnthropicProvider("test-key", model, { effort }).stream({ system: "s", turns: [] }));
		const [request] = fake.stream.mock.calls[0] ?? [];
		expect(request.thinking).toEqual(thinking);
		expect("thinking" in request).toBe(thinking !== undefined);
		expect(request.output_config).toEqual({ effort: sent });
	});

	it("caches the fixed text and sends the data after it", async () => {
		fake.stream.mockReturnValue(replay([]));
		await collect(
			createAnthropicProvider("test-key").stream({ system: "fixed data", systemPrefix: "fixed", turns: [] }),
		);
		expect(fake.stream.mock.calls[0]?.[0].system).toEqual([
			{ type: "text", text: "fixed", cache_control: { type: "ephemeral" } },
			{ type: "text", text: " data" },
		]);
	});

	it("ends a refusal before text with a typed error", async () => {
		fake.stream.mockReturnValue(replay([{ type: "message_delta", delta: { stop_reason: "refusal" } }]));
		const reply = collect(createAnthropicProvider("test-key").stream({ system: "s", turns: [] }));
		await expect(reply).rejects.toBeInstanceOf(AnthropicProviderRefusalError);
		await expect(reply).rejects.toMatchObject({ code: "refusal" });
	});

	it("ends a refusal after text with the same error", async () => {
		fake.stream.mockReturnValue(
			replay([
				{ type: "content_block_delta", delta: { type: "text_delta", text: "No." } },
				{ type: "message_delta", delta: { stop_reason: "refusal" } },
			]),
		);
		const chunks: string[] = [];
		const read = async () => {
			for await (const chunk of createAnthropicProvider("test-key").stream({ system: "s", turns: [] })) {
				chunks.push(chunk);
			}
		};
		await expect(read()).rejects.toBeInstanceOf(AnthropicProviderRefusalError);
		expect(chunks).toEqual(["No."]);
	});

	it("leaves an empty reply that is not a refusal empty", async () => {
		fake.stream.mockReturnValue(replay([{ type: "message_delta", delta: { stop_reason: "end_turn" } }]));
		await expect(collect(createAnthropicProvider("test-key").stream({ system: "s", turns: [] }))).resolves.toEqual(
			[],
		);
	});

	it.each([0, -1, -100, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
		"throws AnthropicProviderConfigError for invalid maxTokens (%s) before constructing a client",
		(invalidValue) => {
			expect(() => createAnthropicProvider("test-key", undefined, { maxTokens: invalidValue })).toThrow(
				AnthropicProviderConfigError,
			);
			try {
				createAnthropicProvider("test-key", undefined, { maxTokens: invalidValue });
			} catch (error) {
				expect(error).toBeInstanceOf(AnthropicProviderConfigError);
				expect((error as AnthropicProviderConfigError).code).toBe("invalid_max_tokens");
			}
			expect(fake.construct).not.toHaveBeenCalled();
			expect(fake.stream).not.toHaveBeenCalled();
		},
	);
});
