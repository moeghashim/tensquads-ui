import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { parseTaskArgs } from "./run-parallel.mjs";

const tempDirs: string[] = [];

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("run-parallel", () => {
	it("parses explicit name=command arguments and package.json script names", () => {
		expect(parseTaskArgs(["lint=biome check .", "typecheck"])).toEqual([
			{ name: "lint", command: "biome check ." },
			{ name: "typecheck", command: "tsc --noEmit -p tsconfig.json" },
		]);
		expect(() => parseTaskArgs(["nonexistent-script-xyz"])).toThrow("Unknown package.json script: nonexistent-script-xyz");
	});

	it("runs both passing and failing commands to completion and exits non-zero", async () => {
		const dir = await mkdtemp(join(tmpdir(), "run-parallel-test-"));
		tempDirs.push(dir);
		const passMarker = join(dir, "pass.txt");
		const failMarker = join(dir, "fail.txt");

		const passCmd = `${JSON.stringify(process.execPath)} -e ${JSON.stringify(
			`setTimeout(() => { require("node:fs").writeFileSync(${JSON.stringify(passMarker)}, "ran"); console.log("pass-ok"); }, 50);`,
		)}`;
		const failCmd = `${JSON.stringify(process.execPath)} -e ${JSON.stringify(
			`require("node:fs").writeFileSync(${JSON.stringify(failMarker)}, "ran"); console.error("fail-boom"); process.exit(2);`,
		)}`;

		const result = spawnSync(
			process.execPath,
			[resolve("scripts/run-parallel.mjs"), `pass=${passCmd}`, `fail=${failCmd}`],
			{ encoding: "utf8" },
		);

		expect(result.status).toBe(2);
		expect(await readFile(passMarker, "utf8")).toBe("ran");
		expect(await readFile(failMarker, "utf8")).toBe("ran");
		expect(result.stdout).toContain("PASS pass");
		expect(result.stdout).toContain("FAIL (exit 2) fail");
		expect(result.stderr).toContain("=== FAIL fail (exit 2,");
		expect(result.stderr).toContain("[fail] fail-boom");
	});

	it("exits 0 when every child command succeeds", () => {
		const okOne = `${JSON.stringify(process.execPath)} -e "console.log('one')"`;
		const okTwo = `${JSON.stringify(process.execPath)} -e "console.log('two')"`;

		const result = spawnSync(
			process.execPath,
			[resolve("scripts/run-parallel.mjs"), `one=${okOne}`, `two=${okTwo}`],
			{ encoding: "utf8" },
		);

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("PASS one");
		expect(result.stdout).toContain("PASS two");
	});
});
