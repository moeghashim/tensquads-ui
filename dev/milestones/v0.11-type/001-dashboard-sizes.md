---
id: 001
title: Even sizes on the dashboard: StatTile height and ApprovalCard type
milestone: v0.11-type
category: components
priority: high
files: ["packages/ui/src/styles/stat-tile.css", "packages/ui/src/styles/approval-card.css", "packages/ui/src/react/StatTile/**", "packages/ui/src/react/ApprovalCard/**", "apps/preview/src/fixtures/**", "templates/dashboard/**", "DESIGN.md", "llms.txt", "e2e/**"]
---

Apply the "Sizes" part of PLAN.md D52. Moe's report (2026-12-06): on `/dashboards/home` the refund card text is bigger than everything else, and the top cards are taller than normal. Measured at 1440 px: ApprovalCard title and content 16 px inside a Card with a 14 px title; StatTiles 202 px tall, because each tile reserves two label lines and the 7rem sparkline wraps under the value.

## Acceptance criteria
- [ ] ApprovalCard uses the sizes of the Card around it: title `text-sm` / 600, content `text-sm` in the emphasis colour, the meta row and the limit row `text-xs`, the amount at weight 600. It reads well in `/dashboards/home`, `/chat`, `/templates/chat` and `/components/ApprovalCard`.
- [ ] A StatTile reserves one label line. The tiles of `.ts-stat-grid` line up through CSS subgrid, so a row grows only when a label in that row wraps. The label still clamps at two lines.
- [ ] A sparkline that does not fit beside the value sits under it at the full inline size of the tile, `1.5rem` tall. Wide tiles keep the value and sparkline side by side.
- [ ] The fixture label "Tasks done by squads" is "Tasks done" in English and the same change in Arabic; the template uses the same label.
- [ ] At 1440 px on `/dashboards/home`, each StatTile is at most 150 px tall in English, light and dark. No StatTile value overflows its tile in Arabic at 1280, 1440 and 1600 px (today `٢٤٬٦٨٠ US$` overflows by about 19 px at 1440 px).
- [ ] StatTile.md, ApprovalCard.md and DESIGN.md (where it states these sizes) say the same as D52.
- [ ] Tests assert state and layout invariants only (no pixel sizes, colours or shadows). `pnpm run check` passes; the StatTile, ApprovalCard and dashboard specs pass; the smoke checks pass for `/dashboards/home`, `/dashboards/admin`, `/templates/dashboard`, `/templates/chat`, `/chat`, `/components/StatTile` and `/components/ApprovalCard`. CI passes in full, because shared styles change.
- [ ] The PR has a before and after table (StatTile height and rows; ApprovalCard sizes) at 1280, 1440 and 1600 px, and before and after screenshots.
