// The route for a Cloudflare Worker, or another server with web requests.
import { createChat, providerFor } from "./chat";

export default {
	fetch(request: Request, env: { ANTHROPIC_API_KEY?: string }): Response | Promise<Response> {
		if (new URL(request.url).pathname !== "/api/chat") return new Response("Not found", { status: 404 });
		return createChat(providerFor(env.ANTHROPIC_API_KEY))(request);
	},
};
