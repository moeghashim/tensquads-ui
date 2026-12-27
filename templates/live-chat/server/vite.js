// The route for the Vite dev server and `vite preview`. Add `chatRoute()` to the plugins in vite.config.ts.
// A Vite app has no server in production: deploy the route with worker.ts or with your own server.
// This file is JavaScript, and vite.d.ts holds its type: the type check of vite.config.ts stops there.
import { createChat, providerFor } from "./chat";

async function answer(request, response, chat) {
	const stop = new AbortController();
	response.on("close", () => stop.abort());
	const chunks = [];
	for await (const chunk of request) chunks.push(new Uint8Array(chunk));
	const reply = await chat(
		new Request("http://localhost/api/chat", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: new Blob(chunks),
			signal: stop.signal,
		}),
	);
	response.statusCode = reply.status;
	response.setHeader("content-type", reply.headers.get("content-type") ?? "text/plain");
	const reader = reply.body?.getReader();
	while (reader) {
		const { done, value } = await reader.read();
		if (done) break;
		response.write(value);
	}
	response.end();
}

export function chatRoute() {
	const serve = (server) => {
		// Vite does not read .env files into the server, so this reads the one that Git ignores.
		try {
			process.loadEnvFile?.(".env.local");
		} catch {
			// No file: the route streams the sample replies.
		}
		const chat = createChat(providerFor(process.env.ANTHROPIC_API_KEY));
		server.middlewares.use("/api/chat", (request, response, next) => {
			if (request.method !== "POST") return next();
			answer(request, response, chat).catch(() => response.destroy());
		});
	};
	return { name: "tensquads-chat-route", configureServer: serve, configurePreviewServer: serve };
}
