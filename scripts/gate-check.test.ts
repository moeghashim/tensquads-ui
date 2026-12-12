// @vitest-environment node
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { gateCheck } from "./gate-check.mjs";

let temp: string;
let cwd: string;
const execute = vi.fn((_script: string) => 0);
const version = vi.fn(async () => "10.34.9");
const gate = (step: "test" | "lint") => gateCheck(step, { cwd, temp, version, execute });

beforeEach(() => {
	vi.stubEnv("GIT_CONFIG_GLOBAL", "/dev/null");
	vi.stubEnv("GIT_CONFIG_NOSYSTEM", "1");
	temp = mkdtempSync(join(tmpdir(), "gate-check-"));
	cwd = join(temp, "checkout");
	mkdirSync(cwd);
	mkdirSync(join(cwd, "design"));
	mkdirSync(join(cwd, "templates"));
	execFileSync("git", ["init", "--quiet"], { cwd });
	writeFileSync(join(cwd, "tracked"), "initial");
	writeFileSync(join(cwd, "pnpm-lock.yaml"), "lock");
	execFileSync("git", ["add", "."], { cwd });
	execute.mockClear();
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(temp, { recursive: true, force: true });
});

it("requires a passing test and reuses its receipt across lint retries", async () => {
	await gate("lint");
	await gate("test");
	execute.mockReturnValueOnce(2);
	expect(await gate("lint")).toBe(2);
	await gate("lint");
	await gate("lint");
	expect(execute.mock.calls.flat()).toEqual(["check", "check:all", "check:next", "check:next", "check:next"]);
});

it.each([
	"design/.DS_Store",
	"templates/dashboard/dist/bundle.js",
	"packages/ui/src/styles/dist/theme.css",
	...["js", "jsx", "mjs", "cjs", "ts", "tsx", "mts", "cts"].map((ext) => `packages/ui/src/dist/module.${ext}`),
])(
	"declines reuse while %s is ignored",
	async (path) => {
		writeFileSync(join(cwd, ".gitignore"), ".DS_Store\ndist/\n");
		mkdirSync(join(cwd, "templates/dashboard"));
		writeFileSync(join(cwd, "templates/dashboard/README.md"), "Dashboard");
		await gate("test");
		await gate("lint");
		expect(execute).toHaveBeenLastCalledWith("check:next");
		mkdirSync(dirname(join(cwd, path)), { recursive: true });
		writeFileSync(join(cwd, path), "ignored");
		await gate("lint");
		expect(execute).toHaveBeenLastCalledWith("check");
		await gate("test");
		await gate("lint");
		expect(execute).toHaveBeenLastCalledWith("check");
		rmSync(join(cwd, path));
		await gate("lint");
		expect(execute).toHaveBeenLastCalledWith("check");
	},
);

it.each(["nested/tracked", "nested"])("reuses the receipt after an unstaged deletion of %s", async (removed) => {
	mkdirSync(join(cwd, "nested"));
	writeFileSync(join(cwd, "nested/tracked"), "initial");
	execFileSync("git", ["add", "nested/tracked"], { cwd });
	await gate("test");
	rmSync(join(cwd, removed), { recursive: true });
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check:next");
});

