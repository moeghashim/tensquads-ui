import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { decide, find } from "./ci-evidence.mjs";

const REPO = "owner/repo";
const TREE = "a".repeat(40);
const PARENT_TREE = "b".repeat(40);
const NAME = `ci-evidence-${TREE}`;

type Json = Record<string, unknown>;

const artifact = (id = 1, over: Json = {}) => ({ name: NAME, expired: false, workflow_run: { id }, ...over });
const run = (id = 1, over: Json = {}) => ({
	id,
	path: ".github/workflows/ci.yml",
	repository: { full_name: REPO },
	head_repository: { full_name: REPO },
	status: "completed",
	conclusion: "success",
	head_commit: { tree_id: TREE },
	...over,
});
const content = (id = 1, over: Json = {}) => ({ tree: TREE, runId: id, gitInstall: true, next: true, ...over });

function fakeApi({ artifacts = [artifact()], runs = [run()], contents = [content()] } = {}) {
	return {
		artifacts: (name: string) => artifacts.filter((row) => row.name === name),
		run: (id: number) => runs.find((row) => row.id === id)!,
		content: (id: number) => contents.find((row) => row.runId === id) ?? contents[0]!,
	};
}

const history = () => [{ sha: "head", tree: TREE }];
const search = (api: unknown, over: Json = {}) =>
	find({ event: "pull_request", ref: "refs/pull/1/merge", repo: REPO, history, api, plan: () => "none", ...over });
const NOTHING = { full: null, base: null };

describe("evidence for one tree", () => {
	it("accepts a successful run of ci.yml of this repository on the same tree", () => {
		expect(search(fakeApi())).toEqual({ full: { runId: 1, gitInstall: true, next: true }, base: null });
	});

	it("reports that git-install and check:next did not run", () => {
		const api = fakeApi({ contents: [content(1, { gitInstall: false, next: false })] });
		expect(search(api).full).toEqual({ runId: 1, gitInstall: false, next: false });
	});

	it.each<[string, Parameters<typeof fakeApi>[0]]>([
		["a fork", { runs: [run(1, { head_repository: { full_name: "fork/repo" } })] }],
		["another repository", { runs: [run(1, { repository: { full_name: "other/repo" } })] }],
		["another workflow", { runs: [run(1, { path: ".github/workflows/other.yml" })] }],
		["a failed run", { runs: [run(1, { conclusion: "failure" })] }],
		["a cancelled run", { runs: [run(1, { conclusion: "cancelled" })] }],
		["a run that has not ended", { runs: [run(1, { status: "in_progress", conclusion: null })] }],
		["a run of another tree", { runs: [run(1, { head_commit: { tree_id: PARENT_TREE } })] }],
		["another run in the answer", { runs: [run(1, { id: 2 })] }],
		["a run without a head repository", { runs: [run(1, { head_repository: null })] }],
		["a missing artifact", { artifacts: [] }],
		["another artifact name", { artifacts: [artifact(1, { name: `ci-evidence-${PARENT_TREE}` })] }],
		["an expired artifact", { artifacts: [artifact(1, { expired: true })] }],
		["an artifact without a run", { artifacts: [artifact(1, { workflow_run: null })] }],
		["content for another tree", { contents: [content(1, { tree: PARENT_TREE })] }],
		["content of another run", { contents: [content(1, { runId: 7 })] }],
		["content without the optional checks", { contents: [{ tree: TREE, runId: 1 } as ReturnType<typeof content>] }],
		["content that is not an object", { contents: [null as unknown as ReturnType<typeof content>] }],
	])("finds nothing for %s", (_, options) => {
		expect(search(fakeApi(options))).toEqual(NOTHING);
	});

	it("takes the second artifact of a name when only that one is valid", () => {
		const api = fakeApi({
			artifacts: [artifact(2), artifact(1)],
			runs: [run(2, { head_repository: { full_name: "fork/repo" } }), run(1)],
		});
		expect(search(api).full?.runId).toBe(1);
	});

	it.each(["run", "content"] as const)("stops before a valid second artifact when %s fails", (call) => {
		const api = fakeApi({ artifacts: [artifact(9), artifact(1)], runs: [run(9), run(1)] });
		const failing = (id: number) => {
			if (id === 9) throw new Error("HTTP 503");
			return api[call](id);
		};
		expect(search({ ...api, [call]: failing })).toEqual(NOTHING);
	});

	it.each(["artifacts", "run", "content"])("finds nothing when the API call %s fails", (call) => {
		const api = {
			...fakeApi(),
			[call]: () => {
				throw new Error("HTTP 403: rate limit exceeded");
			},
		};
		expect(search(api)).toEqual(NOTHING);
	});

	it("finds nothing for unexpected JSON or a failing history", () => {
		expect(search({ ...fakeApi(), artifacts: () => undefined })).toEqual(NOTHING);
		const broken = () => {
			throw new Error("git failed");
		};
		expect(search(fakeApi(), { history: broken })).toEqual(NOTHING);
	});

	it.each(["schedule", "workflow_dispatch"])("ignores evidence on %s", (event) => {
		const fail = () => {
			throw new Error("No call is permitted.");
		};
		expect(search({ artifacts: fail }, { event, history: fail })).toEqual(NOTHING);
	});
});

