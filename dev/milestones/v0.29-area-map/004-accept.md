---
id: 004
title: Accept, merge, release, deploy (orchestrator)
milestone: v0.29-area-map
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Compare with the comp: both languages, both themes, 1440, 728 and 390 px, keyboard only, reduced motion, no WebGL, and no network.
- [x] A real touch check of scroll and two fingers in a phone-size browser.
- [x] A fresh agent draws a competitor map from the docs alone.
- [x] Merge the milestone PR, publish the release v0.29.0, install from the real address, and deploy the gallery (D79).
- [x] Check the live site and record the result.

## Result

- Screens on a review build with real streets: the component page (English light and Arabic dark at 1440 px, English dark at 728 px, Arabic light at 390 px), the onboarding report (English light at 1440 px, Arabic dark at 390 px) and the chat. No overflow and no console error. The automatic tests cover no WebGL.
- Touch in a phone-size browser: one finger scrolls the page by 105 px, two fingers zoom the map and the page stays. A real phone was not used.
- Keyboard only: the last pin is reached with End and opens its details with Enter. Reduced motion shows the end state at once.
- No network: the pins and the ring show on the plain ground. A theme change keeps the zoom, the position and the selection.
- Fresh agent (Claude Sonnet 5.6, public pages only): the first try made a working chat with maps in 7.5 minutes and found two faults in `ChatLog`. Task 005 fixed them. The second try took 5 minutes, with no wrong prop and nothing read in `node_modules`.
- Decisions of the gates: Q12 in `dev/open-questions.md`.

After the merge, 2026-12-25:

- #376 merged to `main` as bf2c1e87. The push to `main` passed CI.
- Release v0.29.0 is published. It installs from the real address in 3 s with npm and with pnpm.
- The gallery is live (Cloudflare version 559d375f). All 350 addresses open in English light and in Arabic dark. The map checks passed again on the live site.
- The DCO app sent no result after 22 December, so #376 was blocked. Moe removed the check (D82).
