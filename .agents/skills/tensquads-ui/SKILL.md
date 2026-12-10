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

The package builds its distribution during installation. React and React DOM 19 are peer dependencies.

Follow the [consumer stylesheet setup](../../../README.md#styles-locale-and-theme), including document defaults from `@tensquads/ui/base.css`.

Set `lang` and `dir` on `<html>`. Use `data-theme="light"` or `data-theme="dark"`, or leave it unset to follow the system preference. Arabic pages should normally use `lang="ar" dir="rtl"`. Components use logical CSS properties and need no direction provider.

## Choose and compose components

Import React components from `@tensquads/ui/react`, except `Squadmate`, which is also available at `@tensquads/ui/squadmates`.

- Use `Button` for an action or link. Use `Chip` for an action tied to an object identifier.
- Use `Field`, `FieldLabel`, and `Input` for named text inputs. Add `FieldDescription` and `FieldError` where useful.
- Use `Menu` parts for popup actions and `Dialog` parts for modal content.
- Use `Badge` for a short, non-interactive status label.
- Use `Squadmate` for an agent image with a localized accessible name.

Compose each interactive control from the library's component and parts. Preserve UI SDK behavior and props such as `render`, `value`, `onValueChange(value, details)`, and state callbacks. Give every control a visible label or an accessible name. Use React for event handlers, custom compositions, and non-serializable children.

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
  return <TensquadsRenderer stream={stream} locale="ar" onError={(errors) => console.error(errors)} />;
}
```

The entry also exports `defineComponent`, `getRegisteredComponents`, and `createTensquadsLibrary(locale)`. Definitions use Zod props schemas and React components. The renderer's locale selects the cached library; localize the stream text yourself. OpenUI props must be serializable. Use React when a composition needs callbacks, arbitrary nodes, or client-side actions.

In development, `@openuidev/react-lang` mounts an OpenUI "Inspect" button on its own. It is a dev tool, not part of your screen. To hide it, add `[data-openui-devtools-root] { display: none; }` to the app's global stylesheet. See [TensquadsRenderer](../../../packages/ui/src/openui/TensquadsRenderer.md#hide-the-openui-inspect-button).

## Next.js App Router

Built library modules that use React state, effects, refs, context, browser APIs, or UI SDK client parts carry `"use client"`. Server Components can render components from `@tensquads/ui/react` and `@tensquads/ui/squadmates` directly, and non-React exports such as `themeInitScript` import cleanly in `app/layout.tsx`.

- Import `@tensquads/ui/fonts.css`, `@tensquads/ui/tokens.css`, `@tensquads/ui/styles.css`, and `@tensquads/ui/base.css` in `app/globals.css` after `@layer ui-sdk, tensquads;`.
- Run `npx tensquads-ui copy-portraits public/squadmates/portraits` and wrap the layout body in `<SquadmatePortraits baseUrl="/squadmates/portraits">`.
- Interactive template files in `templates/` carry `"use client"`, so a server page can render them directly.
- In route handlers (`app/api/*/route.ts`), import from `@tensquads/ui/openui/server` and call `buildSystemPrompt({ locale })` without importing `@tensquads/ui/openui`.

## OpenUI on the server

Import backend helpers from `@tensquads/ui/openui/server`. That entry does not import React components or create React context, so it runs in Workers and Next.js App Router route handlers. Validate the request, build a prompt for the same locale as the client, then stream the provider response:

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
    const { turns } = await readOpenUIRequest(request);
    if (turns.length === 0 || turns.at(-1)?.role !== "user") {
      return new Response("A user turn is required.", { status: 400 });
    }
    const locale = "ar" as const;
    const system = buildSystemPrompt({ locale });
    const provider = createAnthropicProvider(apiKey);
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

See [OpenUI server](../../../README.md#openui-server) for accepted turn formats, action conversion, and request caps. Handle `OpenUIServerError` to return its typed code and status. `streamOpenUIResponse` returns a plain text `Response` and closes the provider when the client cancels. `createAnthropicProvider` takes a server-side API key and defaults to `claude-haiku-5-5`. Implement `OpenUIStreamProvider` to use another provider. Keep credentials on the server.

For Arabic output, use `locale: "ar"` for both prompt and renderer, and send Arabic user content. See [OpenUI server](../../../README.md#openui-server) for prompt mode selection and [ChatReply](../../../packages/ui/src/react/ChatReply/ChatReply.md) for rendering chat replies.

## Agent-ready screens

Follow [Agent-ready screens in README.md](../../../README.md#agent-ready-screens) for the exact direct dependency version, how to find it after an upgrade, the client-only bridge, and WebMCP registration.

That section owns the host approval policy, the actions that need a person, and the snapshot naming rule for custom primitives. Use its refusal-only setup and a host-owned approval dialog; the upstream `ui-sdk` skill's default prompts inside `allow`. Follow the linked component references for each action's confirmation contract.

## Add a component

Follow PLAN.md §12 and the D20 screenshot policy:

1. Add `X.tsx`, `X.openui.ts`, `X.test.tsx`, and `X.md`. Explain in `X.md` if it has no OpenUI definition.
2. Add English and Arabic fixture files and register the definition.
3. Test keyboard and focus behavior, all documented states, and the OpenUI round trip in both locales.
4. Add preview coverage for English/LTR and Arabic/RTL in light and dark themes. Check mobile overflow and accessibility.
5. Use Agent-UI tokens only. Keep screenshots as CI artifacts for review; do not add pixel comparisons or committed baselines.
6. Regenerate `llms.txt` and the README component table with `pnpm run docs`, then run `pnpm run verify`.
