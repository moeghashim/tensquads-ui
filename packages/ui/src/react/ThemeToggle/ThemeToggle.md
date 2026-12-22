# ThemeToggle

Import `ThemeToggle` from `@tensquads/ui/react`. It switches between light and dark themes. The uncontrolled version uses `themePreference` to set `data-theme` on `<html>` and save the choice as `tensquads.theme`. A controlled version calls `onValueChange` and does not read or write browser state.

```tsx
import { ThemeToggle } from "@tensquads/ui/react";
import { useState } from "react";

export function PreviewThemeToggle() {
	const [theme, setTheme] = useState<"light" | "dark">("light");
	return <ThemeToggle value={theme} onValueChange={setTheme} />;
}
```

ThemeToggle has no OpenUI definition. It is application chrome with callbacks and cannot be streamed (D28).

Without a saved choice, uncontrolled mode follows the operating system when the shared preference first initializes. Later mounts keep the session's choice, including when storage is blocked. Hosts can import `themePreference` from the same entry, read `themePreference.get().value`, and call `themePreference.set("dark")` or `themePreference.set("light")`.

Pass `value="light"` or `value="dark"` for controlled mode. Update the host's theme in `onValueChange(next)` and pass the new value back. The callback also runs after an uncontrolled press. `locale` defaults to `"en"`; use `"ar"` for Arabic names. Override either name with `labels={{ toLight: "Use light theme", toDark: "Use dark theme" }}`. The entry exports `ThemeToggleProps` and `ThemeToggleLabels`.

The sun shows the light state and the moon shows the dark state. The accessible name describes the next action. The button has no `aria-pressed`. Uncontrolled server rendering and the first hydration render show the light icon; after mount the button shows the current preference.

## Props

`ThemeToggle` also forwards the other `Button` props, except `children`, `aria-label`, `variant`, `size` and `iconOnly`.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `"light" \| "dark"` | No | — | Controlled theme; the component then reads and writes no browser state. |
| `onValueChange` | `(next: "light" \| "dark") => void` | No | — | Called on press with the next theme. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the accessible names. |
| `labels` | `Partial<ThemeToggleLabels>` | No | — | Replaces the accessible names. |
| `disabled` | `boolean` | No | — | Disables the button. |
| `pill` | `boolean` | No | — | Rounded pill shape, as on `Button`. |

### ThemeToggleLabels

`labels` takes any part of these fields.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `toLight` | `string` | Yes | Name when a press selects light. |
| `toDark` | `string` | Yes | Name when a press selects dark. |

Add `themeInitScript` to the document head so the saved choice or operating system preference is applied before first paint.

In a TanStack Start root document, render the script before `HeadContent`:

```tsx
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import { themeInitScript } from "@tensquads/ui/react";

function Document({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

export const Route = createRootRoute({ shellComponent: Document });
```

In a Next.js App Router server layout (`app/layout.tsx`), `themeInitScript` is server-safe and renders in `<head>` with `suppressHydrationWarning` on `<html>`:

```tsx
import { themeInitScript } from "@tensquads/ui/react";
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

The UI SDK preference handles blocked storage without stopping the theme change. `themeInitScript` also catches storage errors and falls back to the operating system preference.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) and Icon swap (`--ts-duration-enter`, `--ts-ease-pop`) between the sun and moon icons. Reduced motion replaces scale with a fade. Motion recipes adapt ideas from UI Stacks.
