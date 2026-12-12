---
id: 009
title: Correct the pnpm and RecordTable width notes from the second fresh-agent check
milestone: v0.17-ux-upgrade
category: docs
priority: medium
files: ["README.md", "apps/preview/src/copy/**", "apps/preview/scripts/site-markdown.ts", "apps/preview/src/routes/-get-started.test.ts", "e2e/get-started.spec.ts", ".agents/skills/tensquads-ui/SKILL.md", "packages/ui/src/react/RecordTable/RecordTable.md", "llms.txt"]
---

Opus adds this task during 007. The second fresh-agent check (D61) built the edit-a-price screen with no blocking gaps and no source reads. It found two wrong or missing notes.

## Acceptance criteria
- [ ] pnpm. Two fresh agents on pnpm 10.29 and Opus on pnpm 10.34.9 saw the Git install work with the package name `@tensquads/ui`, or with no allowlist at all. README Install, Get started (page, agent instructions and Markdown twin, English and Arabic) and the tensquads-ui skill say: if pnpm 10 reports `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`, add the entry that the error suggests (for example `@tensquads/ui`) to `onlyBuiltDependencies` in the app's `pnpm-workspace.yaml`, then retry. Remove the claim that the package name alone does not approve the build.
- [ ] RecordTable width. `RecordTable.md` states that `RecordColumn.width` is a number of pixels (for example `width: 180`), and the agent-column default reads as `310` pixels, not the string `310px`. `llms.txt` matches (`pnpm run docs`).
- [ ] Tests that check the setup copy still pass. `pnpm run check` passes.

## Out of scope
Anything else. The `/llms.txt` links on a preview host point to the production site by design.
