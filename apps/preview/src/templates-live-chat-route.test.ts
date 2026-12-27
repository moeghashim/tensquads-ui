// @vitest-environment node
import type { Locale } from "@tensquads/ui/schemas";
import { describe, expect, test, vi } from "vitest";
import { copy } from "../../../templates/live-chat/copy";
import { createChat, providerFor } from "../../../templates/live-chat/server/chat";
import { recorded, sampleReply } from "../../../templates/live-chat/server/samples";
import { chatRoute } from "../../../templates/live-chat/server/vite";
import worker from "../../../templates/live-chat/server/worker";

const locales: Locale[] = ["en", "ar"];
const questions = locales.flatMap((locale) =>
	copy[locale].questions.map((question, index) => ({ locale, question, index })),
);
const post = (locale: Locale, turns: unknown[]) =>
	new Request("http://localhost/api/chat", { method: "POST", body: JSON.stringify({ locale, turns }) });

async function ask(locale: Locale, turns: unknown[], chat = createChat(null)) {
	vi.spyOn(console, "warn").mockImplementation(() => {});
	const response = await chat(post(locale, turns));
	return { status: response.status, text: await response.text() };
}

const action = (name: string, values: Record<string, unknown>, summary: string) => ({
	role: "action",
	action: { name, source: "ApprovalCard", values, summary },
});

describe("live chat route without a key", () => {
	test.each(questions)("streams the sample reply of $locale question $index", async ({ locale, question, index }) => {
		const { status, text } = await ask(locale, [{ role: "user", content: question }]);
		expect(status).toBe(200);
		expect(text.startsWith(recorded[locale][index] ?? "-")).toBe(true);
		expect(text).toContain("ANTHROPIC_API_KEY");
	});

	test.each(locales)("says the line about the key only under the first %s answer", async (locale) => {
		const { text } = await ask(locale, [
			{ role: "user", content: copy[locale].questions[0] },
			{ role: "assistant", content: recorded[locale][0] },
			{ role: "user", content: copy[locale].questions[1] },
		]);
		expect(text).toBe(recorded[locale][1]);
	});

	test.each([
		["en", "approve", "noted your approval, but no money moved"],
		["en", "reject", "noted your refusal, and nothing changed"],
		["ar", "approve", "لم يتحرك أي مبلغ"],
		["ar", "reject", "لم يتغير شيء"],
	] as const)("answers a %s %s turn with one sentence", async (locale, decision, words) => {
		const { text } = await ask(locale, [
			{ role: "user", content: copy[locale].questions[2] },
			{ role: "assistant", content: recorded[locale][2] },
			action("ApprovalDecision", { approvalId: "refund-1042", contentHash: "refund-1042", decision }, "x"),
		]);
		expect(text).toContain(words);
		expect(text.split("\n")).toHaveLength(1);
	});

	test.each([
		["en", "nothing was saved"],
		["ar", "لم يُحفظ شيء"],
	] as const)("answers a %s form turn with one sentence", async (locale, words) => {
		const { text } = await ask(locale, [
			action("setup-delivery", { "setup-delivery": { area: { value: "Olaya" } } }, "Send"),
		]);
		expect(text).toContain(words);
		expect(text.split("\n")).toHaveLength(1);
	});

	test("says that other questions need a key", async () => {
		const { text } = await ask("en", [{ role: "user", content: "Who are you?" }]);
		expect(text).toContain("only the first questions");
		expect(text).toContain("ANTHROPIC_API_KEY");
		expect(sampleReply([{ role: "user", content: "من أنت؟" }], "ar")).toContain("ANTHROPIC_API_KEY");
	});

	test("has no provider without a key", () => {
		expect(providerFor(undefined)).toBeNull();
		expect(providerFor("")).toBeNull();
		expect(providerFor("key")).not.toBeNull();
	});

	test("the Worker serves only /api/chat", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		expect((await worker.fetch(new Request("http://localhost/other"), {})).status).toBe(404);
		const reply = await worker.fetch(post("en", [{ role: "user", content: copy.en.questions[0] }]), {});
		expect(await reply.text()).toContain("BarChart");
	});
});

describe("live chat route in Vite", () => {
	test("answers POST /api/chat and passes other methods on", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		vi.stubEnv("ANTHROPIC_API_KEY", "");
		type Handle = (request: unknown, response: unknown, next: () => void) => void;
		const routes = new Map<string, Handle>();
		chatRoute().configureServer({ middlewares: { use: (path: string, handle: Handle) => routes.set(path, handle) } });
		const next = vi.fn();
		routes.get("/api/chat")?.({ method: "GET" }, {}, next);
		expect(next).toHaveBeenCalled();

		const sent: Uint8Array[] = [];
		let end = () => {};
		let fail = () => {};
		const done = new Promise<void>((resolve, reject) => {
			end = resolve;
			fail = () => reject(new Error("destroyed"));
		});
		const response = {
			statusCode: 0,
			setHeader() {},
			on() {},
			write: (chunk: Uint8Array) => sent.push(chunk),
			end: () => end(),
			destroy: () => fail(),
		};
		const body = JSON.stringify({ locale: "en", turns: [{ role: "user", content: copy.en.questions[0] }] });
		const request = Object.assign([new TextEncoder().encode(body)], { method: "POST" });
		routes.get("/api/chat")?.(request, response, next);
		await done;
		expect(response.statusCode).toBe(200);
		expect(Buffer.concat(sent).toString()).toContain("BarChart");
		vi.unstubAllEnvs();
	});
});

describe("live chat route with a model", () => {
	test("gives the model the persona and the store data, and streams what it says", async () => {
		const seen: string[] = [];
		const provider = {
			async *stream({ system }: { system: string }) {
				seen.push(system);
				yield "From the model.";
			},
		};
		const { status, text } = await ask("en", [{ role: "user", content: copy.en.questions[0] }], createChat(provider));
		expect(status).toBe(200);
		expect(text).toBe("From the model.");
		expect(seen[0]).toContain("You are Petra");
		expect(seen[0]).toContain("Sidra Burgers, Riyadh");
	});
});
