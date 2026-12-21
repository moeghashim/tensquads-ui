---
id: 007
title: Accept the build status milestone
milestone: v0.23-build-status
category: acceptance
priority: high
files: ["PLAN.md", "dev/**"]
---

The orchestrator runs this after 002–006 merge into `v0.23-build-status`.

## Acceptance criteria
- [ ] The orchestrator compares the built template with the comp at the Market and Website stages, in English and Arabic, light and dark, at 1440 px and 390 px, and with reduced motion. Differences are fixed or recorded here.
- [ ] The rail has no text box at any stage, and the page has one place to talk to Petra.
- [ ] The milestone PR into `main` has green CI and a clean Codex review on its head. The orchestrator merges it.
- [ ] The preview is deployed from `main` and Moe reviews `/templates/onboarding?stage=market` and `?stage=website` there.
- [ ] A handoff note for the website thread lists what to adopt: `BuildStatus`, `SearchActivity`, `SiteBuildMap`, `WebsiteBuildFrame` `followBuild`, the Petra bar, and "Start over" in the top bar beside "Exit". The orchestrator sends it only when Moe asks.
- [ ] `dev/milestones.json` marks v0.23-build-status done, and the PLAN.md row gets its date.
