// @vitest-environment node
import { PassThrough } from "node:stream";
import { MAX_BODY_BYTES } from "@tensquads/ui/openui/server";
import type { Locale } from "@tensquads/ui/schemas";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { copy } from "../../../templates/live-chat/copy";
import { createChat, providerFor } from "../../../templates/live-chat/server/chat";
import { recorded } from "../../../templates/live-chat/server/samples";
import { chatRoute } from "../../../templates/live-chat/server/vite";
import worker from "../../../templates/live-chat/server/worker";

// The sample arrives in pieces. Each pause ends at once here, so that no test waits for real time.
beforeEach(() => {
	vi.spyOn(globalThis, "setTimeout").mockImplementation((run) => {
		queueMicrotask(run as () => void);
		return 0 as unknown as ReturnType<typeof setTimeout>;
	});
});
afterEach(() => {
	vi.restoreAllMocks();
});

const locales: Locale[] = ["en", "ar"];
const questions = [
	["en", "How did sales go this week?", 'BarChart([{label: "Mon"'],
	["en", "Which orders are waiting?", 'DataTable("Orders waiting"'],
	["en", "Can we refund order 1042? Let me decide.", 'ApprovalCard("refund-1042", "Refund SAR 142'],
	["en", "I want to add a new product to the menu. Show me the form.", 'Field("Product name"'],
	["ar", "كيف كانت المبيعات هذا الأسبوع؟", 'BarChart([{label: "الاثنين"'],
	["ar", "ما الطلبات التي تنتظر؟", 'DataTable("الطلبات المفتوحة الآن"'],
	["ar", "هل نُرجع مبلغ الطلب ١٠٤٢ للعميل؟ دعني أقرر.", 'ApprovalCard("refund-1042", "استرداد'],
	["ar", "أريد إضافة منتج جديد إلى القائمة. اعرض لي النموذج.", 'Field("اسم المنتج"'],
] as const;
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
	test.each(questions)("streams the expected UI for %s: %s", async (locale, question, block) => {
		const { status, text } = await ask(locale, [{ role: "user", content: question }]);
		expect(status).toBe(200);
		expect(text).toContain(block);
		expect(text.split("ANTHROPIC_API_KEY")).toHaveLength(2);
		expect(text.indexOf("ANTHROPIC_API_KEY")).toBeGreaterThan(text.lastIndexOf("```"));
	});

	test.each(locales)("says the line about the key only under the first %s answer", async (locale) => {
		const { text } = await ask(locale, [
			{ role: "user", content: copy[locale].questions.sales },
			{ role: "assistant", content: recorded[locale].sales },
			{ role: "user", content: copy[locale].questions.orders },
		]);
		expect(text).toContain("DataTable(");
		expect(text).not.toContain("ANTHROPIC_API_KEY");
	});

	test.each([
		["en", "approve", "noted your approval, but no money moved"],
		["en", "reject", "noted your refusal, and nothing changed"],
		["ar", "approve", "لم يتحرك أي مبلغ"],
		["ar", "reject", "لم يتغير شيء"],
	] as const)("answers a %s %s turn with one sentence", async (locale, decision, words) => {
		const { text } = await ask(locale, [
			{ role: "user", content: copy[locale].questions.refund },
			{ role: "assistant", content: recorded[locale].refund },
			action("ApprovalDecision", { approvalId: "refund-1042", contentHash: "refund-1042", decision }, "x"),
		]);
		expect(text).toContain(words);
		expect(text.split("\n")).toHaveLength(1);
	});

	test.each([
		["en", "nothing was saved"],
		["ar", "لم يُحفظ شيء"],
	] as const)("adds the notice to a first %s form answer", async (locale, words) => {
		const { text } = await ask(locale, [
			action("add-product", { "add-product": { name: { value: "Mushroom melt" } } }, "Send"),
		]);
		expect(text).toContain(words);
		expect(text.split("\n\n")[1]).toContain("ANTHROPIC_API_KEY");
	});

	test.each([
		["en", "Who are you?", "only the first questions"],
		["ar", "من أنت؟", "الأسئلة الأولى فقط"],
	] as const)("shows the notice only under the first unknown %s answer", async (locale, content, hint) => {
		const question = { role: "user", content };
		const { text } = await ask(locale, [question]);
		expect(text).toContain(hint);
		expect(text.split("ANTHROPIC_API_KEY")).toHaveLength(2);
		expect(text.split("\n\n")[1]).toContain("ANTHROPIC_API_KEY");
		const history = [question, { role: "assistant", content: text }];
		const repeated = await ask(locale, [...history, question]);
		expect(repeated.text).toBe(text.split("\n\n")[0]);
		const sales = await ask(locale, [...history, { role: "user", content: copy[locale].questions.sales }]);
		expect(sales.text).toContain("BarChart(");
		expect(sales.text).not.toContain("ANTHROPIC_API_KEY");
	});

	test.each([
		["ar", copy.en.questions.sales, "المبيعات هذا الأسبوع"],
		["en", copy.ar.questions.orders, "Four orders are waiting"],
		["ar", copy.en.questions.product, "اسم المنتج"],
		["en", copy.ar.questions.product, "Product name"],
	] as const)("resolves %s retries of %s", async (locale, content, expected) => {
		const { text } = await ask(locale, [{ role: "user", content }]);
		expect(text).toContain(expected);
	});

	test("has no provider without a key", () => {
		expect(providerFor(undefined)).toBeNull();
		expect(providerFor("")).toBeNull();
		expect(providerFor("key")).not.toBeNull();
	});

	test("the Worker serves only /api/chat", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		expect((await worker.fetch(new Request("http://localhost/other"), {})).status).toBe(404);
		const reply = await worker.fetch(post("en", [{ role: "user", content: copy.en.questions.sales }]), {});
		expect(await reply.text()).toContain("BarChart");
	});
});

