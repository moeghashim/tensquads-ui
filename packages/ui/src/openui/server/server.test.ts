import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createParser } from "@openuidev/lang-core";
import { render } from "@testing-library/react";
import { createElement } from "react";
import { build } from "vite";
import { describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary } from "../library.js";
import { getRegisteredComponents } from "../registry.js";
import { TensquadsRenderer } from "../TensquadsRenderer.js";
import {
	buildSystemPrompt,
	MAX_BODY_BYTES,
	MAX_TURNS,
	type OpenUIServerError,
	type OpenUIStreamProvider,
	readOpenUIRequest,
	streamOpenUIResponse,
} from "./index.js";
import { createServerLibrary, getServerComponentSpecs } from "./registry.js";

describe("OpenUI server helpers", () => {
	it.each(["en", "ar"] as const)("keeps the default %s prompt identical to explicit UI mode", (locale) => {
		const input = { library: createTensquadsLibrary(locale), locale };
		expect(buildSystemPrompt(input)).toBe(buildSystemPrompt({ ...input, mode: "ui" }));
	});

	it.each(["en", "ar"] as const)("teaches the %s chat reply format", (locale) => {
		const prompt = buildSystemPrompt({ library: createTensquadsLibrary(locale), locale, mode: "chat" });
		expect(prompt).toContain("```openui");
		expect(prompt).toContain("Use one block for each thing.");
		expect(prompt).toContain(locale === "en" ? "short text in English" : "short text in Arabic");
	});

	it.each(["en", "ar"] as const)("builds a live %s catalogue and locale example", (locale) => {
		const prompt = buildSystemPrompt({ library: createTensquadsLibrary(locale), locale, persona: "Persona" });
		for (const component of getRegisteredComponents()) {
			expect(prompt).toContain(`\n${component.name}(`);
			expect(prompt).toContain(component.description);
			const shape = (component.props as unknown as { shape: Record<string, unknown> }).shape;
			for (const prop of Object.keys(shape)) expect(prompt).toContain(prop);
		}
		expect(prompt).toContain(locale === "ar" ? "إضافة الفرع" : "Add branch");
		expect(prompt).toContain("Return only an OpenUI Lang program.");
		expect(prompt).toContain("Persona");
	});

	it("parses and renders programs whose root is any registered component", () => {
		const parser = createParser(createTensquadsLibrary("en").toJSONSchema());
		const badgeStream = 'root = Badge("Ready", "success")';
		const badgeParsed = parser.parse(badgeStream);
		expect(badgeParsed.meta.errors).toEqual([]);
		expect(badgeParsed.root?.typeName).toBe("Badge");

		const badgeErrors = vi.fn();
		const badgeView = render(
			createElement(TensquadsRenderer, { stream: badgeStream, locale: "en", onError: badgeErrors }),
		);
		expect(badgeView.getByText("Ready")).toBeInTheDocument();
		expect(badgeErrors).toHaveBeenLastCalledWith([]);
		badgeView.unmount();

		const cardStream = [
			'root = Card("Store summary", "Today", null, [status, orders])',
			'status = Badge("Ready", "success")',
			'orders = StatTile("Orders", "142")',
		].join("\n");
		const cardParsed = parser.parse(cardStream);
		expect(cardParsed.meta.errors).toEqual([]);
		expect(cardParsed.root?.typeName).toBe("Card");

		const cardErrors = vi.fn();
		const cardView = render(
			createElement(TensquadsRenderer, { stream: cardStream, locale: "en", onError: cardErrors }),
		);
		expect(cardView.getByText("Store summary")).toBeInTheDocument();
		expect(cardView.getByText("Ready")).toBeInTheDocument();
		expect(cardView.getByText("142")).toBeInTheDocument();
		expect(cardErrors).toHaveBeenLastCalledWith([]);
		cardView.unmount();
	});

	it.each([
		["en", "Petra, Planning"],
		["ar", "بترا، تخطيط"],
	] as const)("renders the emitted %s Squadmate example with its localized accessible name", (locale, name) => {
		const prompt = buildSystemPrompt({ library: createTensquadsLibrary(locale), locale });
		const examples = prompt.match(/^root = Squadmate\(.+\)$/gm) ?? [];
		expect(examples.length).toBeGreaterThan(0);
		for (const stream of examples) {
			const view = render(createElement(TensquadsRenderer, { stream, locale }));
			expect(view.getByRole("img", { name })).toBeInTheDocument();
			view.unmount();
		}
	});

	it("enforces body byte and turn caps with typed errors", async () => {
		const large = new Request("https://worker.test", {
			method: "POST",
			headers: { "content-length": String(MAX_BODY_BYTES + 1) },
			body: "{}",
		});
		await expect(readOpenUIRequest(large)).rejects.toMatchObject<Partial<OpenUIServerError>>({
			name: "OpenUIServerError",
			code: "body_too_large",
			status: 413,
		});
		const turns = Array.from({ length: MAX_TURNS + 1 }, () => ({ role: "user", content: "Hi" }));
		await expect(
			readOpenUIRequest(new Request("https://worker.test", { method: "POST", body: JSON.stringify({ turns }) })),
		).rejects.toMatchObject({
			name: "OpenUIServerError",
			code: "too_many_turns",
		});
		await expect(
			readOpenUIRequest(new Request("https://worker.test", { method: "POST", body: "{" })),
		).rejects.toMatchObject({ name: "OpenUIServerError", code: "invalid_json", status: 400 });
	});

	it("accepts the exact byte and turn limits with structured action turns", async () => {
		const action = {
			role: "action",
			action: { name: "Approve", source: "ApprovalCard", values: { z: 1, a: "yes" }, summary: "Approve plan" },
		};
		const turns = [
			action,
			...Array.from({ length: MAX_TURNS - 1 }, (_, index) => ({
				role: index % 2 ? "assistant" : "user",
				content: "x",
			})),
		];
		const body = JSON.stringify({ locale: "en", turns });
		const padding = " ".repeat(MAX_BODY_BYTES - new TextEncoder().encode(body).byteLength);
		const exact = `${body.slice(0, -1)}${padding}}`;
		const parsed = await readOpenUIRequest(new Request("https://worker.test", { method: "POST", body: exact }));
		expect(parsed.turns).toHaveLength(MAX_TURNS);
		expect(parsed.turns[0]).toEqual({
			role: "user",
			content:
				'The user chose the action “Approve plan” in the “ApprovalCard” component. Action name: Approve. Values: {"a":"yes","z":1}',
		});
	});

	it("renders Arabic action turns in neutral Arabic", async () => {
		const turns = [{ role: "action", action: { name: "Submit", source: "Form", values: {}, summary: "إرسال" } }];
		const parsed = await readOpenUIRequest(
			new Request("https://worker.test", { method: "POST", body: JSON.stringify({ locale: "ar", turns }) }),
		);
		expect(parsed.turns[0]?.content).toContain("اختار المستخدم الإجراء");
	});

	it("returns a plain text response from the provider seam without network access", async () => {
		let receivedSystem = "";
		const provider = {
			async *stream(input: { system: string }) {
				receivedSystem = input.system;
				yield 'root = Example("مرحبا")';
				yield "\n";
			},
		};
		const response = await streamOpenUIResponse({ provider, system: "prompt", turns: [] });
		expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
		expect(await response.text()).toBe('root = Example("مرحبا")\n');
		expect(receivedSystem).toBe("prompt");
	});

	it("skips empty chunks before the response, and keeps an empty stream empty", async () => {
		const failure = new Error("down");
		const broken = {
			async *stream() {
				yield "";
				throw failure;
			},
		};
		await expect(streamOpenUIResponse({ provider: broken, system: "s", turns: [] })).rejects.toBe(failure);
		const empty = {
			async *stream() {
				yield "";
			},
		};
		const response = await streamOpenUIResponse({ provider: empty, system: "s", turns: [] });
		expect(response.status).toBe(200);
		await expect(response.text()).resolves.toBe("");
	});

	it.each([true, false])("stops waiting for a first chunk that never arrives (abort hook: %s)", async (hook) => {
		const controller = new AbortController();
		const added = vi.spyOn(controller.signal, "addEventListener");
		const removed = vi.spyOn(controller.signal, "removeEventListener");
		const abort = vi.fn();
		const close = vi.fn(() => new Promise<never>(() => {}));
		const provider: OpenUIStreamProvider = {
			stream: () =>
				Object.assign(
					{ [Symbol.asyncIterator]: () => ({ next: () => new Promise<never>(() => {}), return: close }) },
					hook ? { abort } : {},
				),
		};
		const response = streamOpenUIResponse({ provider, system: "s", turns: [], signal: controller.signal });
		controller.abort();
		await expect(response).rejects.toMatchObject({ name: "AbortError" });
		expect(abort).toHaveBeenCalledTimes(hook ? 1 : 0);
		expect(close).toHaveBeenCalledOnce();
		expect(removed).toHaveBeenCalledWith("abort", added.mock.calls[0]?.[1]);
	});

	it("does not start a provider for a signal that is already aborted", async () => {
		const stream = vi.fn();
		await expect(
			streamOpenUIResponse({ provider: { stream }, system: "s", turns: [], signal: AbortSignal.abort() }),
		).rejects.toMatchObject({ name: "AbortError" });
		expect(stream).not.toHaveBeenCalled();
	});

	it.each(["done", "failed", "cancelled"])("removes the abort listener when the stream is %s", async (end) => {
		const controller = new AbortController();
		const removed = vi.spyOn(controller.signal, "removeEventListener");
		const provider = {
			async *stream() {
				yield "a";
				if (end === "failed") throw new Error("down");
			},
		};
		const response = await streamOpenUIResponse({ provider, system: "s", turns: [], signal: controller.signal });
		if (end === "cancelled") await response.body?.cancel();
		else await response.text().catch(() => {});
		expect(removed).toHaveBeenCalledWith("abort", expect.any(Function));
	});

	it("calls only the provider abort hook when the signal aborts", async () => {
		const signal = new AbortController();
		const pending = waitPoint();
		const abort = vi.fn();
		const close = vi.fn().mockResolvedValue({ done: true });
		const next = vi
			.fn()
			.mockResolvedValueOnce({ done: false, value: "first" })
			.mockImplementation(async () => {
				await pending.promise;
				return { done: true };
			});
		const provider = { stream: () => ({ [Symbol.asyncIterator]: () => ({ next, return: close }), abort }) };
		const response = await streamOpenUIResponse({ provider, system: "prompt", turns: [], signal: signal.signal });
		signal.abort();
		expect(abort).toHaveBeenCalledOnce();
		expect(close).not.toHaveBeenCalled();
		pending.resolve();
		expect(await response.text()).toBe("first");
		expect(close).not.toHaveBeenCalled();
	});

	it("calls abort and iterator return when the client cancels the response", async () => {
		const pending = waitPoint();
		const abort = vi.fn();
		const close = vi.fn<NonNullable<AsyncIterator<string>["return"]>>(async () => {
			pending.resolve();
			return { done: true, value: undefined };
		});
		const next = vi
			.fn<AsyncIterator<string>["next"]>()
			.mockResolvedValueOnce({ done: false, value: "first" })
			.mockImplementation(async () => {
				await pending.promise;
				return { done: true, value: undefined };
			});
		const stream: AsyncIterable<string> = {
			[Symbol.asyncIterator]: (): AsyncIterator<string> => ({ next, return: close }),
		};
		const provider: OpenUIStreamProvider = { stream: () => Object.assign(stream, { abort }) };
		const response = await streamOpenUIResponse({ provider, system: "prompt", turns: [] });
		const reader = response.body!.getReader();
		expect(new TextDecoder().decode((await reader.read()).value)).toBe("first");
		await reader.cancel();
		expect(abort).toHaveBeenCalledOnce();
		expect(close).toHaveBeenCalledOnce();
	});

	it("closes a generator cancelled during a pending read without an abort hook", async () => {
		const pending = waitPoint();
		const waiting = waitPoint();
		const cleaned = vi.fn();
		const provider = {
			async *stream() {
				try {
					yield "first";
					waiting.resolve();
					await pending.promise;
					yield "second";
				} finally {
					cleaned();
				}
			},
		};
		const response = await streamOpenUIResponse({ provider, system: "prompt", turns: [] });
		const reader = response.body!.getReader();
		expect(new TextDecoder().decode((await reader.read()).value)).toBe("first");
		await waiting.promise;
		const cancelled = reader.cancel();
		pending.resolve();
		await cancelled;
		expect(cleaned).toHaveBeenCalledOnce();
	});

	it.each([true, false])("closes an iterator when a provider read fails (first: %s)", async (first) => {
		const failure = new Error("provider failed");
		const next = vi.fn();
		if (!first) next.mockResolvedValueOnce({ done: false, value: "first" });
		next.mockRejectedValue(failure);
		const close = vi.fn().mockResolvedValue({ done: true });
		const abort = vi.fn();
		const provider = { stream: () => ({ [Symbol.asyncIterator]: () => ({ next, return: close }), abort }) };
		const response = streamOpenUIResponse({ provider, system: "prompt", turns: [] });
		if (first) await expect(response).rejects.toBe(failure);
		else await expect((await response).text()).rejects.toBe(failure);
		expect(abort).toHaveBeenCalledOnce();
		expect(close).toHaveBeenCalledOnce();
	});

	it.each(["en", "ar"] as const)(
		"matches the client registry and builds identical prompts without a client library (%s)",
		(locale) => {
			const clientNames = getRegisteredComponents().map((component) => component.name);
			const serverNames = getServerComponentSpecs().map((component) => component.name);
			const clientSet = new Set(clientNames);
			const serverSet = new Set(serverNames);
			const missingOnServer = clientNames.filter((name) => !serverSet.has(name));
			const missingOnClient = serverNames.filter((name) => !clientSet.has(name));
			if (missingOnServer.length > 0 || missingOnClient.length > 0) {
				const lines = ["OpenUI server and client component registries are out of sync."];
				for (const name of missingOnServer) {
					lines.push(
						`- Missing on server: ${name}. Add packages/ui/src/react/${name}/${name}.openui.schema.ts exporting ${name}OpenUISpec (name, description, props), spread it in packages/ui/src/react/${name}/${name}.openui.ts, and add the import and entry to packages/ui/src/openui/server/registry.ts.`,
					);
				}
				for (const name of missingOnClient) {
					lines.push(
						`- Missing on client: ${name}. Add packages/ui/src/react/${name}/${name}.openui.ts (starting with "use client";, spreading ${name}OpenUISpec, adding component, and calling registerComponent) and import it in packages/ui/src/openui/registry.ts.`,
					);
				}
				expect.fail(lines.join("\n"));
			}
			expect(serverNames).toEqual(clientNames);

			const serverPrompt = buildSystemPrompt({ locale });
			const clientLibraryPrompt = buildSystemPrompt({ library: createTensquadsLibrary(locale), locale });
			expect(serverPrompt).toBe(clientLibraryPrompt);
		},
	);

	it("keeps the provider-neutral server bundle free of React, React DOM, and the Anthropic SDK", async () => {
		const sdkImporters = new Set<string>();
		const result = await build({
			configFile: false,
			define: { "process.env.NODE_ENV": JSON.stringify("production") },
			ssr: { noExternal: true },
			plugins: [
				{
					name: "server-boundary",
					enforce: "pre",
					resolveId(source, importer) {
						if (source === "@anthropic-ai/sdk" && importer) sdkImporters.add(importer);
						return null;
					},
				},
			],
			build: {
				ssr: join(process.cwd(), "packages/ui/src/openui/server/index.ts"),
				write: false,
				minify: false,
				rollupOptions: { external: isBuiltin },
			},
		});
		expect([...sdkImporters]).toEqual([]);
		const bundles = Array.isArray(result) ? result : [result];
		const modules = bundles.flatMap((bundle) =>
			"output" in bundle
				? bundle.output.flatMap((output) =>
						output.type === "chunk"
							? Object.entries(output.modules)
									.filter(([, module]) => module.renderedLength > 0)
									.map(([id]) => id)
							: [],
					)
				: [],
		);
		expect(modules.length).toBeGreaterThan(0);
		const imports = bundles.flatMap((bundle) =>
			"output" in bundle ? bundle.output.flatMap((output) => (output.type === "chunk" ? output.imports : [])) : [],
		);
		expect(imports.filter(isBuiltin)).toEqual([]);
		expect(modules.some((id) => id.endsWith("openui/server/chat.ts"))).toBe(true);
		expect(modules.filter((id) => /node_modules\/react(?:-dom)?\//.test(id))).toEqual([]);
		expect(modules.filter((id) => /node_modules\/@openuidev\/react-lang\//.test(id))).toEqual([]);
		expect(modules.filter((id) => /packages\/ui\/src\/react\/[^/]+\/[^/]+\.tsx$/.test(id))).toEqual([]);
	});

	it("compiles documented providers and executes their already-aborted signal contract", () => {
		const root = process.cwd();
		const readme = readFileSync(join(root, "README.md"), "utf8");
		const skill = readFileSync(join(root, ".agents/skills/tensquads-ui/SKILL.md"), "utf8");
		const readmeMatch = readme.match(/A provider for another model[^\n]*\n\s*```ts\n([\s\S]*?)\n```/);
		const skillMatch = skill.match(
			/```ts\n(import type \{ OpenUIRequestTurn, OpenUIStreamProvider \} from "@tensquads\/ui\/openui\/server";[\s\S]*?)\n```/,
		);
		expect(readmeMatch?.[1]).toBeTruthy();
		expect(skillMatch?.[1]).toBeTruthy();

		const distEntry = join(root, "packages/ui/dist/openui/server/index.d.ts");
		const serverTypes = existsSync(distEntry) ? distEntry : join(root, "packages/ui/src/openui/server/index.ts");
		const tempDir = mkdtempSync(join(tmpdir(), "openui-provider-doc-"));
		try {
			writeFileSync(join(tempDir, "readme-provider.ts"), `${readmeMatch?.[1]}\n`);
			writeFileSync(join(tempDir, "skill-provider.ts"), `${skillMatch?.[1]}\n`);
			writeFileSync(
				join(tempDir, "tsconfig.json"),
				JSON.stringify({
					compilerOptions: {
						target: "ES2022",
						module: "ESNext",
						moduleResolution: "Bundler",
						jsx: "react-jsx",
						lib: ["ES2022", "DOM", "DOM.Iterable"],
						strict: true,
						noEmit: true,
						skipLibCheck: true,
						paths: {
							"@tensquads/ui/openui/server": [serverTypes],
						},
					},
					include: ["readme-provider.ts", "skill-provider.ts"],
				}),
			);
			execFileSync(join(root, "node_modules/.bin/tsc"), ["--noEmit", "-p", join(tempDir, "tsconfig.json")], {
				encoding: "utf8",
				stdio: "pipe",
			});
			writeFileSync(
				join(tempDir, "verify-providers.mjs"),
				`
import assert from "node:assert/strict";
import { createCompatibleProvider } from "./readme-provider.ts";
import { createScriptedProvider } from "./skill-provider.ts";

async function collect(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return chunks;
}

let requests = 0;
let cancelled = false;
globalThis.fetch = async () => {
  requests++;
  const event = (content) => "data: " + JSON.stringify({ choices: [{ delta: { content } }] });
  return new Response(new ReadableStream({
    start(controller) {
      const lines = [event("re"), "", event("ply"), "data: [DONE]", "", event("ignored"), ""];
      controller.enqueue(new TextEncoder().encode(lines.join("\\r\\n")));
    },
    cancel() { cancelled = true; },
  }));
};
const controller = new AbortController();
controller.abort();
const input = { system: "prompt", turns: [], signal: controller.signal };
const fetched = createCompatibleProvider("https://provider.test", "test-key", "test-model");
const scripted = createScriptedProvider(["first", "second"]);
assert.deepEqual(await collect(fetched.stream(input)), []);
assert.equal(requests, 0);
assert.deepEqual(await collect(scripted.stream(input)), []);
assert.deepEqual(await collect(fetched.stream({ system: "prompt", turns: [] })), ["re", "ply"]);
assert.equal(requests, 1);
assert.equal(cancelled, true);
const failure = 'data: {"error":{"message":"Model unavailable"}}';
const partial = 'data: {"choices":[{"delta":{"content":"partial"}}]}';
for (const prefix of ["", partial + "\\n\\n"]) {
  globalThis.fetch = async () => new Response(prefix + failure + "\\n\\n");
  const stream = fetched.stream({ system: "prompt", turns: [] })[Symbol.asyncIterator]();
  if (prefix) assert.deepEqual(await stream.next(), { value: "partial", done: false });
  await assert.rejects(stream.next(), /Model unavailable/);
}
for (const body of ["", partial + "\\n\\n"]) {
  globalThis.fetch = async () => new Response(body);
  await assert.rejects(collect(fetched.stream({ system: "prompt", turns: [] })), /ended before/);
}
assert.deepEqual(await collect(scripted.stream({ system: "prompt", turns: [] })), ["first", "second"]);
const later = new AbortController();
const iterator = scripted.stream({ system: "prompt", turns: [], signal: later.signal })[Symbol.asyncIterator]();
assert.deepEqual(await iterator.next(), { value: "first", done: false });
later.abort();
assert.equal((await iterator.next()).done, true);
`,
			);
			execFileSync(process.execPath, [join(tempDir, "verify-providers.mjs")], { encoding: "utf8", stdio: "pipe" });
		} finally {
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	it("matches documented positional signatures to the parser contract", () => {
		const schema = createServerLibrary("en").toJSONSchema();
		const parser = createParser(schema);
		for (const { name } of getServerComponentSpecs()) {
			const content = readFileSync(join(process.cwd(), "packages/ui/src/react", name, `${name}.md`), "utf8");
			const signature = content.match(new RegExp("`" + name + "\\(([^)]*)\\)`"));
			const documented = signature?.[1]?.split(",").map((arg) => arg.trim());
			const omitted = parser.parse(`root = ${name}()`);
			const required = new Set(
				omitted.meta.errors
					.filter((error) => error.component === name && error.code === "missing-required")
					.map((error) => error.path),
			);
			const parameters = Object.keys(schema.$defs?.[name]?.properties ?? {}).map((key) =>
				required.has(`/${key}`) ? key : `${key}?`,
			);
			expect(parameters.length, name).toBeGreaterThan(0);
			expect(
				documented,
				`${name}: documented ${JSON.stringify(documented)}; parser ${JSON.stringify(parameters)}`,
			).toEqual(parameters);
		}
	});

	it("states the money unit of ApprovalCard in the system prompt", () => {
		expect(buildSystemPrompt({ locale: "en" })).toContain("integer millionths of a US dollar");
	});
});

function waitPoint() {
	let resolve!: () => void;
	const promise = new Promise<void>((done) => {
		resolve = done;
	});
	return { promise, resolve };
}
