/**
 * A passed full CI run is evidence for its Git tree, so that CI does not test the same tree twice.
 *
 * `find` runs in each job before its setup. It never fails: any doubt or error means that there is no
 * evidence, and everything runs. `verify` looks again by itself, decides if the run passes and, for a
 * complete full run, writes `ci-evidence.json`.
 *
 * Usage: node scripts/ci-evidence.mjs find [--parents] | verify
 * Only the e2e jobs and `verify` use the parent rule. The other jobs do not fetch history.
 * Environment: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_EVENT_NAME, GITHUB_REF, GITHUB_OUTPUT,
 * GITHUB_STEP_SUMMARY, EVIDENCE_LIMIT_MS (for tests). `verify` also reads the results of the other jobs.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FILE = "ci-evidence.json";
const WORKFLOW = ".github/workflows/ci.yml";
const MAX_ARTIFACTS = 10;
const MAX_PARENTS = 10;

/**
 * The evidence for one tree, or null. The API decides which run it is; the artifact only adds which
 * optional checks ran. Several artifacts can have the name (another run, a fork).
 */
export function lookup(api, repo, tree) {
	const name = `ci-evidence-${tree}`;
	for (const artifact of api.artifacts(name).slice(0, MAX_ARTIFACTS)) {
		try {
			const id = artifact.workflow_run.id;
			if (artifact.name !== name || artifact.expired !== false || !Number.isSafeInteger(id)) continue;
			const run = api.run(id);
			const proven =
				run.id === id &&
				run.path === WORKFLOW &&
				run.repository.full_name === repo &&
				run.head_repository.full_name === repo &&
				run.status === "completed" &&
				run.conclusion === "success" &&
				run.head_commit.tree_id === tree;
			if (!proven) continue;
			const content = api.content(id, name);
			if (content.tree !== tree || content.runId !== id) continue;
			if (typeof content.gitInstall !== "boolean" || typeof content.next !== "boolean") continue;
			return { runId: id, gitInstall: content.gitInstall, next: content.next };
		} catch (error) {
			console.log(`One ${name} artifact cannot be checked: ${error.message}`);
		}
	}
	return null;
}

/**
 * What this run can reuse: `full` evidence for its own tree, or, on a push to main with `parents`, the
 * `base` commit since which no browser test is needed. `history` gives the commit and then its first parents.
 */
export function find({ event, ref, repo, history, api, plan, parents = false }) {
	const nothing = { full: null, base: null };
	try {
		if (event !== "push" && event !== "pull_request") return nothing;
		const [head] = history(0);
		if (!/^[0-9a-f]{40}$/.test(head.tree)) return nothing;
		const full = lookup(api, repo, head.tree);
		if (full) return { full, base: null };
		if (!parents || event !== "push" || ref !== "refs/heads/main") return nothing;
		for (const parent of history(MAX_PARENTS).slice(1, MAX_PARENTS + 1)) {
			const evidence = lookup(api, repo, parent.tree);
			// Only the nearest tree with evidence counts.
			if (evidence) {
				return plan(parent.sha) === "none" ? { full: null, base: parent.sha, baseRunId: evidence.runId } : nothing;
			}
		}
	} catch (error) {
		console.log(`No evidence: ${error.message}`);
	}
	return nothing;
}

/**
 * The decision of `verify`, after the needed jobs passed. `reused` names the jobs that skipped a check
 * because of evidence, `ran` the optional checks that ran. A shard that reused evidence leaves no report,
 * so the workflow then skips the inventory check, and this decision needs its own evidence.
 */
export function decide({ event, mode, found, reused, ran, pinned }) {
	const problems = [];
	const anyReused = Object.values(reused).some(Boolean);
	if (anyReused && !found.full) problems.push("A job reused evidence that verify cannot confirm.");
	if (reused.gitInstall && !found.full?.gitInstall) problems.push("The evidence does not include git-install.");
	if (reused.next && !found.full?.next) problems.push("The evidence does not include check:next.");
	if (!reused.e2e) {
		if (!["full", "selected", "none"].includes(mode)) problems.push(`Invalid plan mode: "${mode}".`);
		// Only a pull request can plan `none` by itself. A push needs the parent rule.
		if (mode === "none" && event !== "pull_request" && !found.base) {
			problems.push("No browser test ran, and verify finds no tested parent tree that permits this.");
		}
	}
	// A run that reused anything writes nothing, so that evidence always comes from checks that ran.
	const write = !problems.length && mode === "full" && !anyReused && pinned;
	return { problems, evidence: write ? { gitInstall: ran.gitInstall, next: ran.next } : null };
}

function git(args, timeout) {
	return execFileSync("git", args, { encoding: "utf8", timeout, stdio: ["ignore", "pipe", "inherit"] }).trim();
}