describe("the parent rule", () => {
	// The evidence is for PARENT_TREE only, so the tree of the head commit has none.
	const api = fakeApi({
		artifacts: [artifact(1, { name: `ci-evidence-${PARENT_TREE}` })],
		runs: [run(1, { head_commit: { tree_id: PARENT_TREE } })],
		contents: [content(1, { tree: PARENT_TREE })],
	});
	const commits = (count: number, proven: number) =>
		Array.from({ length: count }, (_, i) => ({ sha: `c${i}`, tree: i === proven ? PARENT_TREE : TREE }));
	const push = (rows: ReturnType<typeof commits>, mode: string, over: Json = {}) => {
		const planned: string[] = [];
		const result = search(api, {
			parents: true,
			event: "push",
			ref: "refs/heads/main",
			history: (parents: number) => rows.slice(0, parents + 1),
			plan: (base: string) => {
				planned.push(base);
				return mode;
			},
			...over,
		});
		return { result, planned };
	};

	it("does not reuse a proven parent after a failed head lookup", () => {
		const broken = {
			...api,
			artifacts: (name: string) => (name === NAME ? [artifact(9)] : api.artifacts(name)),
			run: (id: number) => {
				if (id === 9) throw new Error("HTTP 503");
				return api.run(id);
			},
		};
		expect(push(commits(2, 1), "none", { api: broken })).toEqual({ result: NOTHING, planned: [] });
	});

	it("uses the nearest first parent with evidence when the selector says none", () => {
		const rows = commits(5, 2);
		rows[3]!.tree = PARENT_TREE;
		const { result, planned } = push(rows, "none");
		expect(result).toEqual({ full: null, base: "c2", baseRunId: 1 });
		expect(planned).toEqual(["c2"]);
	});

	it.each(["selected", "full", ""])("runs everything when the selector says %j", (mode) => {
		expect(push(commits(3, 1), mode).result).toEqual(NOTHING);
	});

	it("looks at ten parents and no more", () => {
		expect(push(commits(12, 10), "none").result.base).toBe("c10");
		expect(push(commits(12, 11), "none").result).toEqual(NOTHING);
	});

	it.each([
		["a pull request", { event: "pull_request" }],
		["a push to another branch", { ref: "refs/heads/feat/v0.1-foundation" }],
		["a job that does not ask for it", { parents: false }],
	])("does not apply to %s", (_, over) => {
		expect(push(commits(3, 1), "none", over).planned).toEqual([]);
	});

	it("runs everything when the selector fails", () => {
		const plan = () => {
			throw new Error("selector failed");
		};
		expect(push(commits(3, 1), "none", { plan }).result).toEqual(NOTHING);
	});
});

