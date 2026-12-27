import type { OpenUIStreamInput } from "./types.js";

/** Stream raw OpenUI Lang text as a Worker-compatible Response. */
export function streamOpenUIResponse(input: OpenUIStreamInput): Promise<Response> {
	return streamResponse("raw", input);
}

export async function streamResponse(
	mode: "chat" | "raw",
	{ provider, system, systemPrefix, turns, signal }: OpenUIStreamInput,
): Promise<Response> {
	signal?.throwIfAborted();
	const stream = provider.stream({ system, systemPrefix, turns, signal });
	const iterator = stream[Symbol.asyncIterator]();
	let closing: Promise<void> | undefined;
	const close = () =>
		(closing ??= (async () => {
			try {
				stream.abort?.();
			} finally {
				await iterator.return?.();
			}
		})());
	// Set only while the first chunk is awaited: a provider can ignore the signal and never answer.
	let cancelWait: ((reason: unknown) => void) | undefined;
	const cancelled = new Promise<never>((_, reject) => {
		cancelWait = reject;
	});
	const abort = () => {
		if (cancelWait || mode === "chat") {
			cancelWait?.(signal?.reason);
			void close().catch(() => {});
		} else {
			stream.abort?.();
		}
	};
	const unlisten = () => signal?.removeEventListener("abort", abort);
	signal?.addEventListener("abort", abort, { once: true });
	if (signal?.aborted) abort();
	const readFirst = async () => {
		let held = "";
		while (true) {
			const next = await iterator.next();
			signal?.throwIfAborted();
			if (next.done) {
				if (mode === "chat") throw new Error("The provider ended without any text.");
				return next;
			}
			if (next.value === "") continue;
			if (mode === "raw") return next;
			if (next.value.trim()) return { done: false as const, value: held + next.value };
			held += next.value;
		}
	};
	let first: IteratorResult<string>;
	try {
		first = await Promise.race([readFirst(), cancelled]);
	} catch (error) {
		unlisten();
		// The iterator of a pending read can return only after that read, so an abort does not wait.
		if (!signal?.aborted) await close();
		throw error;
	}
	cancelWait = undefined;
	const encoder = new TextEncoder();
	const body = new ReadableStream<Uint8Array>({
		async start(controller) {
			try {
				let next = first;
				while (!next.done) {
					controller.enqueue(encoder.encode(next.value));
					next = await iterator.next();
				}
				controller.close();
			} catch (error) {
				try {
					await close();
				} finally {
					controller.error(error);
				}
			} finally {
				unlisten();
			}
		},
		cancel() {
			unlisten();
			return close();
		},
	});
	return new Response(body, {
		headers: {
			"content-type": "text/plain; charset=utf-8",
			"cache-control": "no-store, no-transform",
			"x-accel-buffering": "no",
		},
	});
}
