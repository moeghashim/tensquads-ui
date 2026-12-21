---
id: 002
title: BuildStatus stage handoff
milestone: v0.24-status-motion
category: component
priority: high
files: ["packages/ui/src/react/BuildStatus/**", "packages/ui/src/styles/build-status.css", "apps/preview/src/components/build-status-preview.tsx", "apps/preview/src/copy/**", "e2e/build-status.spec.ts", "DESIGN.md", ".agents/skills/tensquads-ui/**", "llms.txt"]
---

PLAN.md D73 "Handoff". The spec is `comp/handoff-slow.mp4`, `comp/handoff-steps.jpg` and the table "Stage handoff" in `comp/README.md`.

Today, when the running stage changes, the "Now" card and the two lists change in one step. The owner does not see who finished and who starts. This task adds the handoff motion inside `BuildStatus`. The public API does not change.

## What moves

The handoff plays when the `id` of the running stage is different from the one in the render before, after the first render.

1. The portrait of the stage that was running travels from the "Now" card to the portrait place of the row it now has ("Done" when it moved forward, "Next" when the owner went back). It changes size on the way (44 px to 30 px).
2. The portrait of the new running stage travels from the portrait place of the row it had into the "Now" card (30 px to 44 px).
3. Rows that stay glide to their new places.
4. The text of the row that is new rises in after its portrait is on the way. A row that is new in "Done" shows a light success tint that fades once.
5. The scene and the footer of the new stage rise in when the portrait arrives.

## Acceptance criteria

### Motion
- [ ] A change of the running stage plays the five steps above, as in the comp. Use the internal layout helper (`packages/ui/src/react/internal/motion/layout.ts`, D36) for the portraits and the rows. Do not add a second way to move elements. Use the tokens in `comp/README.md`.
- [ ] Each travelling portrait is fully visible for its whole path. Nothing clips it. It is painted above the scene, the rows and the other portrait's start place.
- [ ] The motion runs for a change in either direction (forward to the next stage, back to an earlier stage) and for a jump over more than one stage. In a jump, each portrait that has an old place and a new place travels; a portrait with no old place fades in.
- [ ] Nothing travels on the first render, on a render that only changes `title`, `status`, `progress`, `children` or `footer`, or when every stage becomes done (the last stage stays in the "Now" card).
- [ ] A second change during a travel starts from where the elements are at that moment. Nothing jumps, and no element is left with a transform or a hidden state.
- [ ] A stage with no `agent` has no portrait and nothing travels for it. The rows and the scene still move as above.
- [ ] Reduced motion: nothing travels and nothing scales. The elements show at their final places with one fade. The preference is read after hydration, and a change of the preference during a travel ends the travel at the final state.
- [ ] Only the squadmate in the "Now" card can act out its state (D33). A portrait that travels does not start a second performer: the squadmate in a row stays still.
- [ ] The layout is the same after the motion as it is today. The panel does not change size during the motion, and no scroll bar appears, at an inline size from 310 px to 410 px and at a 390 px viewport.
- [ ] The motion mirrors in RTL with no extra code path.

### Accessibility
- [ ] The live region says the same words at the same moments as today. The handoff adds no announcement.
- [ ] The DOM order, the roles and the accessible names do not change. During the motion every stage is in the accessibility tree exactly once in each place it has today.

### Preview, docs and tests
- [ ] The `BuildStatus` preview page gets one example that plays the handoff: a panel with a "Next stage" and a "Previous stage" button outside the panel. The buttons are part of the example, not of the component. Add the English and Arabic copy.
- [ ] `BuildStatus.md` documents the handoff under motion and reduced motion. DESIGN.md §5 "Motion" gets one row for the handoff recipe (use it for, avoid it for). `llms.txt` is rebuilt with `pnpm run docs`. Update `.agents/skills/tensquads-ui/` only if it describes the motion of the panel.
- [ ] Unit tests cover: no motion on the first render; a forward change, a backward change and a change to "every stage done"; reduced motion; a stage with no `agent`. Follow the way the other tests of the layout helper check motion (see `packages/ui/src/react/internal/motion/engine.test.tsx`).
- [ ] `e2e/build-status.spec.ts` gets one test on the new example: after "Next stage" the panel shows the new step text, the new title, the new "Done" row, and no animation is running at the end (wait for settled animations, not for a time). Do not assert positions, sizes or colours.
- [ ] `pnpm run check`, `pnpm run check:preview`, `e2e/build-status.spec.ts`, `e2e/onboarding.spec.ts`, the component docs spec for `/components/BuildStatus` and the smoke specs for `/components/BuildStatus` and `/templates/onboarding` pass. Report each command and its exit code.
- [ ] Record one short video or a sheet of frames of the handoff in English and in Arabic, in light and dark, and with reduced motion. Put the files outside the repository and give the paths in the report.

## Out of scope
- No new prop, export or token. No change to `SearchActivity`, `SiteBuildMap` or the template.
- No 3D squadmate in the "Now" card.
