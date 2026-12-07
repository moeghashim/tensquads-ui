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

Pass `initialProducts` from your backend or replace the local state with server mutations in `onCellCommit`. Replace the scripted `startAgentRun`, `pauseAgentRun`, and `handleCellRetry` handlers with your catalog agent job API; `RecordTable` never starts or stops work by itself.