describe("the decision of verify", () => {
	const none = { check: false, unit: false, gitInstall: false, next: false, e2e: false };
	const all = { check: true, unit: true, gitInstall: true, next: true, e2e: true };
	const ran = { gitInstall: true, next: false };
	const evidence = { full: { runId: 1, gitInstall: true, next: true }, base: null };
	const decision = (over: Json = {}) =>
		decide({ event: "push", mode: "full", found: NOTHING, reused: none, ran, pinned: true, ...over });

	it("writes what really ran after a complete full run", () => {
		expect(decision()).toEqual({ problems: [], evidence: ran });
	});

	it("passes a run that reused confirmed evidence and writes nothing", () => {
		expect(decision({ found: evidence, reused: all, mode: "" })).toEqual({ problems: [], evidence: null });
	});

	it.each(["check", "unit", "gitInstall", "next"])("writes nothing when %s reused evidence", (job) => {
		const result = decision({ found: evidence, reused: { ...none, [job]: true } });
		expect(result).toEqual({ problems: [], evidence: null });
	});

	it.each(["check", "unit", "gitInstall", "next", "e2e"])("fails when %s reused what verify cannot see", (job) => {
		expect(decision({ reused: { ...none, [job]: true } }).problems).not.toEqual([]);
	});

	it("fails disagreeing shards without its own evidence", () => {
		// Some shards reused: the job output says reused, and the mode comes from the shards that ran.
		expect(decision({ reused: { ...none, e2e: true } }).problems).toEqual([
			"A job reused evidence that verify cannot confirm.",
		]);
	});

	it.each([
		["gitInstall", "git-install"],
		["next", "check:next"],
	])("fails when %s reused a check that the evidence does not include", (job, check) => {
		const found = { full: { runId: 1, gitInstall: false, next: false }, base: null };
		const result = decision({ found, reused: { ...none, [job]: true } });
		expect(result.problems).toEqual([`The evidence does not include ${check}.`]);
	});

	it.each(["push", "schedule", "workflow_dispatch"])("accepts none on %s only with the parent rule", (event) => {
		expect(decision({ event, mode: "none" }).problems).not.toEqual([]);
		const parent = { full: null, base: "c1" };
		expect(decision({ event, mode: "none", found: parent })).toEqual({ problems: [], evidence: null });
	});

	it.each(["selected", "none"])("passes a %s pull request and writes nothing", (mode) => {
		expect(decision({ event: "pull_request", mode })).toEqual({ problems: [], evidence: null });
	});

	it.each(["", "partial"])("fails the plan mode %j", (mode) => {
		expect(decision({ mode }).problems).not.toEqual([]);
	});

	it("writes nothing when the jobs did not test one fixed commit", () => {
		expect(decision({ pinned: false }).evidence).toBeNull();
	});
});

