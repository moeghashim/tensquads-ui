import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkUseClient, hasUseClientDirective } from "./check-use-client.mjs";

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

	it("requires the directive to be the first statement", () => {
		expect(hasUseClientDirective('"use client";\nexport const x = 1;')).toBe(true);
		expect(hasUseClientDirective("'use client'\nexport const x = 1;")).toBe(true);
		expect(hasUseClientDirective('import { useState } from "react";\n"use client";')).toBe(false);
	});
});
