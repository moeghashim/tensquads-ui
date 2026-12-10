import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnthropicProviderConfigError, createAnthropicProvider } from "./anthropic.js";

const fake = vi.hoisted(() => ({ construct: vi.fn(), stream: vi.fn() }));

vi.mock("@anthropic-ai/sdk", () => ({
	default: class {
		constructor(options: unknown) {
			fake.construct(options);
		}
		messages = { stream: fake.stream };
	},
}));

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
				max_tokens: 1024,
				system: "System instructions",
				messages: [
					{ role: "user", content: "Hello" },
					{ role: "assistant", content: "Welcome" },
				],
				thinking: { type: "disabled" },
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
