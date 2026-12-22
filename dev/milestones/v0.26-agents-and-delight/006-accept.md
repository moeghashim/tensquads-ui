---
id: 006
title: Accept, merge, deploy (orchestrator)
milestone: v0.26-agents-and-delight
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Run the fresh-agent test again on a preview address, with the same task and model, started in a folder outside this repository so that no project notes reach it. Fill in the targets table.
- [x] Run a second fresh agent from another provider with the same task.
- [x] Check the gallery in both languages, both themes, 1440 and 390 px, and reduced motion. Record the speed values.
- [x] Merge the milestone PR, deploy, check the live site, and send Moe the link with the before and after.

## Result

- Fresh agents, 2026-12-22, a28eb125: Claude Sonnet 5.6 and GPT Astra 6.3 met every target. The table is in the README.
- Gallery on a review build: 48 of 48 page states (6 pages, 1440 and 390 px, both languages, both themes) with no overflow, no console error and a layout shift of 0.083 or less.
- Home page on a slow device (4 times slower CPU), first content: 572, 720 and 832 ms. The live v0.25: 1116, 1552 and 1840 ms.
- Requests in a row: live v0.25 failed 18 of 30 for `/components` and 11 of 30 for `/templates/onboarding`. The review build with finished pages: 200 of 200 answered.
- Moe gave the OK for v0.26 on 2026-12-22, before the release.
- Merged as #360 (f05c28df) and deployed on 2026-12-22 (Cloudflare version 3d2e7bda). Live check: 344 addresses in English and in dark Arabic all answered 200, 200 requests in a row answered, and 48 of 48 page states were clean.
