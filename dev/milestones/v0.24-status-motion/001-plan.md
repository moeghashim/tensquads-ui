---
id: 001
title: Plan the status motion milestone
milestone: v0.24-status-motion
category: plan
priority: high
files: ["PLAN.md", "dev/**"]
---

Orchestrator. PLAN.md D73.

## Acceptance criteria
- [x] PLAN.md records D73 and the v0.24 milestone row.
- [x] `dev/milestones.json` lists v0.24-status-motion as active with tasks 001–004.
- [x] The comp is in `dev/milestones/v0.24-status-motion/comp/` with a README that states what moves, the order, the timing tokens and the reduced-motion path.

## How the comp was made (Fable, 2026-12-21)
- After v0.23 Moe asked what the five "stronger" ideas were. He then said: "Add 2 and 3 for now". Idea 2 is a handoff between stages. Idea 3 is a finding that travels from the panel to the number it changes.
- The comp was recorded on the real onboarding template (main bf2feed8, a local gallery build, 1440 × 900, English, light theme). A script (`comp/mock.js`) was added to the page to draw the two motions on top of the real UI. Nothing was deployed.
- The recording shows the live Market run (four searches) and then the change to the Website stage.

## Decisions made in the plan
- The handoff is part of `BuildStatus`, so every screen that uses the panel gets it. It needs no new prop.
- The travelling finding is template code. It joins two components (`SearchActivity` in the rail and `StatTile` in the work view) that only the screen can relate. A public helper is not added now (D73).
- The stat tile shows its number when the copy of the finding lands. Without a travel (reduced motion, folded rail, chip off screen) the number lands at once, as it does today.

## To confirm at acceptance
- Moe chose the two ideas from their description. He sees the motion for the first time on the preview. If he asks for a change in the motion, it is a new task in this milestone.
