---
id: 001
title: Plan the build status milestone
milestone: v0.23-build-status
category: plan
priority: high
files: ["PLAN.md", "dev/**"]
---

Orchestrator. PLAN.md D70.

## Acceptance criteria
- [x] PLAN.md records D70 and the v0.23 milestone row.
- [x] `dev/milestones.json` lists v0.23-build-status as active with tasks 001–007.
- [x] The approved comp is in `dev/milestones/v0.23-build-status/comp/` with a README that states the layout, the timings, the reduced-motion path and the colour mapping.

## How the comp was made (Fable, 2026-12-21)
- Moe asked for the change while he looked at `tensquads.com/interview`. Three static options for the rail were shown first. Option 1 ("Now building") is the base of the comp.
- Moe then asked for motion: a visible web search at Market, a build animation at Website, and better motion in the rail.
- The comp was drawn on the live page in a headless browser and recorded frame by frame (`comp/mock.mjs`). Moe answered "This is good" for the amount of motion, and "This is good for now" for the search scene in the rail.
- Five ways to make the motion stronger were offered and are not chosen yet. D70 lists them as out of scope.

## Assumptions to confirm at acceptance
- From Market on, the work view keeps its full size and Petra's input is docked under it. Moe saw this in the comp and did not object.
- The website keeps its own interview code. After this milestone the website thread adopts the three components and the layout; on that page "Start over" moves to the top bar beside "Exit", because the rail has no buttons.
