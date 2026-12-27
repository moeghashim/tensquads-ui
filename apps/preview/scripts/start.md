# tensquads UI: start here

`@tensquads/ui` is a React library for tensquads and بنّاء screens, in English and Arabic, light and dark.

## Install

React 19.2 or newer, Node 20.20 or newer.

```sh
<install>
```

## Styles

In a new Vite app, put these lines in `src/main.tsx` in place of `import "./index.css";`:

```ts
import "@tensquads/ui/layer.css";
import "@tensquads/ui/fonts.css";
import "@tensquads/ui/tokens.css";
import "@tensquads/ui/styles.css";
import "@tensquads/ui/base.css";
```

Other apps: `@import` them, in order, in the global stylesheet.

A page sets `lang` and `dir` on `<html>`. Without `data-theme`, the system theme applies. To use Inspect in development, mount `<OpenUIDevtools />` from `@openuidev/devtools` and add `[data-openui-devtools-root] { display: block; }`.

## The owner's screen

```sh
npx tensquads-ui add owner-home
```

This is enough for an owner's dashboard: a header with Ask Petra, language and theme buttons, four stat tiles, an approval, a 7-day sales chart and a task queue, in English and Arabic. Its README shows how to pass your data: skip the component pages. It has its own page padding and sets `lang` and `dir` from its `locale` prop: pass only that.

`npx tensquads-ui list` shows the other templates.

## A chat that draws UI

```sh
npx tensquads-ui add live-chat
```

Charts, tables, approvals and forms in a chat, with its server route. Do what the command prints: it shows samples without a key. Put `ANTHROPIC_API_KEY` in `.env.local` and your data in `live-chat/data.ts`.

## By hand: `src/Today.tsx`

```tsx
import { ApprovalCard, Card, PageHeader, StatTile } from "@tensquads/ui/react";
import type { ReactNode } from "react";

const copy = {
  en: { title: "Today", orders: "Orders", waiting: "Waiting for you",
    action: "Refund order 1042", reason: "The parcel arrived damaged." },
  ar: { title: "اليوم", orders: "الطلبات", waiting: "بانتظارك",
    action: "استرداد الطلب ١٠٤٢", reason: "وصل الطرد تالفًا." },
};

export function Today({ locale = "en", actions }: { locale?: "en" | "ar"; actions?: ReactNode }) {
  const t = copy[locale];
  const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
  return (
    <main style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--ts-space-4)",
      maxInlineSize: "60rem", marginInline: "auto", padding: "var(--ts-space-6) var(--ts-space-4)" }}>
      <PageHeader title={t.title} actions={actions} />
      <div className="ts-stat-grid">
        <StatTile label={t.orders} value={number.format(42)} />
      </div>
      <Card title={t.waiting}>
        <ApprovalCard
          locale={locale}
          request={{ approvalId: "a1", action: t.action, content: t.reason, contentHash: "h1",
            rule: null, limit: null, amount: 12_000_000, bot: "orders", taskId: "1042" }}
          onDecision={() => {}}
        />
      </Card>
    </main>
  );
}
```

Give each hand-made page one `main` with these styles and one `PageHeader`. Only a multi-page app needs the app shell: `npx tensquads-ui add app-shell`. `amount` is in millionths of a US dollar. Pass `locale` to each component that takes it.

## Choose a component

| Need | Use |
| --- | --- |
| Page title, headline numbers | `PageHeader`, `StatTile` |
| Records | `DataTable`; `RecordTable` to edit |
| Trend, breakdown | `BarChart`; `Bars`, `Distribution` |
| A decision for the owner | `ApprovalCard` |
| Tasks with progress | `TaskQueue` |
| Live squad runs | `LiveRuns` |
| Steps of one run, stages | `AgentRun`, `ActivityFeed`, `BuildStatus` |
| Chat | `add live-chat`; `Chat`, `ChatReply` |
| Places on a map | `AreaMap` |
| Form | `Form`, `Field`, `Input`, `Select`, `Switch` |
| Navigation in the app shell | `Sidebar` |

## Commands

```sh
npx tensquads-ui add dashboard src/tensquads
npx tensquads-ui docs ApprovalCard
```

`add` writes a screen with a README and prints how to use it.

## Five rules

1. Use library components and `--ts-*` tokens only. No other colour, font, radius or shadow.
2. Use logical CSS properties (`margin-inline-start`, not `margin-left`).
3. One solid button for each card, dialog or page header. Blue is only for links and focus.
4. Give every control a visible label or an accessible name.
5. Check English and Arabic, light and dark, at 1440 and 390 px. No horizontal scroll. A chart draws when in view: scroll to it before a full-page screenshot.

## More

- Component pages: <site>/components/<Name>.md, list: <site>/llms.txt, data: <site>/components.json
- Setup, Next.js, OpenUI: <site>/get-started.md
- Templates: <site>/templates.md

Long, skip for one screen: <site>/foundations/guide.md (design), <site>/llms-full.txt (all).
