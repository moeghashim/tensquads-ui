import { describe, expect, it } from "vitest";
import { AnthropicProviderRefusalError } from "./anthropic.js";
import { AnthropicProviderRefusalError as ProviderError } from "./providers/anthropic.js";

describe("the public Anthropic entry", () => {
	it("exports the refusal error that the provider throws", () => {
		expect(AnthropicProviderRefusalError).toBe(ProviderError);
	});
});
