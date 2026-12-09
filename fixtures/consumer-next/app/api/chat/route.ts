import {
	buildSystemPrompt,
	OpenUIServerError,
	type OpenUIStreamProvider,
	readOpenUIRequest,
	streamOpenUIResponse,
} from "@tensquads/ui/openui/server";

const fakeProvider: OpenUIStreamProvider = {
	async *stream({ system }) {
		if (!system.includes("### Badge") || !system.includes("### Squadmate") || !system.includes("### Tree")) {
			throw new Error("System prompt is missing registered OpenUI components.");
		}
		yield 'root = Badge("جاهز", "success")\n';
	},
};

export async function POST(request: Request): Promise<Response> {
	try {
		const { turns, locale } = await readOpenUIRequest(request);
		if (turns.length === 0 || turns.at(-1)?.role !== "user") {
			return Response.json({ error: "missing_user_turn" }, { status: 400 });
		}
		const system = buildSystemPrompt({ locale });
		const countMatch = system.match(/Registered component catalogue \((\d+)\):/);
		const response = await streamOpenUIResponse({
			provider: fakeProvider,
			system,
			turns,
			signal: request.signal,
		});
		if (countMatch?.[1]) {
			response.headers.set("x-openui-components", countMatch[1]);
		}
		return response;
	} catch (error) {
		if (error instanceof OpenUIServerError) {
			return Response.json({ error: error.code }, { status: error.status });
		}
		throw error;
	}
}
