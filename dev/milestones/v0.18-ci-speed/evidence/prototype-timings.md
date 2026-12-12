# Local measurements and replay

Detached 1680ff00 in .worktrees/ci-speed. Commands run from that worktree with MISE_TRUSTED_CONFIG_PATHS="$PWD/mise.toml", PREVIEW_PORT=5320 and PLAYWRIGHT_HTML_OPEN=never. Repository commands used mise exec -- pnpm. A fresh install means empty node_modules with a populated pnpm store. No store purge. The experiment did not use a gate CLI. No workflow was triggered. Times from zsh time and Playwright JSON. A single machine is not representative of GitHub runners.

## Repartitioning

The patch adds an experimental planTestShards export to scripts/e2e-shards.mjs. It reuses assignShards after inventory discovery. No workflow is wired to it. From the worktree, set C to the containing scratchpad folder, then run:

```sh
mise exec -- pnpm exec playwright test --list --reporter=json > "$C/list.json"
mise exec -- node "$C/replay.mjs" > "$C/replay.txt"
python3 "$C/verify.py" > "$C/verify.log"
```

The full list took about 1.7 s including pnpm startup. The model and actual partition share the existing longest-first assignment algorithm. The script reads four JSON reports per run (task, milestone, reports and failure folders). A 14-way plan plus historical replay costs milliseconds. The test runner collected each shard locally with --list --reporter=json --grep and checked exact IDs, all 14 commands exit 0. Counts were 61, 62, 61, 61, 62, 64, 64, 63, 64, 64, 64, 64, 63, 64. All 881 matched. The initial --test-list approach collected 53 of 61 on the first shard because test.location.file points at helpers/locale-theme-smoke.ts. Discard it. The replacement uses escaped titles and a checked inventory. This is a prototype. It needs the production guards in proposal.md.

|Measured workload|Actual PW step max|4 balanced|8 balanced|14 balanced|20 balanced|32 balanced|
|---|---:|---:|---:|---:|---:|---:|
|task 48996337429|420|341|177|108|81|61|
|milestone 49000639378|330|307|172|99|68|47|
|main 49001552461|390|291|152|87|61|46|

Balanced columns are simulated test seconds only, two workers greedily taking the next discovered test per job. Weights come from task for milestone/main and milestone for task. Fixed measured costs ignore contention, new browser instances and queue variation. File-only model.py trained on task puts 14-way milestone/main at 133/100 s even with perfect two-worker division inside a file. The test approach avoids the longest-file limit. Actual job execution and concurrency on GitHub remain unverified. The 86 s overhead used in replay.txt is a planning allowance. It combines about 70 s outside the Playwright step, about 8 s startup/reporting and 8 s dispatch/verify. It can be higher. On main the critical job alone spent 86 s outside Playwright. Budget an additional 5–10 s for discovery, ID verification and report comparison.

## Gate lint and setup

The initial fresh install plus check took 3.948 + 36.322 s. CI=true warm install plus check on the prototype took 2.330 + 34.586 s. These small differences are not a speedup claim. Replacing only the proven duplicate portion after successful test with the unique check:next command would take 2.330 + 11.030 = 13.36 s instead of 36.92 s warm. The 23.56 s saving excludes attestation overhead. Both commands built the real Next consumer. No check result was cached. The gate was not modified. See bench.zsh for isolated commands.

## Smoke measurements

CI=true DEBUG=pw:webserver PREVIEW_PREBUILT=1 with `mise exec -- pnpm exec playwright test e2e/locale-theme-smoke-1.spec.ts` used the same fresh Vite build for this experiment, with a new Wrangler process per run. The first baseline before the diff took 27.026 s including 4.051 s server startup. 19 tests passed (18 routes plus coverage), 144 images, 3,853 asset requests including 2,924 HTTP 304s. The later comparisons use bench.zsh. The headers arm added only a temporary /assets/* rule to the generated client directory and removed it. It never changed deployed headers. The gate arm sets GATE_ASSERTIONS_ONLY=1 and skips only the image capture/write/attach operations outside GitHub Actions. All font, scaling, animation, viewport, axe and overflow assertions remain in the helper. Removing the screenshot call can affect animation completion and timing, so validate equivalent downstream behavior before adoption.

|Arm|Wall s|Server s|Summed test s|Asset requests|304|PNG attachments|
|---|---:|---:|---:|---:|---:|---:|
|Control|24.323|2.045|94.55|3854|2925|144|
|Temporary immutable assets|21.192|1.059|85.43|929|0|144|
|Gate capture off|20.490|1.072|82.67|3851|2922|0|
|Control again|23.767|1.122|98.04|3855|2926|144|

Each arm passed 19/19, exit 0. See smoke.txt and the matching logs/JSON. Against the controls' mean 96.29 worker seconds the reductions are 11.3% and 14.1%. Subtracting server startup gives about 2.35 and 3.05 s elapsed saved respectively on this slice. These independent arms cannot be added without a factorial test. Single observations do not establish statistical significance. The original full run failed one unrelated onboarding assertion and is not evidence of a green rollout.

The diff contains two experimental changes. The temporary header is reproduced by bench.zsh and was removed after measurement. git diff --check and pnpm exec biome check scripts/e2e-shards.mjs e2e/helpers/preview.ts exited 0. Port 5320 had no remaining listener. No commit or push. No approval gate or CI execution.