describe("live chat route in Vite", () => {
	test.each([
		["configureServer", 200],
		["configureServer", 413],
		["configurePreviewServer", 413],
	] as const)("%s answers POST with %i and passes other methods on", async (hook, status) => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		vi.stubEnv("ANTHROPIC_API_KEY", "");
		type Handle = (request: unknown, response: unknown, next: () => void) => void;
		const use = vi.fn<(handle: Handle) => void>();
		chatRoute()[hook]({ middlewares: { use } });
		const handle = use.mock.calls[0]?.[0];
		const next = vi.fn();
		handle?.({ method: "GET", url: "/api/chat" }, {}, next);
		handle?.({ method: "POST", url: "/api/chat/history" }, {}, next);
		handle?.({ method: "POST", url: "/api/chat/" }, {}, next);
		expect(next).toHaveBeenCalledTimes(3);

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
		const request = Object.assign(new PassThrough(), { method: "POST", url: "/api/chat?source=test" });
		handle?.(request, response, next);
		if (status === 413) {
			request.write(Buffer.alloc(MAX_BODY_BYTES));
			request.write(Buffer.alloc(1));
		} else {
			request.end(JSON.stringify({ locale: "en", turns: [{ role: "user", content: copy.en.questions.sales }] }));
		}
		await done;
		request.destroy();
		expect(response.statusCode).toBe(status);
		const text = Buffer.concat(sent).toString();
		if (status === 413) expect(JSON.parse(text)).toEqual({ error: "body_too_large" });
		else expect(text).toContain("BarChart");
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
		const { status, text } = await ask(
			"en",
			[{ role: "user", content: copy.en.questions.sales }],
			createChat(provider),
		);
		expect(status).toBe(200);
		expect(text).toBe("From the model.");
		expect(seen[0]).toContain("You are Petra");
		expect(seen[0]).toContain("Sidra Burgers, Riyadh");
	});
});
