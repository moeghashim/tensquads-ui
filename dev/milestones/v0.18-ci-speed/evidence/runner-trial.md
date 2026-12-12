# Task 006 · Adopt native Ubuntu 24.04 for e2e

GPT-6.3 Astra wrote this record. Opus accepted it on 2026-12-12 and merged PR #314. The logs, the downloaded reports and the inspection images (inspect0–3.png) stayed in the builder's scratch folder. Download the artifacts again with the run IDs below.

All three sequential runs passed on 2360b224511cd9ec235d4ddd2fbf8b3ecb103074. Each ran the full 14-shard plan. Times below are seconds.

|Run|Wall|Median setup|Median job|Savings per median job|
|---|---:|---:|---:|---:|
|Container PR 49026713172|217|70|186.5|—|
|Native miss 49027098756|227|65|178|8.5|
|Native hit 49027539023|209|62.5|167.5|19|

The cache hit saved 19 s per median job. The median of the two native job medians was 172.75 s, saving 13.75 s. Pooling all 28 native jobs gives 171.5 s, saving 15 s. Even the cold median beat the container. These meet the per-job rule. Individual shards varied. The cold workflow took 10 s longer overall and the warm workflow saved 8 s. One run per condition gives limited evidence for whole-workflow gains. The native cold run also missed the pnpm store on all 14 jobs. The container and warm runs had 14 store hits each. Playwright execution time also varied, so only part of the gain came from setup.

Wall runs from GitHub workflow creation through verify completion. The respective UTC intervals on December 12 were 21:10:44–21:14:21, 21:14:36–21:18:23 and 21:18:56–21:22:25. First job start through last job completion was 215, 223 and 206 s. The preliminary native wall figures were 2 s shorter than creation through verify.

## Equivalence

- All 42 manifests identify the trial commit. The inventory and plan digests match across runs. All three local replays of the full inventory verification passed.
- Each run passed 881 tests once each with matching IDs, titles, files and assignments. Zero failures, skips or retries. The 1,152 PNG names match per shard. comparison.json records the common inventory.
- The 144 route tests each assert empty axe violations for four locale and theme combinations. All 576 assertions passed per run. This compares asserted results. The artifacts do not contain raw axe reports.
- I visually reviewed Arabic screenshots side by side in container, miss, hit order. inspect0.png shows Typography at 390 px light, inspect1.png shows the store dashboard at 1440 px dark, inspect2.png shows Get started at 390 px dark and inspect3.png shows Button at 1440 px light. Letter joining, weights, line wrapping, mixed Latin text, Arabic numerals and RTL alignment matched in the inspected regions. No pixel comparisons or baselines.
- All 14 cold logs report a Chromium cache miss and download both Chromium and headless shell. All 14 warm logs report restoration from the identical key with no Chrome download. The key includes ubuntu24 image 20261129.29.1, X64, Node 26.13.1, pnpm 10.34.9, Playwright 1.64.1, revision 1248 and the lockfile hash. Both paths run the pinned installer with --with-deps for libraries and fonts. The version test checks the exact package pin against the installed package and workspace CLI.

|Shard|Passed in each run|PNGs in each run|
|---|---:|---:|
|1|61|88|
|2|62|56|
|3|63|72|
|4|63|72|
|5|63|88|
|6|62|80|
|7|63|72|
|8|63|104|
|9|63|88|
|10|63|88|
|11|63|96|
|12|64|64|
|13|65|80|
|14|63|104|

## Per-job timing

Setup spans job start to Playwright test step start, including checkout, selector, tool setup and preview build. Job includes uploads and cleanup. Init measures container initialization, Store measures the pnpm cache action, pnpm measures frozen install, Pin identifies Chromium, Restore measures browser cache lookup or restore, Install includes apt and any missing downloads, Plan measures full test scheduling and Cache post measures the browser cache post step. Zero means absent or below timestamp precision. Each column has its own median.

### Container · 49026713172

|Shard|Init|Store|pnpm|Pin|Restore|Install incl. apt|Plan|Build|Setup|Playwright|Cache post|Job|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|26|4|10|0|0|0|7|11|72|109|0|189|
|2|27|5|9|0|0|0|7|12|70|108|0|187|
|3|38|4|12|0|0|0|6|11|80|105|0|194|
|4|33|3|10|0|0|0|4|9|69|81|0|159|
|5|21|2|8|0|0|0|5|8|59|79|0|143|
|6|36|5|12|0|0|0|6|10|80|100|0|190|
|7|27|5|9|0|0|0|7|12|71|107|0|186|
|8|32|4|11|0|0|0|4|8|66|79|0|154|
|9|34|4|14|0|0|0|5|11|80|102|0|191|
|10|28|3|10|0|0|0|7|12|69|111|0|187|
|11|22|4|6|0|0|0|5|8|63|82|0|154|
|12|28|3|9|0|0|0|7|13|70|108|0|185|
|13|24|5|7|0|0|0|5|8|65|75|0|149|
|14|27|3|10|0|0|0|7|13|73|114|0|194|
|Median|27.5|4.0|10.0|0.0|0.0|0.0|6.0|11.0|70.0|103.5|0.0|186.5|

