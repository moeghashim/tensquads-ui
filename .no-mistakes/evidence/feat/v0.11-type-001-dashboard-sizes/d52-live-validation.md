# D52 live validation

Local Chromium exercised the existing production preview build on isolated port 5196. All final checks exited 0.

| Theme | Viewport | Tile height | Label height |
|---|---:|---:|---:|
| light | 1280 | 144.17px | 20px (one line) |
| light | 1440 | 149.69px | 20px (one line) |
| light | 1600 | 155.22px | 20px (one line) |
| dark | 1280 | 144.17px | 20px (one line) |
| dark | 1440 | 149.69px | 20px (one line) |
| dark | 1600 | 155.22px | 20px (one line) |

All values and footers aligned across each six-tile row. Existing mixed-label browser checks confirmed equal row alignment and two-line clamping. At 1440px both themes satisfy the 150px maximum.

ApprovalCard on the dashboard and component gallery: title 14px/600, content 14px, meta and limit 12px, amount weight 600. Chat and chat template use plan forms rather than ApprovalCard; their en/ar, light/dark and mobile surfaces passed smoke checks.

Long 12-digit values, values with SAR units, narrow 12rem containers and wide 30rem containers were rendered with the real StatTile implementation and product styles. Both directions passed full-width wrapping and side-by-side checks.

Arabic values passed overflow checks at 1280, 1440 and 1600px on home/admin dashboards and the dashboard template.

Targeted component/dashboard browser tests, seven-route smoke checks (including axe and mobile fit), and the disposable measurement driver passed. The first measurement attempt expected ApprovalCard on chat routes; inspection showed those routes use forms. Correcting that harness assumption passed. No product changes were needed.

Screenshots in smoke-screenshots/ were captured in this run. The measurement driver is retained as size-evidence-driver.ts; its temporary worktree copy was removed. Browser/server children exited and the worktree is clean.
