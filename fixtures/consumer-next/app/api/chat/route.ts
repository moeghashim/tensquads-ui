import {
	buildSystemPrompt,
	OpenUIServerError,
	type OpenUIStreamProvider,
	readOpenUIRequest,
	streamOpenUIResponse,
} from "@tensquads/ui/openui/server";

const fakeProvider: OpenUIStreamProvider = {
	async *stream() {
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
		const componentNames = [...system.matchAll(/^([A-Z]\w*)\(/gm)].map((match) => match[1]).sort();
		const response = await streamOpenUIResponse({
			provider: fakeProvider,
			system,
			turns,
			signal: request.signal,
		});
		response.headers.set("x-openui-components", JSON.stringify(componentNames));
		return response;
	} catch (error) {
		if (error instanceof OpenUIServerError) {
			return Response.json({ error: error.code }, { status: error.status });
		}
		throw error;
	}
}
