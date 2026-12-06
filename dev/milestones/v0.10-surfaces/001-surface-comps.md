---
id: 001
title: Raised surface comps
milestone: v0.10-surfaces
category: design
priority: high
files: ["apps/preview/.impeccable/mocks/surfaces/**", "apps/preview/.impeccable/mocks/README.md"]
---

Moe approved Option A on 2026-12-06 (D51). Finish and commit the comps in `apps/preview/.impeccable/mocks/surfaces/`.

## Acceptance criteria
- [ ] The English ApprovalCards in the owner chat comps have readable titles, not action ids. Use "Update the control panel" and "Weekday lunch promo", to match the Arabic comps.
- [ ] In `owner-chat-a-390-en-light.html`, the composer has the same inline padding on both sides inside the chat surface.
- [ ] One generator (`surfaces.mjs`) writes every comp. The comps use tokens and logical properties only, and none of them overflows at its width.
- [ ] The README row for `surfaces/` names D51 and Option A as the approved direction.
