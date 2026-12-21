---
id: 002
title: Acceptance and milestone close
milestone: v0.22-onboarding-studio-split
category: accept
priority: high
files: ["PLAN.md", "dev/milestones.json", "dev/milestones/v0.22-onboarding-studio-split/**"]
---

Verify the full CI plan on the milestone PR into `main`, merge it, deploy the preview, tell the website thread and close `v0.22-onboarding-studio-split`. Fable wrote this file on 2026-12-21 as a record.

## Outcome (recorded by Fable on 2026-12-21)
- PR #320 merged to `main` on 2026-12-18 as f1eb67f6. The preview was deployed from that commit (Cloudflare version 376d4e2f).
- CI run 50372496924 passed on the merged head 2749501a at its first attempt.
- Codex reviewed 3c84e279 and had one P2 finding: a standalone `MenuKiosk` had no query container. 2749501a added `container-type: inline-size` to `.ob-kiosk`. That commit merged without a Codex review. Fable reviewed it on 2026-12-21 and found no defect.
- The website thread adopted v0.22 on `/interview` (website 268d221) and reported it live on tensquads.com.
- Process: task 001 went into the milestone branch without a task PR and without a `no-mistakes` run. CI ran the full plan on the PR.
- The temporary worktree and branch were removed on 2026-12-21.
