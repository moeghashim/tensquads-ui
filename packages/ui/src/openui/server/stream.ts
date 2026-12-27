import type { OpenUIStreamInput } from "./types.js";

/** Stream raw OpenUI Lang text as a Worker-compatible Response. */
export async function streamOpenUIResponse({
	provider,
	system,
	systemPrefix,
	turns,
	signal,
}: OpenUIStreamInput): Promise<Response> {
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
	let first: IteratorResult<string>;
	try {
		first = await iterator.next();
	} catch (error) {
		await close();
		throw error;
	}
	const encoder = new TextEncoder();
	const abort = () => stream.abort?.();
	signal?.addEventListener("abort", abort, { once: true });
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
				signal?.removeEventListener("abort", abort);
			}
		},
		cancel() {
			signal?.removeEventListener("abort", abort);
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
