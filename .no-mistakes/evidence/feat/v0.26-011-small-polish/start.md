# tensquads UI: start here

`@tensquads/ui` is a React library for tensquads and بنّاء screens, in English and Arabic, light and dark.

## Install

React 19.2 or newer, Node 20.20 or newer.

```sh
npm install github:moeghashim/tensquads-ui#6632515df5e0e206b9d461c7b770792fa7bd5d7c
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

Set `lang` and `dir` on `<html>`. Without `data-theme`, the system theme applies. To show the OpenUI Inspect button, add `[data-openui-devtools-root] { display: block; }`.

## A small screen: `src/Today.tsx`

```tsx
import { ApprovalCard, Card, PageHeader, StatTile } from "@tensquads/ui/react";
import type { ReactNode } from "react";

const copy = {
  en: { title: "Today", orders: "Orders", revenue: "Revenue", foot: "vs last week",
    waiting: "Waiting for you", action: "Refund order 1042", reason: "The parcel arrived damaged." },
  ar: { title: "اليوم", orders: "الطلبات", revenue: "الإيرادات", foot: "عن الأسبوع الماضي",
    waiting: "بانتظارك", action: "استرداد الطلب ١٠٤٢", reason: "وصل الطرد تالفًا." },
};

export function Today({ locale = "en", actions }: { locale?: "en" | "ar"; actions?: ReactNode }) {
  const t = copy[locale];
  const tag = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
  const number = new Intl.NumberFormat(tag);
  const money = new Intl.NumberFormat(tag, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const change = new Intl.NumberFormat(tag, { style: "percent", signDisplay: "always" });
  return (
    <main style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--ts-space-4)",
      maxInlineSize: "60rem", marginInline: "auto", padding: "var(--ts-space-6) var(--ts-space-4)" }}>
      <PageHeader title={t.title} actions={actions} />
      <div className="ts-stat-grid">
        <StatTile label={t.orders} value={number.format(42)} foot={t.foot}
          delta={{ text: change.format(0.08), tone: "positive" }} />
        <StatTile label={t.revenue} value={money.format(1240)} />
      </div>
      <Card title={t.waiting}>
        <ApprovalCard
          locale={locale}
          request={{
            approvalId: "a1",
            action: t.action,
            content: t.reason,
            contentHash: "h1",
            rule: null,
            limit: null,
            amount: 12_000_000,
            bot: "orders",
            taskId: "1042",
          }}
          onDecision={() => {}}
        />
      </Card>
    </main>
  );
}
```

Give each page one `main` with these styles and one `PageHeader`. Only a multi-page app needs the app shell: `npx tensquads-ui add app-shell`. `amount` is in millionths of a US dollar. Pass `locale` to each component that takes it.

## Choose a component

| Need | Use |
| --- | --- |
| The owner's first screen | `npx tensquads-ui add owner-home` |
| Ready screen | `npx tensquads-ui add <template>` |
| Page title, headline numbers | `PageHeader`, `StatTile` |
| Records | `DataTable`; `RecordTable` to edit |
| Trend, breakdown | `BarChart`; `Bars`, `Distribution` |
| A decision for the owner | `ApprovalCard` |
| Tasks with progress | `TaskQueue` |
| Live squad runs | `LiveRuns` |
| Steps of one run, stages | `AgentRun`, `ActivityFeed`, `BuildStatus` |
| Chat | `Chat`, `ChatReply` |
| Form | `Form`, `Field`, `Input`, `Select`, `Switch` |
| Navigation in the app shell | `Sidebar` |

## Commands

```sh
npx tensquads-ui list
npx tensquads-ui add dashboard src/tensquads
npx tensquads-ui docs ApprovalCard
```

`add` writes a working screen with a README and prints how to use it. One screen in Vite needs no template page and no Get started. `docs` prints one component page.

## Five rules

1. Use library components and `--ts-*` tokens only. No other colour, font, radius or shadow.
2. Use logical CSS properties (`margin-inline-start`, not `margin-left`).
3. One solid button for each card, dialog or page header. Blue is only for links and focus.
4. Give every control a visible label or an accessible name.
5. Check English and Arabic, light and dark, at 1440 and 390 px. No horizontal scroll. A chart draws when in view: scroll to it before a full-page screenshot.

## More

- Component pages: https://tensquads-ui-preview.moe-678.workers.dev/components/<Name>.md, list: https://tensquads-ui-preview.moe-678.workers.dev/llms.txt, data: https://tensquads-ui-preview.moe-678.workers.dev/components.json
- Setup, Next.js, OpenUI: https://tensquads-ui-preview.moe-678.workers.dev/get-started.md
- Templates: https://tensquads-ui-preview.moe-678.workers.dev/templates.md

Long, skip for one screen: the design guide, https://tensquads-ui-preview.moe-678.workers.dev/foundations/guide.md, all text, https://tensquads-ui-preview.moe-678.workers.dev/llms-full.txt.
