import Anthropic from "@anthropic-ai/sdk";
import type { OpenUIRequestTurn } from "../request.js";
import type { OpenUIStreamProvider } from "../types.js";

export const DEFAULT_ANTHROPIC_MODEL = "claude-haiku-5-5";
export const DEFAULT_ANTHROPIC_MAX_TOKENS = 1024;

export interface AnthropicProviderOptions {
	maxTokens?: number;
}

export class AnthropicProviderConfigError extends Error {
	readonly name = "AnthropicProviderConfigError";
	constructor(
		readonly code: "invalid_max_tokens",
		message: string,
	) {
		super(message);
	}
}

/** Create the Anthropic adapter; callers supply credentials in their Worker environment. */
export function createAnthropicProvider(
	apiKey: string,
	model = DEFAULT_ANTHROPIC_MODEL,
	options: AnthropicProviderOptions = {},
): OpenUIStreamProvider {
	const maxTokens = options.maxTokens ?? DEFAULT_ANTHROPIC_MAX_TOKENS;
	if (typeof maxTokens !== "number" || !Number.isInteger(maxTokens) || maxTokens <= 0) {
		throw new AnthropicProviderConfigError("invalid_max_tokens", "options.maxTokens must be a positive integer.");
	}
	const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 30_000 });
	return {
		stream({ system, turns, signal }) {
			const stream = client.messages.stream(
				{
					model,
					max_tokens: maxTokens,
					system,
					messages: toMessages(turns),
					thinking: { type: "disabled" },
					output_config: { effort: "low" },
				},
				{ signal },
			);
			const text = (async function* () {
				for await (const event of stream) {
					if (event.type === "content_block_delta" && event.delta.type === "text_delta" && event.delta.text) {
						yield event.delta.text;
					}
				}
			})();
			return Object.assign(text, { abort: () => stream.abort() });
		},
	};
}

function toMessages(turns: OpenUIRequestTurn[]): Array<{ role: "user" | "assistant"; content: string }> {
	return turns.map(({ role, content }) => ({ role, content }));
}
