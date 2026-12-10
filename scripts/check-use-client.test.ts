import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkUseClient, formatUseClientFailure, hasUseClientDirective } from "./check-use-client.mjs";

describe("check-use-client", () => {
	it("detects missing use client directives on modules using React client APIs", () => {
		const dir = mkdtempSync(join(tmpdir(), "ts-use-client-"));
		try {
			writeFileSync(join(dir, "ok-client.js"), '"use client";\nimport { useState } from "react";\nexport const f = () => useState(0);\n');
			writeFileSync(join(dir, "ok-pure.js"), 'export const themeInitScript = "useState";\n');
			writeFileSync(join(dir, "bad-hook.js"), 'import { useEffect, useRef } from "react";\nexport const f = () => { useRef(null); useEffect(() => {}, []); };\n');
			writeFileSync(join(dir, "bad-context.js"), 'import { createContext } from "react";\nexport const Ctx = createContext(null);\n');

			const result = checkUseClient(dir);
			expect(result.checked).toBe(4);
			expect(result.violations).toEqual([
				{ file: "bad-context.js", apis: ["createContext"] },
				{ file: "bad-hook.js", apis: ["useEffect", "useRef"] },
			]);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it.each([
		["custom hook", 'export const View = () => useRevealOnce();', ["useRevealOnce"]],
		["arrow handler", 'export const View = () => element(Button, { onClick: () => act() });', ["onClick"]],
		[
			"function handler",
			'export const View = () => element(Button, { onSelect: function () { act(); } });',
			["onSelect"],
		],
		[
			"conditional handler",
			'export const View = () => element(Button, { onSelect: action && (() => action()) });',
			["onSelect"],
		],
	] as const)("requires a client boundary for a %s", (_name, body, apis) => {
		const dir = mkdtempSync(join(tmpdir(), "ts-use-client-pattern-"));
		const source = `import { jsx as element } from "react/jsx-runtime";\n${body}`;
		try {
			writeFileSync(join(dir, "missing.js"), source);
			writeFileSync(join(dir, "client.js"), `"use client";\n${source}`);
			expect(checkUseClient(dir).violations).toEqual([{ file: "missing.js", apis }]);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("allows server-safe imports, schemas and helpers without a boundary", () => {
		const dir = mkdtempSync(join(tmpdir(), "ts-use-client-server-"));
		try {
			writeFileSync(join(dir, "server.js"), `
				import { useRevealOnce } from "./client.js";
				import { jsx } from "react/jsx-runtime";
				export const metadata = { onSelect: () => "server-only" };
				export const schema = z.object({ name: z.string() });
				export function sum(a, b) { return a + b; }
				export function View() { return jsx("span", { children: "useRevealOnce()" }); }
			`);
			expect(checkUseClient(dir)).toEqual({ checked: 1, violations: [] });
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("fails with a clear message when dist has no built .js modules", () => {
		const dir = mkdtempSync(join(tmpdir(), "ts-use-client-empty-"));
		try {
			expect(() => checkUseClient(dir)).toThrow(/No built \.js modules found.*pnpm run build/);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("maps violations to their source file with an actionable fix message", () => {
		const srcDir = mkdtempSync(join(tmpdir(), "ts-use-client-src-"));
		try {
			mkdirSync(join(srcDir, "react/Button"), { recursive: true });
			writeFileSync(join(srcDir, "react/Button/Button.tsx"), "export function Button() { return null; }\n");

			const message = formatUseClientFailure([{ file: "react/Button/Button.js", apis: ["useState"] }], srcDir);
			expect(message).toContain("packages/ui/dist/react/Button/Button.js (useState)");
			expect(message).toContain("packages/ui/src/react/Button/Button.tsx");
			expect(message).toContain('add "use client"; as the first line of packages/ui/src/react/Button/Button.tsx');
		} finally {
			rmSync(srcDir, { recursive: true, force: true });
		}
	});

	it("requires the directive to be the first statement", () => {
		expect(hasUseClientDirective('"use client";\nexport const x = 1;')).toBe(true);
		expect(hasUseClientDirective("'use client'\nexport const x = 1;")).toBe(true);
		expect(hasUseClientDirective('import { useState } from "react";\n"use client";')).toBe(false);
	});
});