function ghClient(repo, remaining) {
	const gh = (args) =>
		execFileSync("gh", args, {
			encoding: "utf8",
			timeout: remaining(),
			killSignal: "SIGKILL",
			stdio: ["ignore", "pipe", "pipe"],
		});
	return {
		artifacts: (name) =>
			JSON.parse(gh(["api", `repos/${repo}/actions/artifacts?name=${name}&per_page=${MAX_ARTIFACTS}`])).artifacts,
		run: (id) => JSON.parse(gh(["api", `repos/${repo}/actions/runs/${id}`])),
		content(id, name) {
			const dir = mkdtempSync(join(tmpdir(), "ci-evidence-"));
			try {
				gh(["run", "download", String(id), "--repo", repo, "--name", name, "--dir", dir]);
				return JSON.parse(readFileSync(join(dir, FILE), "utf8"));
			} finally {
				rmSync(dir, { recursive: true, force: true });
			}
		},
	};
}

function append(path, lines) {
	if (path && lines.length) appendFileSync(path, `${lines.join("\n")}\n`, "utf8");
}

function main(command, parents) {
	const env = process.env;
	const repo = env.GITHUB_REPOSITORY;
	const deadline = Date.now() + Number(env.EVIDENCE_LIMIT_MS ?? 15_000);
	const remaining = () => {
		const left = deadline - Date.now();
		if (left <= 0) throw new Error("The time limit for evidence passed.");
		return left;
	};
	const found = find({
		event: env.GITHUB_EVENT_NAME,
		ref: env.GITHUB_REF,
		repo,
		api: ghClient(repo, remaining),
		parents,
		history(parents) {
			if (parents) {
				const depth = `--depth=${parents + 1}`;
				git(["fetch", "--no-tags", depth, "--filter=blob:none", "origin", git(["rev-parse", "HEAD"])], remaining());
			}
			return git(["log", "--first-parent", `--max-count=${parents + 1}`, "--format=%H %T"], remaining())
				.split("\n")
				.map((line) => {
					const [sha, tree] = line.split(" ");
					return { sha, tree };
				});
		},
		plan(base) {
			const output = execFileSync("node", ["scripts/e2e-select.mjs", "--base", base], {
				encoding: "utf8",
				timeout: remaining(),
			});
			return JSON.parse(output).mode;
		},
	});

	const link = (id) => `[run ${id}](${env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo}/actions/runs/${id})`;
	const reason = found.full
		? `${link(found.full.runId)} passed every check on this tree.`
		: found.base
			? `${link(found.baseRunId)} passed on ${found.base}. No browser test can see the changes since then.`
			: "No evidence applies to this tree.";
	console.log(reason);

	if (command === "find") {
		// Only true values: a shard of a matrix that writes nothing cannot hide the value of another shard.
		const outputs = [];
		if (found.full) outputs.push("found=true", `git_install=${found.full.gitInstall}`, `next=${found.full.next}`);
		if (found.base) outputs.push(`base=${found.base}`);
		append(env.GITHUB_OUTPUT, outputs);
		return;
	}

	const is = (name) => env[name] === "true";
	const { problems, evidence } = decide({
		event: env.GITHUB_EVENT_NAME,
		mode: env.MODE ?? "",
		found,
		reused: {
			check: is("REUSED_CHECK"),
			unit: is("REUSED_UNIT"),
			gitInstall: is("REUSED_GIT_INSTALL"),
			next: is("REUSED_NEXT"),
			e2e: is("REUSED_E2E"),
		},
		ran: { gitInstall: is("RAN_GIT_INSTALL"), next: is("RAN_NEXT") },
		// A manual run of another branch checks out a branch name, so its jobs can see different commits.
		pinned: env.GITHUB_EVENT_NAME !== "workflow_dispatch" || env.DISPATCH_BRANCH === env.GITHUB_REF_NAME,
	});
	append(env.GITHUB_STEP_SUMMARY, ["### Evidence", "", reason, ...problems.map((problem) => `- ${problem}`)]);
	if (problems.length) {
		for (const problem of problems) console.log(`::error::${problem}`);
		process.exitCode = 1;
		return;
	}
	if (!evidence) return;
	const [commit, tree] = git(["log", "--max-count=1", "--format=%H %T"]).split(" ");
	writeFileSync(FILE, JSON.stringify({ tree, commit, runId: Number(env.GITHUB_RUN_ID), ...evidence }));
	append(env.GITHUB_OUTPUT, [`tree=${tree}`]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [command, option] = process.argv.slice(2);
	if (command !== "find" && command !== "verify") {
		console.error("Usage: node scripts/ci-evidence.mjs find [--parents] | verify");
		process.exit(1);
	}
	main(command, command === "verify" || option === "--parents");
}
