---
name: tensquads-ui
description: Build frontend interfaces and OpenUI streams with @tensquads/ui that look like tensquads. Read DESIGN.md first for layouts and visual rules. Covers install, styles, locale and direction, choosing and composing library components, Squadmate, and the OpenUI client and server APIs. Use with the installed ui-sdk skill for UI behavior and components.
---

# Build with tensquads-ui

Use `@tensquads/ui` for shared tensquads and بنّاء interfaces. It provides React components styled with Agent-UI tokens, Squadmate artwork, shared schemas, and an OpenUI Lang renderer and server bridge.

## Read first

**Before you build a screen, read [DESIGN.md](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md)** (also at `/foundations/guide` on the [design system site](https://tensquads-ui-preview.mohanadgh.workers.dev/foundations/guide)). The components alone do not make a tensquads screen: the layout, spacing, type and colour rules do. Follow its "Start here" steps: pick the closest page layout and its reference screen, build only from library components and `--ts-*` tokens, check both locales and themes, and compare your screen with the reference before you finish. For surfaces, follow DESIGN.md sections 3 and 5: the page is the `--ts-canvas` ground, and cards are `--ts-surface` with a subtle line and a small shadow (PLAN.md D51). If your screen has more colour, shadow or borders than the live templates, remove them.

Read the installed [`ui-sdk` skill](../ui-sdk/SKILL.md). It explains UI SDK behaviors, composition, accessibility, testing, and how to build a missing behavior with `@ui-sdk/core`. This skill adds the tensquads library API and conventions; it does not replace the UI SDK guidance.

Read the component contract in the repository's [llms.txt](https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt), then follow its link to the relevant `X.md` page for props and composition. The link points at `main`; for the API of the exact version you installed, read `llms.txt` in that commit.

## Install and style

Install the package from a pinned Git commit:

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

The package builds its distribution during git installation, which requires Node 20.20 or newer. Consumer apps run on Node 20.20 or newer (working on this repository uses Node 26) with React and React DOM 19 as peer dependencies.

Follow the [consumer stylesheet setup](../../../README.md#styles-locale-and-theme): declare `@layer ui-sdk, tensquads;` then import `@tensquads/ui/fonts.css`, `@tensquads/ui/tokens.css`, `@tensquads/ui/styles.css`, and `@tensquads/ui/base.css`. `fonts.css` self-hosts IBM Plex Sans, IBM Plex Sans Arabic, and JetBrains Mono.

Set `lang` and `dir` on `<html>`. Use `data-theme="light"` or `data-theme="dark"`, or leave it unset to follow the system preference. Arabic pages should normally use `lang="ar" dir="rtl"`. Components use logical CSS properties and need no direction provider.

## Choose and compose components

Import React components from `@tensquads/ui/react`, except `Squadmate`, which is also available at `@tensquads/ui/squadmates`.

- Use `Button` for an action or link. Use `Chip` for an action tied to an object identifier.
- Use `Field`, `FieldLabel`, and `Input` for named text inputs. Add `FieldDescription` and `FieldError` where useful.
- Use `Menu` parts for popup actions and `Dialog` parts for modal content.
- Use `Badge` for a short, non-interactive status label.
- Use `Squadmate` for an agent image with a localized accessible name.

Compose each interactive control from the library's component and parts. Preserve UI SDK behavior and props such as `render`, `value`, `onValueChange(value, details)`, and state callbacks. Give every control a visible label or an accessible name. Use React for event handlers, custom compositions, and non-serializable children.

Render menu and select triggers with the library's `MenuTrigger` and `SelectTrigger` from `@tensquads/ui/react` directly, without `render={<Button />}`. Wrapping a `Button` via `render` registers a duplicate agent control. `MenuTrigger` renders a medium `Button` and accepts only `variant` (`"solid"`, `"soft"`, or `"ghost"`); it has no `size` prop. For a compact icon-only trigger, add a scoped rule in your stylesheet (for example `.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger` in `templates/workflow-builder/workflow-builder.css` using `--ts-control-sm` and `--ts-button-sm-*` tokens).

```tsx
<Menu>
  <MenuTrigger variant="ghost" aria-label="Row actions">
    <Icon name="more" size={16} />
  </MenuTrigger>
  <MenuContent>
    <MenuItem value="duplicate">Duplicate</MenuItem>
  </MenuContent>
</Menu>

<Select defaultValue="pisa" placeholder="Choose squadmate">
  <SelectLabel>Squadmate</SelectLabel>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectList>
      <SelectItem value="pisa">
        Pisa
        <SelectItemIndicator />
      </SelectItem>
    </SelectList>
  </SelectContent>
</Select>
```

For a behavior UI SDK provides, wrap the corresponding UI SDK component. Do not copy its implementation or import `internal/*`. When UI SDK has no component for the behavior, use `@ui-sdk/core` primitives as described in the UI SDK skill. Use Agent-UI tokens only and logical CSS properties.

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

## Squadmate

`Squadmate` accepts an `agent` slug, an `AgentState`, a pixel `size`, and a `locale`:

```tsx
import { Squadmate } from "@tensquads/ui/squadmates";

<Squadmate agent="petra" state="planning" locale="ar" size={64} />;
```

Add `animated` to let one squadmate act out its state (D33). Animate only the squadmate that is working or focused; leave squadmates in lists still. Motion stops under reduced motion. See `/foundations/mascots/motion`.

```tsx
<Squadmate agent="petra" state="running" size={96} animated />;
```

Role IDs such as `master` differ from character slugs such as `petra`. Convert with `AGENT_ROLE_TO_SLUG` or `AGENT_SLUG_TO_ROLE` from `@tensquads/ui/schemas`.

## OpenUI in the browser

Use `TensquadsRenderer` from `@tensquads/ui/openui` to render OpenUI Lang text:

```tsx
import { TensquadsRenderer } from "@tensquads/ui/openui";

export function GeneratedPanel({ stream }: { stream: string | null }) {
  return (
    <TensquadsRenderer
      stream={stream}
      locale="ar"
      onError={(errors) => {
        if (errors.length > 0) console.error(errors);
      }}
    />
  );
}
```

The entry also exports `defineComponent`, `getRegisteredComponents`, and `createTensquadsLibrary(locale)`. Definitions use Zod props schemas and React components. The renderer's locale selects the cached library; localize the stream text yourself. OpenUI props must be serializable. Use React when a composition needs callbacks, arbitrary nodes, or client-side actions. `onError` also receives `[]` on a clean render or when errors clear, so check `errors.length > 0` before logging.

OpenUI Lang calls take positional arguments in the exact order of the component's signature in its `X.md` doc. Optional trailing arguments (marked with `?`) may be omitted. Pass `null` to skip a non-nullable optional argument before a later argument; if it has a default, `null` applies that default. For a nullable argument, `null` is a value with the meaning given in the component doc. For example, CompetitorMap uses `null` to hide its radius or clear its selection. Check the component doc before passing `null`.

In development, `@openuidev/react-lang` mounts an OpenUI "Inspect" button on its own. It is a dev tool, not part of your screen. To hide it, add `[data-openui-devtools-root] { display: none; }` to the app's global stylesheet. See [TensquadsRenderer](../../../packages/ui/src/openui/TensquadsRenderer.md#hide-the-openui-inspect-button).

## Templates

Copyable page templates live under `templates/`. They are examples, not package exports.

- Import library parts from `@tensquads/ui/react`, even where the library only re-exports a UI SDK part (for example `Select` and its parts).
- Import icons from `@tensquads/ui/icons`. Do not draw new icons. New glyphs come from a design-system change (PLAN.md D54). Where an approved comp uses a glyph the set does not have, the template keeps that glyph as a local `aria-hidden` SVG with `currentColor` and lists it in its README.
- The one direct UI SDK import in template code is `@ui-sdk/react/agent` (`createAgent`, `registerTools`) for agent tools.
- When copying a template, also copy any sibling template folder it imports (for example, `templates/products/` imports `../app-shell/AppShell`, so copy `templates/app-shell/` next to it and import both `products.css` and `app-shell.css`). `templates/list-detail/` and `templates/team-board/` also need `templates/app-shell/`, and `templates/workflows/` needs `templates/workflow-builder/`.
- Images in `templates/onboarding/data/menus.ts` use `makePhoto`, which accepts either a Vite URL string or a Next.js static image object (`{ src: string }`), so the onboarding template works in both Vite and Next.js without edits.

## Next.js App Router

Follow [Next.js App Router in README.md](../../../README.md#nextjs-app-router) for the complete setup:

- Install from a pinned commit (Node 20.20+ works for consumer apps) and import `fonts.css`, `tokens.css`, `styles.css`, and `base.css` after `@layer ui-sdk, tensquads;` in `app/globals.css`.
- Copy portraits with `npx tensquads-ui copy-portraits public/squadmates/portraits` and wrap the body in `<SquadmatePortraits baseUrl="/squadmates/portraits">` in a server `app/layout.tsx` with `lang` and `dir` on `<html>`. `themeInitScript` sets `data-theme` from the stored choice or the system preference. For a fixed theme, set `data-theme="light"` or `data-theme="dark"` on `<html>` and omit `themeInitScript` and `ThemeToggle`.
- Follow [Client vs. server-safe imports](../../../README.md#nextjs-app-router) for client boundaries and the server-safe export inventory.
- In `app/api/chat/route.ts`, import from `@tensquads/ui/openui/server` and `@tensquads/ui/openui/server/anthropic`.

## OpenUI on the server

Import backend helpers from `@tensquads/ui/openui/server`. That entry does not import React components or create React context, so it runs in Workers and Next.js App Router route handlers. Validate the request, pass the returned `locale` to `buildSystemPrompt` (`useChat` posts `{ locale, turns }`), then stream the provider response:

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

export async function handleOpenUI(request: Request, apiKey: string): Promise<Response> {
  try {
    const { turns, locale } = await readOpenUIRequest(request);
    if (turns.length === 0 || turns.at(-1)?.role !== "user") {
      return new Response("A user turn is required.", { status: 400 });
    }
    const system = buildSystemPrompt({
      locale,
      mode: "chat",
      persona: "You are Petra, the lead squadmate for an online store.",
      extra: "Use StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.",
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

Apps using the Anthropic provider install `@anthropic-ai/sdk` themselves at the tested version `1.10.0`.

See [OpenUI server](../../../README.md#openui-server) for all `buildSystemPrompt` options (`library`, `locale`, `persona`, `extra`, `mode`), steering toward named components via `extra`, accepted turn formats, action conversion, and request caps. Handle `OpenUIServerError` to return its typed code and status. `streamOpenUIResponse` returns a plain text `Response` and closes the provider when the client cancels. `createAnthropicProvider(apiKey, model?, options?)` takes a server-side API key, defaults `model` to `"claude-haiku-5-5"`, and defaults `options.maxTokens` to `1024`. Keep credentials on the server.

To use another model provider or a test double, implement `OpenUIStreamProvider` (`stream(input: { system: string; turns: OpenUIRequestTurn[]; signal?: AbortSignal }): AsyncIterable<string> & { abort?: () => void }`):

- `system` is the prompt from `buildSystemPrompt`; `turns` is `OpenUIRequestTurn[]` (`{ role: "user" | "assistant"; content: string }`, with action turns already converted to `"user"` turns); `signal` is the optional `AbortSignal` from `streamOpenUIResponse`.
- Yield text chunks of OpenUI Lang (or Markdown with fenced ```` ```openui ```` blocks in `"chat"` mode).
- When `signal` aborts, `streamOpenUIResponse` calls only `stream.abort?.()`. A provider without an `abort` hook must watch `signal` itself to stop work. When the client cancels the response or an iterator read fails, the helper calls `stream.abort?.()` and then `iterator.return?.()` to close the iterator.
- If `stream()` throws, `streamOpenUIResponse` rejects. If the first iterator read fails, the helper closes the stream and rejects. Later read failures close the stream and error the `ReadableStream` controller.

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

See [Custom providers in README.md](../../../README.md#custom-providers-openuistreamprovider) for a `fetch`-backed provider example.

For Arabic output, `useChat` sends `locale: "ar"` and `readOpenUIRequest` returns it for `buildSystemPrompt`; pass `locale="ar"` to the renderer and send Arabic user content. See [ChatReply](../../../packages/ui/src/react/ChatReply/ChatReply.md) for rendering chat replies.

## Agent-ready screens

Follow [Agent-ready screens in README.md](../../../README.md#agent-ready-screens) for the exact direct dependency version, how to find it after an upgrade, the client-only bridge, and WebMCP registration.

Worked examples in this repository:

- [templates/dashboard/agent.ts](../../../templates/dashboard/agent.ts): `createAgent`, `registerTools`, and `useDashboardAgentTools` with `allow: (step) => !step.confirm`.
- [templates/workflow-builder/agent.ts](../../../templates/workflow-builder/agent.ts): `createAgent`, `registerTools`, and a host confirm handler (`setBuilderAgentConfirmHandler`) for scripted deletes.

That section owns the host approval policy, the actions that need a person, and the snapshot naming rule for custom primitives. Use its refusal-only setup and a host-owned approval dialog; the upstream `ui-sdk` skill's default prompts inside `allow`. Follow the linked component references for each action's confirmation contract.

## Add a component

Follow PLAN.md §7, §8, §12, [Add an OpenUI component](../../../README.md#add-an-openui-component), and the D20 screenshot policy:

1. Add `X.tsx`, `X.test.tsx`, and `X.md` under `packages/ui/src/react/<Name>/`.
2. For an OpenUI component, also add:
   - `X.openui.schema.ts` — server-safe spec exporting `<Name>OpenUISpec` (`name`, `description`, `props`) using `zod` only (no React, no `"use client"`).
   - `X.openui.ts` — starts with `"use client";`, spreads `<Name>OpenUISpec`, adds `component`, and calls `registerComponent`.
   - English and Arabic fixture files (`X.fixture.en.txt` and `X.fixture.ar.txt`).
   - An import and entry in `packages/ui/src/openui/server/registry.ts` and a side-effect import in `packages/ui/src/openui/registry.ts`.
   If the component has no OpenUI definition, explain why in `X.md`.
3. Test keyboard and focus behavior, all documented states, and the OpenUI round trip in both locales.
4. Add preview coverage for English/LTR and Arabic/RTL in light and dark themes. Check mobile overflow and accessibility.
5. Use Agent-UI tokens only. Keep screenshots as CI artifacts for review; do not add pixel comparisons or committed baselines.
6. Regenerate `llms.txt` and the README component table with `pnpm run docs`, then run `pnpm run verify`.
