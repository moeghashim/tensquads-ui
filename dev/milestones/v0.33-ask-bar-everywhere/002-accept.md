---
id: 002
title: Accept, merge, release, deploy (orchestrator)
milestone: v0.33-ask-bar-everywhere
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Look at each changed screen: both languages, both themes, 1440, 768 and 390 px.
- [x] Ask a question from each screen with the keyboard only. It arrives one time.
- [x] Merge, publish v0.33.0, install it from the real address and deploy the gallery (D79).

## Result of the check (2027-01-02)

| Check | Result |
|---|---|
| Seven screens: English and Arabic, light and dark, 390, 768, 960, 1440 and 1920 px | 140 combinations. The bar is in the middle of the content. No overflow and no page errors |
| A question with the keyboard only, from each screen | It arrives one time, and not again after a reload. It is not in the URL |
| Merge | #398, 87db5527 |
| Release | v0.33.0, SHA-256 `8b6ddc102ee5d19db1344682d0e79bf271ea5aba297bf9290f335a67c0ecbce8`, the same at the public address. It installs with npm and pnpm |
| Gallery | Version c129dc82-67e0-4d86-823c-5602d28c147c. 347 addresses and 158 pages in Arabic and dark answer 200. 28 questions from the live screens arrive one time |

Accepted limits: on `/dashboards/home` a long open draft can cover the links of the gallery footer, and a part of the chat guide that the reader selects while Petra works can lose its highlight.

Not checked: Safari, Firefox, a real phone and a screen reader.