describe("the command line", () => {
	const script = resolve("scripts/ci-evidence.mjs");

	function fixture(gh: string, body: (dir: string, env: NodeJS.ProcessEnv, git: (...args: string[]) => string) => void) {
		const dir = mkdtempSync(join(tmpdir(), "ci-evidence-test-"));
		try {
			const origin = join(dir, "origin");
			mkdirSync(join(origin, "scripts"), { recursive: true });
			const git = (...args: string[]) =>
				execFileSync("git", ["-c", "user.name=CI Test", "-c", "user.email=ci@example.test", ...args], {
					cwd: origin,
					encoding: "utf8",
				}).trim();
			git("init", "-b", "main");
			// A stand-in for the selector: the test of its rules is elsewhere.
			writeFileSync(join(origin, "scripts/e2e-select.mjs"), 'console.log(JSON.stringify({ mode: "none" }));\n');
			git("add", ".");
			git("-c", "commit.gpgsign=false", "commit", "-m", "Tested");
			writeFileSync(join(origin, "README.md"), "Docs\n");
			git("add", ".");
			git("-c", "commit.gpgsign=false", "commit", "-m", "Docs");
			const bin = join(dir, "bin");
			mkdirSync(bin);
			writeFileSync(join(bin, "gh"), gh, { mode: 0o755 });
			body(
				dir,
				{
					...process.env,
					PATH: `${bin}:${process.env.PATH}`,
					GITHUB_REPOSITORY: REPO,
					GITHUB_EVENT_NAME: "push",
					GITHUB_REF: "refs/heads/main",
					GITHUB_RUN_ID: "5",
					GITHUB_OUTPUT: join(dir, "output"),
					GITHUB_STEP_SUMMARY: join(dir, "summary"),
					FIXTURE: dir,
				},
				git,
			);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	}

	// Answers for the artifacts in $FIXTURE, like `gh api` and `gh run download`.
	const fakeGh = `#!/bin/sh
if [ "$1" = run ]; then
	while [ "$1" != --dir ]; do shift; done
	cp "$FIXTURE/content.json" "$2/ci-evidence.json"
	exit
fi
case "$2" in
	*artifacts?name=*)
		name=\${2#*name=}
		name=\${name%%&*}
		cat "$FIXTURE/$name.json" 2>/dev/null || echo '{"artifacts":[]}'
		;;
	*) cat "$FIXTURE/run.json" ;;
esac
`;

	function prove(dir: string, tree: string) {
		const name = `ci-evidence-${tree}`;
		writeFileSync(join(dir, `${name}.json`), JSON.stringify({ artifacts: [artifact(1, { name })] }));
		writeFileSync(join(dir, "run.json"), JSON.stringify(run(1, { head_commit: { tree_id: tree } })));
		writeFileSync(join(dir, "content.json"), JSON.stringify(content(1, { tree, next: false })));
	}

	const runScript = (cwd: string, env: NodeJS.ProcessEnv, ...args: string[]) =>
		spawnSync(process.execPath, [script, ...(args.length ? args : ["find"])], { cwd, env, encoding: "utf8" });
	const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");

	it("writes outputs for evidence of the checked-out tree", () => {
		fixture(fakeGh, (dir, env, git) => {
			prove(dir, git("rev-parse", "HEAD^{tree}"));
			expect(runScript(join(dir, "origin"), env).status).toBe(0);
			expect(read(env.GITHUB_OUTPUT!)).toBe("found=true\ngit_install=true\nnext=false\n");
		});
	});

	it("fetches the parents of a shallow checkout for the parent rule", () => {
		fixture(fakeGh, (dir, env, git) => {
			const parent = git("rev-parse", "HEAD~1");
			prove(dir, git("rev-parse", "HEAD~1^{tree}"));
			const clone = join(dir, "clone");
			execFileSync("git", ["clone", "--depth=1", `file://${join(dir, "origin")}`, clone], { stdio: "ignore" });
			expect(runScript(clone, env).status).toBe(0);
			expect(read(env.GITHUB_OUTPUT!)).toBe("");
			expect(runScript(clone, env, "find", "--parents").status).toBe(0);
			expect(read(env.GITHUB_OUTPUT!)).toBe(`base=${parent}\n`);
		});
	});

	it.each([
		["does not answer in time", "#!/bin/sh\nexec sleep 30\n"],
		["fails", "#!/bin/sh\necho 'HTTP 502' >&2\nexit 1\n"],
		["answers with no JSON", "#!/bin/sh\necho '<html>'\n"],
	])("finds nothing and exits 0 when GitHub %s", (_, gh) => {
		fixture(gh, (dir, env) => {
			const started = Date.now();
			const result = runScript(join(dir, "origin"), { ...env, EVIDENCE_LIMIT_MS: "1500" });
			expect(result.status).toBe(0);
			expect(Date.now() - started).toBeLessThan(10_000);
			expect(read(env.GITHUB_OUTPUT!)).toBe("");
		});
	});

	it("writes the evidence file in verify and fails a reuse that it cannot confirm", () => {
		fixture(fakeGh, (dir, env, git) => {
			const cwd = join(dir, "origin");
			const full = { ...env, MODE: "full", RAN_GIT_INSTALL: "true", RAN_NEXT: "false" };
			expect(runScript(cwd, full, "verify").status).toBe(0);
			const tree = git("rev-parse", "HEAD^{tree}");
			expect(JSON.parse(read(join(cwd, "ci-evidence.json")))).toEqual({
				tree,
				commit: git("rev-parse", "HEAD"),
				runId: 5,
				gitInstall: true,
				next: false,
			});
			expect(read(env.GITHUB_OUTPUT!)).toBe(`tree=${tree}\n`);
			rmSync(join(cwd, "ci-evidence.json"));
			const reused = runScript(cwd, { ...full, REUSED_CHECK: "true" }, "verify");
			expect(reused.status).toBe(1);
			expect(reused.stdout).toContain("::error::A job reused evidence that verify cannot confirm.");
			expect(existsSync(join(cwd, "ci-evidence.json"))).toBe(false);
		});
	});

	it("names the run that proved the tree in the summary", () => {
		fixture(fakeGh, (dir, env, git) => {
			prove(dir, git("rev-parse", "HEAD^{tree}"));
			expect(runScript(join(dir, "origin"), { ...env, REUSED_E2E: "true" }, "verify").status).toBe(0);
			expect(read(env.GITHUB_STEP_SUMMARY!)).toContain(
				`[run 1](https://github.com/${REPO}/actions/runs/1) passed every check on this tree.`,
			);
		});
	});
});
