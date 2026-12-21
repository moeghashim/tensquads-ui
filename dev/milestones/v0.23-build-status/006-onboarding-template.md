---
id: 006
title: Onboarding template — build status rail and one place to talk to Petra
milestone: v0.23-build-status
category: template
priority: high
files: ["templates/onboarding/**", "apps/preview/src/**", "e2e/onboarding.spec.ts", "e2e/templates.spec.ts", "llms.txt"]
---

D70, amends D68. Starts after tasks 002–005 merge. The comp is `comp/market-full.mp4` and `comp/website-full.mp4` with their stills.

Today `templates/onboarding/OnboardingDemo.tsx` puts Petra's chat (`InterviewStage`) in the inline-end rail (`.ob-petra-dock`) at every stage. This task makes that rail the build status panel and moves Petra to the inline-start side.

## Acceptance criteria

### Inline-end rail
- [ ] The rail renders `BuildStatus` with the five stages of `ONBOARDING_STAGES`, their squadmates and one detail line each, in English and Arabic. It has no text box, no button and no popover. It is hidden in "Full page" mode, as the rail is today.
- [ ] Idea: the title is "Petra is writing your brief" and the status is "n of 3 answers". The scene is the brief sheet (Business, Location and hours, Price range): each field fills in when its answer arrives, and the field that waits is marked. The brief card leaves the work view.
- [ ] Market: the title is "Machu is searching the web". The scene is `SearchActivity`, and the footer shows the findings. The scene, the research feed and the stat tiles read one shared source of truth for the research progress, so they can never disagree. When the research is done, the title changes, nothing loops, and the findings stay.
- [ ] Website: the title is "Angkor is building your website" and the status names the section in work. The scene is `SiteBuildMap`. The map and `WebsiteBuildFrame` read one shared build step. The frame uses `followBuild`.
- [ ] Menu and Launch: the "Now" card states what is ready and what the owner can do next (for example the item count and that voice ordering is on, then that the site is published). These stages have no scene and no loop.
- [ ] The progress and the stage meter move only when the shared state changes. A reader who opens a stage by URL (`?stage=`) sees the state of that stage with no replay of earlier stages.

### One place to talk to Petra
- [ ] Idea: Petra's chat (`InterviewStage`) is the work view, at a readable line length.
- [ ] From Market on: a Petra bar is docked at the block end of the work view. It shows Petra at 30 px, her latest message, at most two suggestion chips and one input with the accessible name "Ask Petra". It is the same conversation as at the Idea stage.
- [ ] A control on the bar opens the conversation above the bar (at most 60% of the pane block size) and closes it again. Escape closes it and returns focus to the control. Sending a message opens it.
- [ ] The page has exactly one text box for Petra at a time. The "Ask Petra" button of "Full page" mode returns to the split and puts focus in that input.
- [ ] The squad popover (running and scheduled work, "Assign a goal") stays reachable from Petra's name on the inline-start side, with the behaviour and tests it has today.

### Layout, motion, accessibility
- [ ] At 1440 px the rail is the inline-end column and the work view keeps the rest. In Arabic the sides swap. At phone width (640 px and below) the order is: a one-line status strip (the stage meter and the title) that opens the full panel in a `Drawer`, then the work view, then the Petra bar. No horizontal scroll at 390 px.
- [ ] Only the squadmate in the "Now" card moves. The portrait in the research feed and the stage pills in the top bar stay still while a stage runs.
- [ ] With reduced motion the stages keep the behaviour they have today (the research shows its result at once), and the rail shows the matching state with no loop.
- [ ] axe reports no violations at every stage in the split and in "Full page" mode.

### Tests and docs
- [ ] `OnboardingDemo.test.tsx` and `e2e/onboarding.spec.ts` cover: the rail has no text box at any stage; one "Ask Petra" input exists from Market on; the Idea brief fills in the rail; the Market scene and the feed reach done together; the Website map and the frame show the same section in work; the conversation opens and closes with focus restored; the phone strip opens the panel.
- [ ] `templates/onboarding/README.md` names every file and every hand-built part with its data shape, layout values, breakpoints, motion, reduced motion, RTL behaviour and accessible names (PLAN.md §12, template rule). The stage guides and the copy instructions match the new layout.
- [ ] `pnpm run check`, `pnpm run check:preview`, `e2e/onboarding.spec.ts`, `e2e/templates.spec.ts` and the smoke routes for `/templates/onboarding` pass.
