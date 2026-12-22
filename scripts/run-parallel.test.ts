import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const tempDirs: string[] = [];
const runner = resolve("scripts/run-parallel.mjs");

async function createPackage(scripts: Record<string, string>) {
	const dir = await mkdtemp(resolve("scripts/.run-parallel-test-"));
	tempDirs.push(dir);
	await writeFile(join(dir, "package.json"), JSON.stringify({ scripts }));
	return dir;
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("run-parallel", () => {
	it("rejects unknown package scripts", async () => {
		const dir = await createPackage({});
		const result = spawnSync(process.execPath, [runner, "nonexistent-script-xyz"], { cwd: dir, encoding: "utf8" });

		expect(result.status).toBe(1);
		expect(result.stderr).toContain("Unknown package.json script: nonexistent-script-xyz");
	});

	it.each(["false", "true"])(
		"runs passing and failing package scripts to completion with GITHUB_ACTIONS=%s",
		async (githubActions) => {
			const dir = await createPackage({ pass: "node pass.cjs", fail: "node fail.cjs" });
			await writeFile(
				join(dir, "pass.cjs"),
				`setImmediate(() => { require("node:fs").writeFileSync("pass.txt", "ran"); console.log("pass-ok"); });`,
			);
			await writeFile(
				join(dir, "fail.cjs"),
				`require("node:fs").writeFileSync("fail.txt", "ran"); console.error("fail-boom"); process.exit(2);`,
			);

			const result = spawnSync(process.execPath, [runner, "fail", "pass"], {
				cwd: dir,
				env: { ...process.env, GITHUB_ACTIONS: githubActions },
				encoding: "utf8",
			});

			expect(result.status).toBe(2);
			expect(await readFile(join(dir, "pass.txt"), "utf8")).toBe("ran");
			expect(await readFile(join(dir, "fail.txt"), "utf8")).toBe("ran");
			expect(result.stdout).toContain("PASS pass");
			expect(result.stdout).toContain("FAIL (exit 2) fail");
			expect(result.stderr).toContain("=== FAIL fail (exit 2,");
			expect(result.stderr).toContain("[fail] fail-boom");
			expect(result.stdout).not.toContain("::group::");
			expect(result.stderr).not.toContain("::error::");
		},
	);

	it("keeps the output of a passed task with --logs", async () => {
		const dir = await createPackage({ pass: "node -e \"console.log('pass-ok')\"" });
		const result = spawnSync(process.execPath, [runner, "--logs", "pass"], { cwd: dir, encoding: "utf8" });

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("::group::pass output\npass-ok\n::endgroup::");
	});

	it("runs both tasks before either finishes", async () => {
		const dir = await createPackage({ one: "node wait.cjs one two", two: "node wait.cjs two one" });
		await writeFile(
			join(dir, "wait.cjs"),
			`const { existsSync, writeFileSync } = require("node:fs");
const [own, other] = process.argv.slice(2);
writeFileSync(own, "");
setTimeout(() => process.exit(1), 5000);
setInterval(() => { if (existsSync(other)) process.exit(0); }, 10);`,
		);

		const result = spawnSync(process.execPath, [runner, "--logs", "one", "two"], { cwd: dir, encoding: "utf8" });

		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout).toContain("PASS one");
		expect(result.stdout).toContain("PASS two");
	});

	it("exits 0 when every package script succeeds", async () => {
		const dir = await createPackage({ one: "node one.cjs", two: "node two.cjs" });
		await writeFile(join(dir, "one.cjs"), `console.log("one");`);
		await writeFile(join(dir, "two.cjs"), `console.log("two");`);

		const result = spawnSync(process.execPath, [runner, "one", "two"], { cwd: dir, encoding: "utf8" });

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("PASS one");
		expect(result.stdout).toContain("PASS two");
	});
});
