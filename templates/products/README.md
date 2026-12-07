# Products

Edit a product catalog in one grid with typed columns, inline editing, filters, selection actions and a squadmate-driven description column.

Follows [RecordTable](../../packages/ui/src/react/RecordTable/RecordTable.md) and the [list layout](../../DESIGN.md#42-list-and-table).

## Install and style

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

Copy [Products.tsx](./Products.tsx) and [products.css](./products.css), along with [AppShell](../app-shell/README.md). Import the CSS after the library styles in your global stylesheet.

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "../app-shell/app-shell.css";
@import "./products.css";
```

Set `lang` and `dir` on `<html>`. For Arabic, pass `locale="ar"` and set `lang="ar" dir="rtl"`. Set `data-theme="light"` or `data-theme="dark"` to choose a theme.

## Replace the sample content

The sample starts with 40 products and keeps edits in local state. Run fills unfinished Arabic descriptions; the selection action fills the selected rows. The fill is scripted, uses no model or API key, and starts only after a user action. Pause returns running cells to queued, and Retry completes a failed cell. With reduced motion, fills complete immediately.

Starting a new fill replaces pending agent work and returns canceled running cells to queued. Duplicating a running product also queues its description. Agent controls leave pending cell saves intact.

Add product and Duplicate allocate `p-<number>` IDs above the highest matching initial ID. The counter lasts for the mounted template and never reuses deleted IDs. Use your backend's ID allocation when persisting new products.

Pass `initialProducts` from your backend or replace the local state with server mutations in `handleCellCommit` (passed to `onCellCommit`). Replace the scripted `startAgentRun`, `pauseAgentRun`, and `handleCellRetry` handlers with your catalog agent job API, following the [agent column contract](../../packages/ui/src/react/RecordTable/RecordTable.md#agent-column).
