import { resolve } from "node:path";
import { build } from "vite";
import { expect, it, vi } from "vitest";

// react-lang checks this flag during module evaluation. Setting it later lets
// Inspect create a React root before the host attaches its document listeners.
vi.mock("@openuidev/react-lang", async (importOriginal) => {
	expect(Reflect.get(globalThis, Symbol.for("openui.devtools.autoMount"))).toBe(true);
	return importOriginal();
});

it("opts out of Inspect before loading the chat renderer", async () => {
	const { createTensquadsLibrary } = await import("./index.js");
	expect(createTensquadsLibrary("en").toJSONSchema()).toBeDefined();
});

it("routes client imports through the guarded OpenUI entry even when bundled separately", async () => {
	const importers = new Set<string>();
	await build({
		configFile: false,
		plugins: [
			{
				name: "openui-boundary",
				enforce: "pre",
				resolveId(source, importer) {
					if (source === "@openuidev/react-lang" && importer) importers.add(importer);
					return null;
				},
			},
		],
		build: {
			write: false,
			minify: false,
			rollupOptions: {
				input: ["packages/ui/src/react/index.ts", "packages/ui/src/openui/index.ts"],
				external: (id) => !id.startsWith(".") && !id.startsWith("/") && id !== "@openuidev/react-lang",
			},
		},
	});
	expect([...importers]).toEqual([resolve("packages/ui/src/openui/react-lang.ts")]);
});
