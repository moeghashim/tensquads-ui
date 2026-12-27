import type { OpenUIRequestTurn } from "./request.js";

export interface OpenUIStreamProvider {
	stream(input: {
		system: string;
		/** The start of `system` that stays the same between requests, so a provider can cache it. */
		systemPrefix?: string;
		turns: OpenUIRequestTurn[];
		signal?: AbortSignal;
	}): AsyncIterable<string> & { abort?: () => void };
}

export interface OpenUIStreamInput {
	provider: OpenUIStreamProvider;
	system: string;
	systemPrefix?: string;
	turns: OpenUIRequestTurn[];
	signal?: AbortSignal;
}
