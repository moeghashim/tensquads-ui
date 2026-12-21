---
id: 003
title: A finding travels from the panel to its number
milestone: v0.24-status-motion
category: template
priority: high
files: ["templates/onboarding/**", "e2e/onboarding.spec.ts"]
---

PLAN.md D73 "Travelling finding". The spec is `comp/finding-slow.mp4`, `comp/finding-steps.jpg` and the table "Travelling finding" in `comp/README.md`.

Today, at the live Market stage, a finding chip pops into the panel and the matching stat tile shows its number at the same moment. The two sides of the screen do not look connected. This task makes a copy of the chip travel from the panel to the stat tile, and the number shows when the copy lands.

This is template code. It uses only public exports of `@tensquads/ui` and the documented `data-slot` names of `SearchActivity` (`search-activity-finding`) and `StatTile` (`stat-tile`). Do not change a library component.

## Acceptance criteria

### Motion
- [ ] At the live Market stage, when finding `i` appears in the panel after the first render, a copy of its chip travels to the place of the number in stat tile `i`, as in the comp. The chip itself stays in the panel.
- [ ] Stat tile `i` shows "—" until the copy lands. Then it shows its number, the number pops once, and the tile shows a success-colour edge that fades once. Use the tokens in `comp/README.md`.
- [ ] The copy looks like the chip in both themes: the same tick, text, colours and size. Decide how to draw it. Do not copy computed styles into inline styles as `comp/mock.js` does.
- [ ] The copy travels from the real place of the chip to the real place of the number, so the motion is correct in Arabic and at every rail width with no extra code path.
- [ ] One copy travels for one finding. A finding that is already there on the first render (for example a reload at a later tick, or the finished research) does not travel.
- [ ] No travel, and the number lands at once as it does today, when: the owner asked for reduced motion; the rail is folded into the status strip (960 px and below); the chip or the tile is not in the viewport; or the Web Animations API is missing. With reduced motion the number fades in and nothing scales.
- [ ] The number never waits on a timer. It lands on the end of the travel. A travel that is cancelled (the stage changes, the owner opens the finished research, the component unmounts, or the motion preference changes) lands the number at once and removes the copy.
- [ ] `ResearchSnapshot` stays the source of truth: `statsLanded[i]` still says when the search is done. The travel can only delay what the tile shows, by the time of one travel. The feed, the progress, the panel status and the "Done" detail do not wait for it.

### Accessibility
- [ ] The copy is hidden from assistive technology, is not focusable, takes no pointer events and is removed when the motion ends. The stat tiles keep `aria-live="off"`. No announcement is added.
- [ ] The page has no horizontal scroll during the travel at 1440 px, 1024 px and 390 px, in LTR and RTL.

### Docs and tests
- [ ] `templates/onboarding/README.md` documents the travel under motion: when it plays, when it does not, and how a host that copies the template relates a finding to its tile.
- [ ] Unit tests (`OnboardingDemo.test.tsx` or a new test file): with no Web Animations API the numbers land with the findings, as the existing test at "landed" checks; with a stubbed animation the number of tile `i` lands only when the travel ends; a cancelled travel lands the number; reduced motion does not start a travel; a finding present on the first render does not travel.
- [ ] `e2e/onboarding.spec.ts` gets one test for the live Market run: when the first finding chip is visible, tile 1 reaches `data-landed="true"`, and at the end no copy is in the DOM. Wait for the attribute and for settled animations, not for a time. Do not assert positions, sizes or colours.
- [ ] `pnpm run check`, `pnpm run check:preview`, `e2e/onboarding.spec.ts`, `e2e/templates.spec.ts` and the smoke specs for `/templates/onboarding` pass. Report each command and its exit code.
- [ ] Record one short video or a sheet of frames of one finding in English and in Arabic, in light and dark, with reduced motion, and at 390 px. Put the files outside the repository and give the paths in the report.

## Out of scope
- No change to `packages/ui/**`. No new public helper (D73). If the template cannot do this with public exports and `data-slot` names, report `BLOCKED` with the question.
- No travel at the Website stage. No change to the handoff (task 002).
