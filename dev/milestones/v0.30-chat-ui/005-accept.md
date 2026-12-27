---
id: 005
title: Measure, accept and release
milestone: v0.30-chat-ui
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] The same 14 questions with the same two models and the final prompt, new replies, drawn and looked at in both languages, light and dark, at 390 and 720 px. The targets of the README are filled in.
- [x] A fresh agent builds a live chat from the public pages alone, before and after.
- [x] Merge the milestone PR, publish the release v0.30.0, install from the real address, deploy the gallery and check the live site (D79).

## Result (2026-12-27)

- Merged as #382 (`2d07e0ca`). CI is green on `main`.
- Release v0.30.0, SHA-256 `c8f045b8…ee69`. The file at the real address is the same. It installs with npm and with pnpm in 3 seconds each.
- The gallery is live as version `201f07a2`. 353 addresses answer 200 in English and in Arabic dark, and 200 in a row.
- The live chat was used in a browser in English (light, 1280 px) and Arabic (dark, 390 px): all four questions and an approval. No overflow and no console errors.
