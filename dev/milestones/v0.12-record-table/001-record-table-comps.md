---
id: 001
title: RecordTable comps
milestone: v0.12-record-table
category: design
priority: high
files: ["apps/preview/.impeccable/mocks/record-table/**", "apps/preview/.impeccable/mocks/README.md"]
---

Moe approved Option A, Sheet, on 2026-12-07 (D54). Finish and commit the comps in `apps/preview/.impeccable/mocks/record-table/`. Keep the Option B files as the record of the choice.

## Acceptance criteria
- [ ] At 1440 px the Product column is at least 240 px wide, so most English product names show in full. The Arabic description column takes the remaining width and is at least 220 px wide. At 390 px the Product column stays 164 px.
- [ ] No text in the comps is smaller than `--ts-text-xs-font-size` (D52). Replace every `--ts-text-2xs-font-size` (the count badge, the initials tile, the editor hint and the key hint).
- [ ] The price editor has no "123" hint chip. The input itself sets `inputmode="decimal"`.
- [ ] The Arabic sidebar footer shows the owner as "مهند غشيم", as in `templates/app-shell/AppShell.tsx`.
- [ ] One generator (`record-table.mjs`) writes every comp. The comps use tokens and logical properties only, embed IBM Plex Sans (not Inter), and none of them overflows at its width.
- [ ] The README has a row for `record-table/` that names D54 and Option A as the approved direction.
