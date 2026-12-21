---
id: 007
title: Acceptance and milestone close
milestone: v0.19-motion-craft
category: accept
priority: high
files: ["PLAN.md", "dev/milestones.json", "dev/milestones/v0.19-motion-craft/**"]
---

Verify the full `v0.19-motion-craft` milestone in CI, merge into `main`, redeploy the preview site, mark `v0.19-motion-craft` done in `dev/milestones.json`, and remove temporary worktrees and branches.

## Outcome (recorded by Fable on 2026-12-21)
- PR #317 merged to `main` on 2026-12-13 as 8232f51f. The preview was deployed from c6ddc7b0 together with v0.20.
- CI run 49153218033 passed on the merged head c36e7f17 at its second attempt. The first attempt failed in one e2e job at the browser install step (`apt-get: Input/output error` on the runner). No test failed.
- Codex reviewed bb6d080e and had no findings. Two later commits (06489ab3 and c36e7f17, test and Markdown heading fixes) merged without a Codex review. Fable reviewed them on 2026-12-21 and found no defect.
- Process: the task branches went into the milestone branch without task PRs. The `no-mistakes` gate ran for tasks 005 and 006 only.
- The temporary worktrees and branches were removed on 2026-12-21.
