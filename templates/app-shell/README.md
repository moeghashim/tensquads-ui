# App shell

Lay out a signed-in workspace with side navigation, a page heading and a content area on the `--ts-canvas` ground.

Follows [Main workspace screen](../../design/screens/Main.dc.html) and the [app shell](../../DESIGN.md#3-app-shell).

## Install and style

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

Copy [AppShell.tsx](./AppShell.tsx) and [app-shell.css](./app-shell.css). Import the CSS after the library styles in your global stylesheet.

Follow the [consumer stylesheet setup](../../README.md#styles-locale-and-theme), then add the template styles:

```css
@import "./app-shell.css";
```

Set `lang` and `dir` on `<html>`. For Arabic, pass `locale="ar"` and set `lang="ar" dir="rtl"`. Set `data-theme="light"` or `data-theme="dark"` to choose a theme. Pass `copy` to override the localized defaults.

`AppShell.tsx` has no hooks or event handlers and needs no `"use client"` directive. A Next.js App Router server page can render it directly.

## Replace the sample content

Set `links` to your app routes and `current` to the active destination. The Orders destination appears when `links.orders` is set or `current="orders"`. The Team board destination appears when `links.board` is set or `current="board"`. The Products destination has its own box icon and appears when `links.products` is set or `current="products"`. Replace the brand, sidebar labels, account and sample content through `copy` and `children`. Import `appShellCopy` from `AppShell.tsx` to extend the localized defaults.

Pass `squad` to replace the sample squad. Each entry takes SidebarAgent props except `locale`, which comes from the shell. A chat destination adds the launcher outside the chat page. Set `showLauncher={false}` to hide it.

## Detail pages

Use the shell around the [detail layout](../../DESIGN.md#43-detail). Place a ghost back link and a PageHeader at the top of the content area. Follow with a summary Card, four StatTiles, a 3:2 row of Cards and a full-width history Card.