### Native miss · 49027098756

|Shard|Init|Store|pnpm|Pin|Restore|Install incl. apt|Plan|Build|Setup|Playwright|Cache post|Job|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|0|0|7|1|0|20|4|8|50|71|3|132|
|2|0|0|10|1|0|23|6|10|61|101|2|173|
|3|0|0|11|0|1|36|6|11|79|106|3|194|
|4|0|0|7|0|1|16|5|7|46|77|2|133|
|5|0|0|8|0|1|44|5|8|87|81|1|180|
|6|0|0|11|1|0|24|7|11|64|112|3|186|
|7|0|0|10|1|0|25|7|12|66|110|2|185|
|8|0|0|10|1|0|28|6|12|68|118|2|195|
|9|0|0|12|0|1|24|7|12|69|116|3|198|
|10|0|0|9|1|0|22|7|11|61|109|2|181|
|11|0|0|8|0|0|22|5|9|53|87|1|148|
|12|0|1|9|0|1|20|5|10|55|86|2|152|
|13|0|1|8|1|0|36|4|9|84|80|2|176|
|14|0|1|7|1|0|35|4|8|77|76|1|164|
|Median|0.0|0.0|9.0|1.0|0.0|24.0|5.5|10.0|65.0|94.0|2.0|178.0|

### Native hit · 49027539023

|Shard|Init|Store|pnpm|Pin|Restore|Install incl. apt|Plan|Build|Setup|Playwright|Cache post|Job|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|0|2|6|1|4|16|5|9|51|81|0|138|
|2|0|2|6|0|2|32|5|8|78|79|0|161|
|3|0|4|8|1|5|13|7|11|62|112|0|182|
|4|0|3|8|1|4|17|8|13|68|122|0|196|
|5|0|4|8|1|4|14|7|12|63|110|0|183|
|6|0|2|7|0|3|16|6|12|57|109|1|172|
|7|0|4|6|0|5|30|5|8|80|80|0|170|
|8|0|4|6|1|8|16|6|10|61|101|0|171|
|9|0|3|5|0|4|11|5|8|43|79|0|127|
|10|0|2|7|0|11|14|5|10|60|90|0|156|
|11|0|1|6|0|3|24|5|9|69|83|0|158|
|12|0|5|6|0|6|23|5|9|76|81|0|165|
|13|0|3|9|0|5|15|7|12|64|110|0|181|
|14|0|2|6|1|3|15|6|9|56|95|0|156|
|Median|0.0|3.0|6.0|0.0|4.0|16.0|5.5|9.5|62.5|92.5|0.0|167.5|

## Phase 2 commands

All repository commands ran under mise with PREVIEW_PORT=5406 and PLAYWRIGHT_HTML_OPEN=never. The local compiler was on PATH.

|Command|Exit|Seconds|
|---|---:|---:|
|gh run view ID --json headSha,createdAt,startedAt,updatedAt,conclusion,jobs,url|0 each|1.33–1.40|
|gh run view ID --log|0 each|15.06–15.98|
|gh run download ID -D RUN_DIR, container / cold / warm|0 each|52.85 / 49.70 / 40.97|
|python3 compare.py|0|0.084|
|node scripts/e2e-shards.mjs --verify-full 14 RUN_DIR/playwright-json-shard-*|0 each|0.076 / 0.092 / 0.087|
|pnpm run check before|0|42.716|
|pnpm exec vitest run --maxWorkers=3 scripts/ci-{workflow,playwright-version}.test.ts|0, 14 passed|2.384|
|tsc -p tsconfig.build.json --noEmit|0|0.992|
|node_modules/.bin/biome check .|0, 3 existing warnings and 1 info|0.244|
|pnpm run check after|0|40.539|

The initial focused run failed in 2.400 s because the test environment supplied a non-file URL. The version test now resolves the package from the repository path. The optional Biome format command ignored both scripts under the existing configuration, so they were formatted manually. No workflow started or push made by the builder.
