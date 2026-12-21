---
id: 005
title: Acceptance and milestone close
milestone: v0.20-3d-squadmates
category: accept
priority: high
files: ["PLAN.md", "dev/milestones.json", "dev/milestones/v0.20-3d-squadmates/**"]
---

Verify full 14-job CI on the milestone PR into `main`, merge with DCO sign-off, and close `v0.20-3d-squadmates`.

## Outcome (recorded by Fable on 2026-12-21)
- PR #318 merged to `main` on 2026-12-15 as c6ddc7b0. The preview was deployed from that commit (Cloudflare version d9431438).
- CI run 49621376356 passed on the merged head e27e54f1 at its second attempt. The first attempt failed in one e2e job at the browser install step: `apt-get update` got a 403 from `packages.microsoft.com`. No test failed. PR #322 removes that cause.
- Codex reviewed b0308723 and had no findings. One later commit (e27e54f1: offscreen 3D renders wait, 12 ms frame budget) merged without a Codex review. Fable reviewed it on 2026-12-21 and found no defect.
- Process: the task branches went into the milestone branch without task PRs. The `no-mistakes` gate ran for tasks 002 and 003 only.
- The temporary worktrees and branches were removed on 2026-12-21.
