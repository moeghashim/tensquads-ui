import { createChatHandler, type OpenUIStreamProvider } from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";
import { storeData } from "../data";
import { sampleReply } from "./samples";

/** Who the model is, and who reads it. */
const persona = "You are Petra, the lead squadmate of an online store. The reader is the store owner.";

/** The model. Without a key there is none, and the route streams the sample replies. */
export function providerFor(apiKey: string | undefined): OpenUIStreamProvider | null {
	// For another model, return your own OpenUIStreamProvider here.
	return apiKey ? createAnthropicProvider(apiKey) : null;
}

export function createChat(provider: OpenUIStreamProvider | null) {
	return createChatHandler({
		provider,
		persona,
		// Before you go live, check who is asking: every answer costs you money, and each person may see only their own data.
		data: storeData,
		sample: ({ turns, locale }) => sampleReply(turns, locale),
	});
}
