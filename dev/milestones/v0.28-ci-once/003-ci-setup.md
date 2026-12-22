---
id: 003
title: CI setup that does not wait for a package mirror
milestone: v0.28-ci-once
category: ci
priority: high
files: [".github/workflows/ci.yml", "scripts/**", "README.md", "package.json"]
---

- [x] **Browser packages.** An e2e job with a cache hit installs the same packages as `playwright install --with-deps chromium` does today (the nine font packages and the upgrades that apt chooses), from cached `.deb` files with `dpkg`, without `apt-get update` and without a download. The fonts and the `fontconfig` files are the same as today. The cache key holds the runner image and its version, the architecture and the Playwright version.
- [x] **Cache miss.** The job installs from apt as today and saves the `.deb` files. A slow mirror cannot hold the job: each attempt has a time limit, and the next attempt uses the next Ubuntu mirror. The package signature check of apt stays on. A set of files that is not complete, or that does not install, counts as a miss. The job fails when no attempt works.
- [x] **Chromium cache key.** The browser does not depend on the lockfile. Remove the lockfile hash from the key; the Playwright version and the browser revision stay in it.
- [x] **Overlap.** In an e2e job the full plan, the preview build and the browser packages do not wait for each other. A failure of one of them fails the job with its output in the log.
- [x] **`check` job.** `render:preview` was added to it and it now takes 110 to 150 s. Overlap it with `check:static`, or make it faster, so that `check` ends before the slowest e2e job. Look at files that two commands write at the same time before you overlap them. All commands still run. There are at most 20 jobs in a run, because the account runs 20 at a time.
- [x] The scripts have unit tests, `scripts/ci-workflow.test.ts` covers the new steps, and README "Browser verification" is right.
