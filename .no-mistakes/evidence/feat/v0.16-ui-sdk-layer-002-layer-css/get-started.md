# Give your agent the UI contract

Install the shared components, add their styles, and give your coding agent the project skills and component index.

## Install from a pinned commit

Pin the dependency to a commit on main so installs resolve to the same library version. Replace <commit-sha> with that commit.

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

Consumer apps run on Node 20.20 or newer (working on this repository uses Node 26) with React and React DOM 19 as peer dependencies. Git installation builds the package and requires Node 20.20 or newer.

## Load the styles

Add this to the consumer app's global stylesheet. Import layer.css first (above tailwindcss when used), then fonts, tokens, component styles, and base.css document defaults.

```css
@import "@tensquads/ui/layer.css";
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
```

fonts.css self-hosts IBM Plex Sans, IBM Plex Sans Arabic, and JetBrains Mono. Set lang and dir on the html element. themeInitScript sets data-theme from the stored choice or the system preference. For a fixed theme, set data-theme to light or dark on html and omit themeInitScript and ThemeToggle.

## Install the agent skills

The repository keeps both skills under .agents/skills. The tensquads-ui skill builds on the UI SDK skill.

- `.agents/skills/tensquads-ui/SKILL.md` — Library usage, component selection, and OpenUI guidance.
- `.agents/skills/ui-sdk/SKILL.md` — UI SDK composition, behavior, accessibility, and testing guidance.

```sh
npx skills@latest add moeghashim/tensquads-ui --skill tensquads-ui
npx skills@latest add vercel-labs/ui --skill ui-sdk
```

Run these commands from your agent's supported skills setup. They install the repository's tensquads-ui skill and the UI SDK skill from vercel-labs/ui.

[Read the component index in llms.txt](https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt)

## Use components in React

Import components from the public React entry and compose them in your screen.

```tsx
import { Button, Field, FieldLabel, Input } from "@tensquads/ui/react";

export function ProfileForm() {
  return (
    <form>
      <Field name="displayName">
        <FieldLabel>Display name</FieldLabel>
        <Input placeholder="Your name" />
      </Field>
      <Button type="submit">Save profile</Button>
    </form>
  );
}
```

## Render streamed UI

Render a standalone OpenUI Lang stream with TensquadsRenderer from @tensquads/ui/openui, or render mixed Markdown and fenced openui chat replies with ChatReply and useChat from @tensquads/ui/react.

```tsx
import { TensquadsRenderer } from "@tensquads/ui/openui";

export function GeneratedPanel({ stream }: { stream: string | null }) {
  return (
    <TensquadsRenderer
      stream={stream}
      locale="en"
      onError={(errors) => {
        if (errors.length > 0) console.error(errors);
      }}
    />
  );
}
```

Pass the active locale prop (en or ar) to TensquadsRenderer or ChatReply. Guard onError with errors.length > 0 because the renderer also calls it with an empty array on a clean render or when errors clear. In chat screens, useChat posts { locale, turns } to your endpoint and ChatReply forwards block actions via onAction.

```openui
root = Card("Store summary", "Today", null, [status, orders])
status = Badge("Ready", "success")
orders = StatTile("Orders", "142")
```

Put each OpenUI Lang statement on its own line and pass named statements in a container's children array. Write root first so the outer shell renders while later statements stream in.

## Stream UI from a Worker

A server agent validates turns with readOpenUIRequest (which returns locale posted by useChat), builds the prompt with buildSystemPrompt, and streams OpenUI Lang as plain text.

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

type Env = { ANTHROPIC_API_KEY: string };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const { turns, locale } = await readOpenUIRequest(request);
      if (turns.length === 0 || turns.at(-1)?.role !== "user") {
        return new Response("A user turn is required.", { status: 400 });
      }
      const system = buildSystemPrompt({ locale });
      const provider = createAnthropicProvider(env.ANTHROPIC_API_KEY);
      return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
    } catch (error) {
      if (error instanceof OpenUIServerError) {
        return Response.json({ error: error.code }, { status: error.status });
      }
      throw error;
    }
  },
};
```

Apps that use the Anthropic provider install @anthropic-ai/sdk themselves. This example uses version 1.10.0. Pass model and { maxTokens } to createAnthropicProvider when you need longer replies.

buildSystemPrompt accepts locale, mode (ui or chat), library, persona, and extra (use extra to steer the model toward named components). Store ANTHROPIC_API_KEY as a Worker secret and keep credentials out of browser code.

## Next.js App Router

Install the pinned commit, import the four stylesheets in app/globals.css, run npx tensquads-ui copy-portraits public/squadmates/portraits, and wire themeInitScript and SquadmatePortraits in app/layout.tsx. themeInitScript sets data-theme from the stored choice or the system preference. For a fixed theme, set data-theme on html and omit themeInitScript and ThemeToggle.

```tsx
import { themeInitScript } from "@tensquads/ui/react";
import { SquadmatePortraits } from "@tensquads/ui/squadmates";
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>
      </body>
    </html>
  );
}
```

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "missing_api_key" }, { status: 500 });
  }
  try {
    const { turns, locale } = await readOpenUIRequest(request);
    if (turns.length === 0 || turns.at(-1)?.role !== "user") {
      return Response.json({ error: "missing_user_turn" }, { status: 400 });
    }
    const system = buildSystemPrompt({
      locale,
      mode: "chat",
      persona: "You are Petra, the lead squadmate for an online store.",
      extra: "Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.",
    });
    const provider = createAnthropicProvider(apiKey, "claude-haiku-5-5", { maxTokens: 2048 });
    return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
  } catch (error) {
    if (error instanceof OpenUIServerError) {
      return Response.json({ error: error.code }, { status: error.status });
    }
    throw error;
  }
}
```

Built interactive modules carry "use client", so Server Components can render them with serializable props; keep event handlers, render props, and client helpers in "use client" wrappers. themeInitScript, SQUADMATES, tokens, schemas, icons, workflow geometry helpers, and @tensquads/ui/openui/server stay server-safe.

When copying a template, copy any sibling template folder it imports (such as templates/app-shell). Onboarding images use makePhoto, which accepts both Vite URL strings and Next.js static image objects, so templates/onboarding works in both without edits.

## Agent-ready screens

Components work with UI SDK's agent bridge (createAgent and registerTools from @ui-sdk/react/agent). Install @ui-sdk/react at the exact version @tensquads/ui pins (0.1.0-beta.25) so both share one copy of @ui-sdk/core.

```sh
pnpm add -E @ui-sdk/react@0.1.0-beta.25
```

```ts
"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";

export const agent = createAgent({
  allow: (step) => !step.confirm,
});

export const unregisterAgentTools = registerTools(agent, {
  allow: (step) => !step.confirm,
});
```

Create the bridge once in a client-only module and keep WebMCP tools refusal-only with allow: (step) => !step.confirm. Money, approval, delete, unpublish, and bulk-apply actions carry data-agent-confirm so the bridge refuses them until a person approves in a host-owned dialog; mark any financial or destructive controls you compose yourself with data-agent-confirm.

- [Read Agent-ready screens in README.md](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens)
- [templates/dashboard/agent.ts (refusal-only WebMCP hook)](https://github.com/moeghashim/tensquads-ui/blob/main/templates/dashboard/agent.ts)
- [templates/workflow-builder/agent.ts (scripted host confirm handler)](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/agent.ts)
