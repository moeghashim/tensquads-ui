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
- [x] Both motions match the comp on a local build of the milestone branch: play the live Market run and the change to the Website stage, in English and Arabic, in light and dark.
- [x] Reduced motion: nothing travels and nothing scales; every final state is correct.
- [x] At 390 px the rail is a status strip, no copy travels, and the stat tiles land with the findings.
- [x] Going back to an earlier stage plays the handoff backwards. A fast double change leaves no element out of place.
- [x] The public API did not change: the exports of `@tensquads/ui/react` and `@tensquads/ui/openui` are the same as on `main` before the milestone.
- [x] `pnpm run verify` passes in CI on the milestone PR. Codex has completed on its head.
- [x] The milestone is merged to `main` and the preview is deployed to https://tensquads-ui-preview.moe-678.workers.dev (D72). The two motions play on the live preview.
- [x] Moe has seen the motion on the preview. Moe, 2026-12-22, about the live onboarding with v0.24 and v0.25: "Yes" (see `../v0.25-one-continuous-flow/005-accept.md`).
- [x] `dev/milestones.json` marks v0.24-status-motion done, and the handoff note below is up to date.

## Outcome (recorded by Fable on 2026-12-21)
- Plan PR #337 merged to `main` as 65e2fbfd. It added D73, the task files and the comp.
- Task PRs merged into `v0.24-status-motion`: #338 (003 travelling finding) and #339 (002 stage handoff). Each passed the `no-mistakes` gate and 22 of 22 GitHub checks on its head. Codex completed on each head.
- Milestone PR #340 merged to `main` as 7f2c17d6 with 22 of 22 checks and a Codex review with no findings on its head (5a4dcf75). The tree of the merge is the tree of that head.
- The gallery was deployed from `main` 7f2c17d6 (Cloudflare version 7eb84ab6). Both motions play on the live site.
- The decisions from the task gates are in `dev/open-questions.md` Q9. D73 has a sentence that makes two points exact.
- Ideas 1, 4 and 5 of D70 are not built. `ActivityFeed.animated` still waits for Moe ("I will decide later", 2026-12-21).
- Closed on 2026-12-22 after Moe's answer.

## Acceptance check (2026-12-21)
The check ran on the production build of the preview at the milestone head (5a4dcf75). A script recorded each run as a video and logged the page events. The orchestrator viewed the frames.

- English, light, 1440 px. The live Market run shows four findings. Each copy is added before its tile lands, and each tile lands about 810 ms after its copy starts. At most one copy is in the page at a time. The copy is hidden from assistive technology and is inert. The handoff to the Website stage takes about 910 ms and the handoff back takes about 570 ms.
- Arabic, dark, 1440 px. The same events at the same times. The portraits and the finding travel on the mirrored side.
- Frames of the handoff, forward and back. The squadmate that finished travels to its row. The next squadmate travels into the "Now" card. Both are fully visible for the whole path and are painted above the rows. The new work view rises in after the portrait arrives.
- Frames of the finding. The copy leaves the panel, crosses to the stat tile, and the number shows with the success-colour edge. This matches `comp/finding-steps.jpg`.
- Reduced motion, 1440 px. The template shows the finished state. The handoff is one fade of about 150 ms. No copy is added.
- 390 px. The rail is the status strip. The handoff attribute is set and cleared within 1 ms, so nothing travels. No copy is added, and each tile lands with its finding.
- `/components/BuildStatus`, "Stage handoff" example. One change, a second change 180 ms into the first, two fast changes back, and a run to the last stage. After each: no handoff attribute, no running animation, and every row portrait inside its row.
- Every run: no horizontal overflow, no copy left in the page, no handoff attribute left, and no console error.
- Public API. `git diff` from `main` before the milestone to the milestone head shows no change in `packages/ui/package.json`, `pnpm-lock.yaml`, `packages/ui/src/react/index.ts`, `packages/ui/src/openui/`, the tokens, `design/` or `llms.txt`. The handoff class in `BuildStatus.tsx` is not exported.
- Live site, after the deploy. The same script ran on the gallery in English light and in Arabic dark, and on the "Stage handoff" example. The events are the same as on the local build.

## Differences from the plan (accepted)
`dev/open-questions.md` Q9 has the reasons.

1. The "Done" and "Next" headings glide with their rows. The task said that rows glide.
2. The handoff plays only when one running stage gives way to a different running stage.
3. The template reads the `.ts-stat-tile__value` class for the place of the number. `StatTile` has no slot for its number.
4. With reduced motion the template shows no fade of its own on a stat tile. `RollingDigits` already fades the number.
5. A stat tile can land one travel later than its finding. The browser test for "reach done together" now allows this.

## Small follow-ups (not built)
- `RollingDigits`: give the host a documented way to stop the fade from playing again. The template now sets the library variable `--motion-rolling-fade-animation` on a tile that has landed.
- `StatTile`: add a `data-slot` for the number. Then the template can stop reading `.ts-stat-tile__value`.
- `SearchActivity`: the copy of a finding needs a dark-theme value for `--search-activity-success-text` in the template, because the copy is outside the component. A public helper for the travel would remove this (D73 asks for a task when a second screen needs the travel).

## Handoff note for the website thread (not sent)

Send this only when Moe asks.

- Pin `@tensquads/ui` to `main` 7f2c17d6 or later. The stage handoff is inside `BuildStatus` and needs no code change on the website.
- The handoff plays when one running stage gives way to a different running stage. Keep one stage in the `running` state through each change.
- Do not put a `key` that changes with the stage on `BuildStatus`. A component that mounts again plays no handoff.
- The travelling finding is template code. Copy `templates/onboarding/finding-travel.ts` and its CSS in `onboarding.css` if the interview page wants it; `templates/onboarding/README.md` says how a finding is related to its stat tile.
- The travel needs the finding chips of `SearchActivity` and the stat tiles in the same page, with finding `i` for tile `i`. `useFindingTravel` returns `held`: tile `i` shows "—" while `held` has `i`.
- With reduced motion, at 960 px and below, or when the chip or the tile is out of view, nothing travels and the number lands at once.
