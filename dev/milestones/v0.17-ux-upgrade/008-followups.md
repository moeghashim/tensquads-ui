---
id: 008
title: Fix the follow-ups that the 002–006 gates deferred
milestone: v0.17-ux-upgrade
category: site
priority: high
files: ["apps/preview/src/**", "apps/preview/scripts/site-markdown.ts", "templates/onboarding/**", "templates/workflow-builder/**", "packages/ui/src/react/RecordTable/RecordTable.md", "package.json", "README.md", ".agents/skills/tensquads-ui/SKILL.md", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

Opus adds this task during 007. Each item was found by a gate review or Codex on tasks 002–006 and deferred so those tasks could merge. Read the milestone README shared rules first.

## Acceptance criteria
- [ ] Template preview width (Codex P2 on #302). On `/templates/onboarding`, a switch between native width, Fit and 390 px keeps the running demo: a placed order's receipt, interview answers and selected research gaps stay. Use one running frame for the inline preview across width changes. Expand keeps its own frame. A language, theme or direction change still rebuilds the frame. A stage change still opens that stage.
- [ ] Expand stage sync before load (004). A stage advance inside a freshly opened Expand frame updates the URL even when the frame's document is still loading, so closing Expand opens the inline preview at that stage.
- [ ] Stage guide file name (004). The "Copy stage guide" row names the file that the Code tab and page code card show for that stage.
- [ ] Stage observation scope (004). Only templates with stages (Onboarding, Team board) install the stage observer on their preview frames.
- [ ] Stage guide test (004). The template Markdown test compares each stage's guide with an independent expected value (heading text and first file), so a guide that returns another stage's section fails.
- [ ] Nodes guide on phones (006). On a phone, with the Nodes step list scrolled down, Workflow actions → Guide opens the guide in view and moves focus into it.
- [ ] On this page (pre-existing, 003). On component pages, the "On this page" list marks the section of the current `#fragment` with `aria-current="location"` on the desktop rail and in the phone More menu. Overview is current only when no fragment matches.
- [ ] Commit placeholder (005). When the build has no Git metadata, the Home and Get started Markdown twins show `<commit-sha>` as inline code.
- [ ] Fresh-agent gap: versions (007). A fresh agent's Next.js 15 build failed on `useEffectEvent` (used by DateRangePicker, stable since React 19.2). Opus decision: the root `package.json` peer range for `react` and `react-dom` becomes `>=19.2.0 <20`. Get started (page, agent instructions and Markdown twin), README Requirements and the tensquads-ui skill state React and React DOM 19.2 or newer and Next.js 16 or newer for the App Router.
- [ ] Fresh-agent gap: pnpm (007). Get started (page, agent instructions and Markdown twin) tells pnpm 10 users what to do on `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`, matching the README Install rule (`onlyBuiltDependencies` in the app's `pnpm-workspace.yaml`).
- [ ] Fresh-agent gap: stylesheets (007). The Get started Next.js App Router step names the same stylesheets as "Load the styles" (five, not "four"), in English and Arabic.
- [ ] Fresh-agent gap: RecordTable (007). `RecordTable.md` says that a single click on an editable cell opens its editor, next to the Enter, F2 and typing rules.
- [ ] Specs cover each item. `pnpm run check` and the matching Playwright specs pass.

## Out of scope
Anything else. Report new problems instead of fixing them.
