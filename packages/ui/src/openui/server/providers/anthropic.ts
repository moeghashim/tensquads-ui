import Anthropic from "@anthropic-ai/sdk";
import type { OpenUIRequestTurn } from "../request.js";
import type { OpenUIStreamProvider } from "../types.js";

export const DEFAULT_ANTHROPIC_MODEL = "claude-haiku-5-5";
export const DEFAULT_ANTHROPIC_MAX_TOKENS = 8192;

export interface AnthropicProviderOptions {
	maxTokens?: number;
	effort?: "low" | "medium" | "high" | "xhigh" | "max";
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

export class AnthropicProviderRefusalError extends Error {
	readonly name = "AnthropicProviderRefusalError";
	readonly code = "refusal";
	constructor() {
		super("The model refused to answer.");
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
	const effort = options.effort ?? "low";
	// Sonnet 5.6 and Opus 5.6 reject disabled thinking, and Haiku 5.5 rejects it above high effort.
	const disableThinking = model === "claude-haiku-5-5" && effort !== "xhigh" && effort !== "max";
	const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 30_000 });
	return {
		stream({ system, systemPrefix, turns, signal }) {
			const fixed = systemPrefix && system.startsWith(systemPrefix) ? systemPrefix : system;
			const rest = system.slice(fixed.length);
			const stream = client.messages.stream(
				{
					model,
					max_tokens: maxTokens,
					system: [
						{ type: "text", text: fixed, cache_control: { type: "ephemeral" } },
						...(rest ? [{ type: "text" as const, text: rest }] : []),
					],
					messages: toMessages(turns),
					...(disableThinking ? { thinking: { type: "disabled" as const } } : {}),
					output_config: { effort },
				},
				{ signal },
			);
			const text = (async function* () {
				let answered = false;
				for await (const event of stream) {
					if (event.type === "content_block_delta" && event.delta.type === "text_delta" && event.delta.text) {
						answered = true;
						yield event.delta.text;
					} else if (event.type === "message_delta" && event.delta.stop_reason === "refusal" && !answered) {
						throw new AnthropicProviderRefusalError();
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
