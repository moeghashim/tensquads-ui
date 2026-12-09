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
		const target = join(root, "public/squadmates/portraits");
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
		expect(out).toEqual([
			`Copied 52 portrait files to ${target}. Pass baseUrl="/squadmates/portraits" to <SquadmatePortraits>.`,
		]);
	});

	it.each([
		["public/squadmates/portraits", "/squadmates/portraits"],
		["static/portraits", null],
	])("returns the copy URL and succeeds for %s", async (destination, baseUrl) => {
		const root = await makeTempDir();
		const target = join(root, destination);
		const result = await copyPortraits(target);
		expect(result.baseUrl).toBe(baseUrl);
		expect(result.count).toBe(52);
		expect(await readdir(target)).toHaveLength(52);
	});

	it("copies outside public without guessing a URL and prints serving instructions", async () => {
		const root = await makeTempDir();
		const target = join(root, "static/portraits");
		const out: string[] = [];
		const err: string[] = [];
		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
		});

		expect(code).toBe(0);
		expect(err).toEqual([]);
		expect(await readdir(target)).toHaveLength(52);
		expect(out).toEqual([
			`Copied 52 portrait files to ${target}. Serve this folder and pass its URL to <SquadmatePortraits baseUrl=…>.`,
		]);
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

	it.each([
		["/app/public/squadmates/portraits", "/squadmates/portraits"],
		["public/squadmates/portraits", "/squadmates/portraits"],
		["./public/x", "/x"],
		["./public/portraits/", "/portraits"],
		["C:\\app\\public\\squadmates\\portraits", "/squadmates/portraits"],
		["public", "/"],
		["static/portraits", null],
		["/app/static/portraits", null],
		["public/assets/public/squadmates/portraits", "/squadmates/portraits"],
		["publicity/portraits", null],
	])("uses the last exact public segment to suggest the URL for %s", (destination, baseUrl) => {
		expect(suggestBaseUrl(destination)).toBe(baseUrl);
	});
});
