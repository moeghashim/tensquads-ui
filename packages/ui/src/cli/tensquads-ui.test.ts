// @vitest-environment node
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { copyPortraits, runCli, suggestBaseUrl } from "./tensquads-ui.mjs";

const tempDirs: string[] = [];

async function makeTempDir() {
	const dir = await mkdtemp(join(tmpdir(), "tensquads-ui-cli-"));
	tempDirs.push(dir);
	return dir;
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("tensquads-ui copy-portraits", () => {
	it("copies every shipped portrait crop into a new directory and prints count and baseUrl", async () => {
		const root = await makeTempDir();
		const target = join(root, "nested/portraits");
		const out: string[] = [];
		const err: string[] = [];

		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
		});

		expect(code).toBe(0);
		expect(err).toEqual([]);
		const copied = (await readdir(target)).filter((name) => name.endsWith(".webp"));
		expect(copied).toHaveLength(52);
		expect(out[0]).toContain("52");
		expect(out[0]).toContain('baseUrl="/portraits"');
		expect(out[0]).toContain("<SquadmatePortraits>");
	});

	it("exits non-zero with a clear message when the source folder is missing", async () => {
		const root = await makeTempDir();
		const missingSource = join(root, "does-not-exist");
		const target = join(root, "out");
		const out: string[] = [];
		const err: string[] = [];

		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
			sourceDir: missingSource,
		});

		expect(code).toBe(1);
		expect(out).toEqual([]);
		expect(err[0]).toContain("Portrait source folder is missing");
		expect(err[0]).toContain(missingSource);
	});

	it("rejects copyPortraits when the source folder has no webp files", async () => {
		const root = await makeTempDir();
		const emptySource = await makeTempDir();
		await expect(copyPortraits(join(root, "out"), { sourceDir: emptySource })).rejects.toThrow(
			"No portrait .webp files found",
		);
	});

	it("suggests clean baseUrl values for public and relative paths", () => {
		expect(suggestBaseUrl("public/squadmates/portraits")).toBe("/squadmates/portraits");
		expect(suggestBaseUrl("./public/portraits/")).toBe("/portraits");
		expect(suggestBaseUrl("static/portraits")).toBe("/static/portraits");
	});
});
