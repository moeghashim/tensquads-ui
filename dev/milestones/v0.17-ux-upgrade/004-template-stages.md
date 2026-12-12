---
id: 004
title: Open a single template stage, and copy its stage guide
milestone: v0.17-ux-upgrade
category: site
priority: high
files: ["apps/preview/src/**", "templates/onboarding/**", "templates/team-board/**", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

PLAN.md D63 upgrades 4 and 5, which amend D50. Comp: `apps/preview/.impeccable/mocks/ux-upgrade/market/`. Evidence: `screenshots/before/templates-onboarding-1440-en-light.png`, `templates-onboarding-390-en-light.png`, `templates-team-board-390-en-light.png`. Starts after 002 merges; uses its index.

## Acceptance criteria

### Stages
- [ ] `/templates/onboarding?stage=<id>` opens that stage, with IDs from `OnboardingStageId` (`idea`, `market`, `website`, `menu`, `launch`). `market` opens with Machu's completed sample report. The template already has `initialStage`; use it, and keep the full interview reachable from `idea`.
- [ ] `/templates/team-board?stage=thread` and `?stage=live-work` open the Team board with that part in view on phones.
- [ ] A stage picker on the template page switches stages and updates the URL. Back restores the previous stage. On a stage change, focus moves to the stage heading and a polite status names the stage.
- [ ] A stage link opens the stage at its native width (amends D50). Fit, 390 px and Expand stay under View. The page has no horizontal overflow at 390 px.
- [ ] Each stage is added to the 002 index with its ID and task phrases.

### Stage guide
- [ ] "Copy stage guide" next to the active file name copies, for the open stage: the files, the data, the styles, the public imports, the state the stage needs, and the checks that prove it works. Copying confirms once. If clipboard access fails, the guide text is selected so a person can copy it by hand.
- [ ] The guide comes from the template README, from one section per stage whose heading anchor is the stage ID. Add those sections to `templates/onboarding/README.md` and `templates/team-board/README.md`.
- [ ] Whole-template actions (source, styles, page, GitHub) move under More.
- [ ] The template's Markdown twin links each stage section (D61). Rebuild `llms.txt` if it changes.
- [ ] A unit test fails if a guide names a file that does not exist, or if a stage has no README section.

### Tests
- [ ] An e2e spec (en light): direct entry with `?stage=market`, switching stages, Back, focus on the stage heading, and Copy stage guide (clipboard content checked through the page, not the OS).
- [ ] `e2e/onboarding.spec.ts`, `e2e/templates.spec.ts`, the Team board spec (find it with `git grep -l team-board e2e`), and the smoke specs for both template routes pass.
