// The route for the Vite dev server and `vite preview`. Add `chatRoute()` to the plugins in vite.config.ts.
// A Vite app has no server in production: deploy the route with worker.ts or with your own server.
import { createChat, providerFor } from "./chat";

declare const process: { env: Record<string, string | undefined>; loadEnvFile?: (path: string) => void };

type NodeRequest = AsyncIterable<Uint8Array> & { method?: string; headers: Record<string, unknown> };
type NodeResponse = {
	statusCode: number;
	setHeader(name: string, value: string): void;
	write(chunk: Uint8Array): void;
	end(): void;
	destroy(): void;
	on(event: "close", listener: () => void): void;
};
type NodeServer = {
	middlewares: {
		use(path: string, handle: (request: NodeRequest, response: NodeResponse, next: () => void) => void): void;
	};
};

async function answer(request: NodeRequest, response: NodeResponse, chat: ReturnType<typeof createChat>) {
	const stop = new AbortController();
	response.on("close", () => stop.abort());
	const chunks: Uint8Array[] = [];
	for await (const chunk of request) chunks.push(new Uint8Array(chunk));
	const reply = await chat(
		new Request("http://localhost/api/chat", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: new Blob(chunks as Uint8Array<ArrayBuffer>[]),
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
	const serve = (server: NodeServer) => {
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