it("detects unstaged case-only renames (skipped on case-sensitive filesystems)", async (context) => {
	const file = join(cwd, "design/tokens.json");
	const renamed = join(cwd, "design/Tokens.json");
	writeFileSync(file, "{}");
	if (!existsSync(renamed)) context.skip();
	execFileSync("git", ["add", "design/tokens.json"], { cwd });
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check:next");
	renameSync(file, renamed);
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
	renameSync(renamed, file);
	renameSync(join(cwd, "design"), join(cwd, "Design"));
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("declines reuse when Git normalizes CRLF", async () => {
	execFileSync("git", ["config", "core.autocrlf", "input"], { cwd });
	writeFileSync(join(cwd, "tracked"), "line\n");
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
	writeFileSync(join(cwd, "tracked"), "line\r\n");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("keys staged files on raw bytes despite user attributes", async () => {
	vi.stubEnv("XDG_CONFIG_HOME", temp);
	mkdirSync(join(temp, "git"));
	writeFileSync(join(temp, "git", "attributes"), "*.txt text\n");
	const file = join(cwd, "llms.txt");
	writeFileSync(file, "line\n");
	execFileSync("git", ["add", "llms.txt"], { cwd });
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check:next");
	writeFileSync(file, "line\r\n");
	execFileSync("git", ["add", "llms.txt"], { cwd });
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("detects template backups excluded by personal Git settings", async () => {
	vi.stubEnv("XDG_CONFIG_HOME", temp);
	mkdirSync(join(temp, "git"));
	writeFileSync(join(temp, "git", "ignore"), "*~\n");
	mkdirSync(join(cwd, "templates/dashboard"));
	await gate("test");
	writeFileSync(join(cwd, "templates/dashboard/README.md~"), "backup");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("declines reuse with an active repository exclude rule", async () => {
	await gate("test");
	writeFileSync(join(cwd, ".git/info/exclude"), "# backups\n*~\n");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("detects a new ignored empty template directory", async () => {
	writeFileSync(join(cwd, ".gitignore"), "/templates/draft/\n");
	await gate("test");
	mkdirSync(join(cwd, "templates", "draft"));
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it.each([
	"test-results/report",
	"apps/preview/.wrangler/deploy/config.json",
	"templates/.DS_Store",
	"packages/ui/src/squadmates/portraits/agent.webp",
])("reuses the receipt after writing %s", async (path) => {
	writeFileSync(join(cwd, ".gitignore"), "/test-results/\n.wrangler/\n.DS_Store\nportraits/\n");
	await gate("test");
	mkdirSync(dirname(join(cwd, path)), { recursive: true });
	writeFileSync(join(cwd, path), "updated");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check:next");
});

it("leaves the repository object database unchanged after dirty snapshots", async () => {
	const countObjects = () => execFileSync("git", ["count-objects", "-v"], { cwd, encoding: "utf8" });
	const before = countObjects();
	writeFileSync(join(cwd, "tracked"), "unstaged");
	writeFileSync(join(cwd, "extra"), "untracked");
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check:next");
	expect(countObjects()).toBe(before);
});

it.each(["tracked", "new file", "pnpm-lock.yaml"])("falls back after changing %s", async (name) => {
	await gate("test");
	writeFileSync(join(cwd, name), "changed");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("detects executable-bit changes", async () => {
	chmodSync(join(cwd, "tracked"), 0o644);
	await gate("test");
	chmodSync(join(cwd, "tracked"), 0o755);
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("detects a new symlink target with the same contents", async () => {
	writeFileSync(join(cwd, "other"), "initial");
	const link = join(cwd, "link");
	symlinkSync("tracked", link);
	await gate("test");
	rmSync(link);
	symlinkSync("other", link);
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("requires a receipt outside the checkout", async () => {
	await gateCheck("test", { cwd, temp: cwd, version, execute });
	await gateCheck("lint", { cwd, temp: cwd, version, execute });
	expect(execute.mock.calls).toEqual([["check:all"], ["check"]]);
});

it("invalidates a previous pass when check:all fails", async () => {
	await gate("test");
	execute.mockReturnValueOnce(2);
	expect(await gate("test")).toBe(2);
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("does not attest changes made during check:all", async () => {
	execute.mockImplementationOnce(() => {
		writeFileSync(join(cwd, "tracked"), "changed during checks");
		return 0;
	});
	await gate("test");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("requires the same pnpm version", async () => {
	await gate("test");
	version.mockResolvedValueOnce("11.0.0");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});

it("preserves staged work and includes unstaged and untracked content", async () => {
	const index = () => execFileSync("git", ["write-tree"], { cwd, encoding: "utf8" });
	const staged = index();
	writeFileSync(join(cwd, "tracked"), "unstaged");
	writeFileSync(join(cwd, "extra"), "first");
	await gate("test");
	writeFileSync(join(cwd, "extra"), "second");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
	expect(index()).toBe(staged);
});

it("falls back when Git is told to ignore a tracked change", async () => {
	await gate("test");
	execFileSync("git", ["update-index", "--assume-unchanged", "tracked"], { cwd });
	writeFileSync(join(cwd, "tracked"), "hidden edit");
	await gate("lint");
	expect(execute).toHaveBeenLastCalledWith("check");
});
