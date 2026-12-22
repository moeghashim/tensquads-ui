# tensquads UI: start here

`@tensquads/ui` is a React library for tensquads and بنّاء screens, in English and Arabic, light and dark.

## Install

React 19.2 or newer, Node 20.20 or newer.

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

## Styles

In the global stylesheet, in this order:

```css
@import "@tensquads/ui/layer.css";
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
```

Set `lang` and `dir` on `<html>`. Without `data-theme`, the page follows the system theme.

## A small screen

```tsx
import { ApprovalCard, Card, PageHeader, StatTile } from "@tensquads/ui/react";

export function Today() {
  return (
    <main>
      <PageHeader title="Today" subtitle="Orders and one decision" />
      <div className="ts-stat-grid">
        <StatTile label="Orders" value="42" delta={{ text: "+8%", tone: "positive" }} foot="vs last week" />
        <StatTile label="Revenue" value="1,240" unit="SAR" />
      </div>
      <Card title="Waiting for you">
        <ApprovalCard
          request={{
            approvalId: "approval-1",
            action: "Refund order 1042",
            content: "The parcel arrived damaged.",
            contentHash: "hash-1",
            rule: null,
            limit: null,
            amount: 12_000_000,
            bot: "orders-bot",
            taskId: "task-1042",
          }}
          onDecision={() => {}}
        />
      </Card>
    </main>
  );
}
```

`amount` is in millionths of a US dollar. Pass `locale="ar"` to components with built-in text or numbers.

## Choose a component

| Need | Use |
| --- | --- |
| Full page | `npx tensquads-ui add <template>` |
| Page title, headline numbers | `PageHeader`, `StatTile` |
| Records | `DataTable`; `RecordTable` to edit |
| Trend, breakdown | `BarChart`; `Bars`, `Distribution` |
| A decision for the owner | `ApprovalCard` |
| Squad at work | `AgentRun`, `ActivityFeed`, `BuildStatus` |
| Chat | `Chat`, `ChatReply` |
| Form | `Form`, `Field`, `Input`, `Select`, `Switch` |
| App navigation | `Sidebar` |

## Commands

```sh
npx tensquads-ui list
npx tensquads-ui add dashboard src/tensquads
npx tensquads-ui docs ApprovalCard
```

`add` writes a working screen and prints the style imports and a render example. `docs` prints the page of one component.

## Five rules

1. Use library components and `--ts-*` tokens only. No other colour, font, radius or shadow.
2. Use logical CSS properties (`margin-inline-start`, not `margin-left`).
3. One solid button for each card, dialog or page header. Blue is only for links and focus.
4. Give every control a visible label or an accessible name.
5. Check English and Arabic, light and dark, at 1440 and 390 px. No horizontal scroll.

## More

- Component pages: <site>/components/<Name>.md, list: <site>/llms.txt, data: <site>/components.json
- Design guide: <site>/foundations/guide.md
- Setup, Next.js, Vite, OpenUI: <site>/get-started.md
- Templates: <site>/templates.md
- All text in one file: <site>/llms-full.txt
