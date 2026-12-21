---
id: 004
title: Accept the status motion milestone
milestone: v0.24-status-motion
category: acceptance
priority: high
files: ["PLAN.md", "dev/**"]
---

The orchestrator runs this after 002 and 003 merge into `v0.24-status-motion`.

## Acceptance criteria
- [ ] Both motions match the comp on a local build of the milestone branch: play the live Market run and the change to the Website stage, in English and Arabic, in light and dark.
- [ ] Reduced motion: nothing travels and nothing scales; every final state is correct.
- [ ] At 390 px the rail is a status strip, no copy travels, and the stat tiles land with the findings.
- [ ] Going back to an earlier stage plays the handoff backwards. A fast double change leaves no element out of place.
- [ ] The public API did not change: the exports of `@tensquads/ui/react` and `@tensquads/ui/openui` are the same as on `main` before the milestone.
- [ ] `pnpm run verify` passes in CI on the milestone PR. Codex has completed on its head.
- [ ] The milestone is merged to `main` and the preview is deployed to https://tensquads-ui-preview.moe-678.workers.dev (D72). The two motions play on the live preview.
- [ ] Moe has seen the motion on the preview. His answer is recorded here.
- [ ] `dev/milestones.json` marks v0.24-status-motion done, and the handoff note below is up to date.

## Handoff note for the website thread (not sent)

Send this only when Moe asks.

- Pin `@tensquads/ui` to the `main` commit of this milestone or later. The stage handoff is inside `BuildStatus` and needs no code change on the website.
- The travelling finding is template code. Copy it from `templates/onboarding` if the interview page wants it; `templates/onboarding/README.md` says how a finding is related to its stat tile.
