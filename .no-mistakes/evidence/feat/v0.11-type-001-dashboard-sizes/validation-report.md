# D52 local product validation

Production preview build and all targeted product scenarios passed.

| Locale | Theme | Viewport | Tile height | Label lines |
|---|---|---:|---:|---|
| en | light | 1280 | 144.17px | 1 |
| en | light | 1440 | 149.69px | 1 |
| en | light | 1600 | 155.22px | 1 |
| en | dark | 1280 | 144.17px | 1 |
| en | dark | 1440 | 149.69px | 1 |
| en | dark | 1600 | 155.22px | 1 |
| ar | light | 1280 | 144.17px | 1 |
| ar | light | 1440 | 149.69px | 1 |
| ar | light | 1600 | 155.22px | 1 |
| ar | dark | 1280 | 144.17px | 1 |
| ar | dark | 1440 | 149.69px | 1 |
| ar | dark | 1600 | 155.22px | 1 |

English 1440px tiles satisfy the 150px limit in both themes. Values and footers align. Arabic values fit at 1280, 1440 and 1600px. Labels read Tasks done / المهام المنجزة.

ApprovalCard rendered sizes: title 14px/20px weight 600; content 14px/20px; meta and limit 12px/18px; amount weight 600. Per-route JSON contains all measurements.

Commands (all use PREVIEW_PORT=5198 and mise with the repository trusted config):
- pnpm exec playwright test e2e/stat-tile-layout.spec.ts e2e/dashboard-demos.spec.ts --workers=2 --reporter=line: exit 0, including production preview build.
- pnpm exec playwright test e2e/local-sizing-evidence.spec.ts e2e/approval-sizing.spec.ts --workers=2 --reporter=line: initial exit 1 because the disposable driver expected ApprovalCard on chat pages, which render inline Forms. Other routes and ApprovalCard tests passed.
- Corrected chat selector and re-ran local-sizing-evidence.spec.ts with --grep templates/chat|evidence /chat$: exit 0.
- pnpm exec playwright test e2e/local-wrap-evidence.spec.ts --workers=2 --reporter=line: exit 0. This imports the real StatTile suite and captures screenshots.

The disposable driver opened all seven task routes in en/ar and light/dark, ran axe and horizontal-overflow checks, saved desktop/mobile screenshots, and measured rendered components. Real StatTile components also ran in Chromium with synthetic long metrics and units at 12rem, 17rem and 30rem, covering content-driven wrapping and side-by-side layout in LTR/RTL.

The outer executor reported install-and-verify exited 1 before this phase; no failure output was supplied. This phase did not repeat broad verification or run lint/static analysis. Broad checks and CI belong to the outer phases.

Browsers and preview servers exited. Temporary specs and generated preview/test output were removed. Dependencies were retained.
