---
name: tensquads-ui
description: Build frontend interfaces and OpenUI streams with @tensquads/ui that look like tensquads. For more than one screen, a new layout or a new component, read DESIGN.md first. Covers install, styles, locale and direction, choosing and composing library components, Squadmate, and the OpenUI client and server APIs. Use with the installed ui-sdk skill for UI behavior and components.
---

<!-- start:start -->

# tensquads UI: start here

`@tensquads/ui` is a React library for tensquads and بنّاء screens, in English and Arabic, light and dark.

## Install

React 19.2 or newer, Node 20.20 or newer.

```sh
npm install https://github.com/moeghashim/tensquads-ui/releases/download/v0.33.0/tensquads-ui.tgz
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

A page sets `lang` and `dir` on `<html>`. Without `data-theme`, the system theme applies.

## The owner's screen

```sh
npx tensquads-ui add owner-home
```

This is enough for an owner's dashboard: a header with language and theme buttons, four stat tiles, an approval, a 7-day sales chart, a task queue and an ask bar, in English and Arabic. Its README shows how to pass your data: skip the component pages. It has its own page padding and sets `lang` and `dir` from its `locale` prop: pass only that.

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
| Trend, breakdown | `BarChart`; `LineChart` for long or two periods; `Bars`, `Distribution` |
| A decision for the owner | `ApprovalCard` |
| Tasks with progress | `TaskQueue` |
| Live squad runs | `LiveRuns` |
| Steps of one run, stages | `AgentRun`, `ActivityFeed`, `BuildStatus` |
| Chat | `add live-chat`; `Chat`, `ChatReply` |
| A question from a page you read | `AskBar` |
| Places on a map | `AreaMap` |
| Rival study | `CompetitorReport` |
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

- Component pages: https://tensquads-ui-preview.moe-678.workers.dev/components/<Name>.md, list: https://tensquads-ui-preview.moe-678.workers.dev/llms.txt, data: https://tensquads-ui-preview.moe-678.workers.dev/components.json
- Setup, Next.js, OpenUI: https://tensquads-ui-preview.moe-678.workers.dev/get-started.md
- Templates: https://tensquads-ui-preview.moe-678.workers.dev/templates.md

Long, skip for one screen: https://tensquads-ui-preview.moe-678.workers.dev/foundations/guide.md (design), https://tensquads-ui-preview.moe-678.workers.dev/llms-full.txt (all).

<!-- start:end -->

## Before you build

- For one screen, the start rules above and the closest template are enough. For more than one screen, a new layout or a new component, first read [DESIGN.md](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md) (also `/foundations/guide.md` on the site). The components alone do not make a tensquads screen. Pick the closest page layout, build it, then compare it with its reference screen. Cards are `--ts-surface` on the `--ts-canvas` ground with a subtle line and a small shadow (PLAN.md D51).
- Read the installed [`ui-sdk` skill](../ui-sdk/SKILL.md) for behaviors, composition and accessibility. This skill does not replace it.
- Read the page of each component before you use it: `npx tensquads-ui docs <Name>`. For another release, read the page at its Git tag.

## Install notes

For Git installs and pnpm build approval, see [Install from the Git address](../../../README.md#install-from-the-git-address). React and React DOM are peer dependencies (19.2 or newer within 19.x). The App Router needs Next.js 16 or newer. `fonts.css` self-hosts IBM Plex Sans, IBM Plex Sans Arabic and JetBrains Mono. See the [touch-screen typography rule](../../../DESIGN.md#type).

## Compose components

- Keep UI SDK behavior and props: `render`, `value`, `onValueChange(value, details)` and state callbacks.
- Render `MenuTrigger` and `SelectTrigger` directly. A `Button` passed through `render` registers a second agent control. `MenuTrigger` takes `variant` only.
- Import icons from `@tensquads/ui/icons`. Do not draw new icons (PLAN.md D54).
- For a behavior that UI SDK has, wrap its component. Never import `internal/*`. Otherwise build on `@ui-sdk/core`.
- Animate only the `Squadmate` that works or has focus (D33). Role IDs differ from character slugs: convert with `AGENT_ROLE_TO_SLUG` from `@tensquads/ui/schemas`.

## Templates

`npx tensquads-ui add <template>` copies a screen and the sibling folders that it imports. The one direct UI SDK import in template code is `@ui-sdk/react/agent` for agent tools.

## Next.js App Router

Follow [Next.js App Router](../../../README.md#nextjs-app-router): import the five stylesheets in `app/globals.css`, run `npx tensquads-ui copy-portraits public/squadmates/portraits`, wrap the body in `SquadmatePortraits`, and keep the [client and server-safe imports](../../../README.md#nextjs-app-router) apart.

## OpenUI

- Browser: `TensquadsRenderer` from `@tensquads/ui/openui` renders OpenUI Lang. Pass the chat locale ([renderer](../../../packages/ui/src/openui/TensquadsRenderer.md)). `onError` also gets `[]`, so check `errors.length > 0`. Calls take positional arguments in the order of the signature on the component page or in `/components.json`. Pass `null` to skip a non-nullable optional argument.
- Server: `createChatHandler` from `@tensquads/ui/openui/server` is a chat route in one call. For a custom route use `readOpenUIRequest`, `buildSystemPrompt({ locale, mode: "chat" })` and `streamOpenUIResponse`, with `createAnthropicProvider` from `@tensquads/ui/openui/server/anthropic`. Install `@anthropic-ai/sdk@1.10.0` yourself. For a component outside the chat set, pass `components: ["chat", "ReportCard"]`. Keep keys on the server. See [OpenUI server](../../../README.md#openui-server).
- Another provider implements `OpenUIStreamProvider` ([Custom providers](../../../README.md#custom-providers-openuistreamprovider)). A test double:

```ts
import type { OpenUIRequestTurn, OpenUIStreamProvider } from "@tensquads/ui/openui/server";

export function createScriptedProvider(chunks: readonly string[]): OpenUIStreamProvider {
  return {
    stream({ signal }: { system: string; turns: OpenUIRequestTurn[]; signal?: AbortSignal }) {
      let aborted = signal?.aborted ?? false;
      const abort = () => {
        aborted = true;
      };
      signal?.addEventListener("abort", abort, { once: true });
      async function* run(): AsyncGenerator<string> {
        try {
          for (const chunk of chunks) {
            if (aborted) return;
            yield chunk;
          }
        } finally {
          signal?.removeEventListener("abort", abort);
        }
      }
      const iterator = run();
      return { [Symbol.asyncIterator]: () => iterator, abort };
    },
  };
}
```

## Agent-ready screens

Follow [Agent-ready screens](../../../README.md#agent-ready-screens) for the dependency version, the client-only bridge, WebMCP and the approval policy. Use a host-owned approval dialog, not a prompt inside `allow`. Examples: [dashboard](../../../templates/dashboard/agent.ts), [workflow builder](../../../templates/workflow-builder/agent.ts).

## Add a component to this repository

Follow PLAN.md §7, §8 and §12 and [Add an OpenUI component](../../../README.md#add-an-openui-component). The page `X.md` needs a complete first `tsx` example and `## Props` tables. Then run `pnpm run docs` and `pnpm run verify`.
