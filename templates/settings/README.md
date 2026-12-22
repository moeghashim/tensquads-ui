# Settings

Show existing workspace rules, an edit form and operating limits.

## What it shows

A workspace policy screen with a rulebook `Card` of toggleable `Switch` rows, an accessible `Form` for adding a new rule (with `Field`, `Input` and approval-mode `SegmentedControl`) and a read-only operating limits `Card`. Follows [Rules](../../design/screens/Rules.dc.html) and the [settings layout](../../DESIGN.md#44-settings-and-forms).

## Files

- `Settings.tsx` — Renders `Settings`, `settingsCopy` defaults and `SettingsProps`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `settings.css` — Two-column form and limits grid (`3fr` / `2fr`), rule row spacing and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/settings/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./settings.css";
```

Omit `../app-shell/app-shell.css` if you mount `Settings` inside your own shell.

The page:

```tsx
import { Settings } from "./Settings";

export default function Page() {
	return <Settings locale="en" />;
}
```

With the side navigation, run `npx tensquads-ui add app-shell` for its files and style line, then use this page:

```tsx
import { AppShell } from "../app-shell/AppShell";
import { Settings } from "./Settings";

export default function Page() {
	return (
		<AppShell locale="en" current="rules">
			<Settings locale="en" />
		</AppShell>
	);
}
```

## Data

Sample rules and localized labels live in `templates/settings/Settings.tsx` (`settingsCopy`). Operating limit amounts are defined in `Settings` in the same file. Pass `SettingsProps` to wire persistence:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized headings, form labels, default rules and operating limit labels.
- `rules`: list of `{ id, name, detail, enabled }` rules; pass `[]` to show the `EmptyState`.
- `saved`: boolean showing the saved confirmation `Badge`.
- `onToggleRule(id, enabled)`: callback when a rule `Switch` changes.
- `onSave({ name, approval, enabled })`: callback when the New rule form submits.

Operating limit amounts are hardcoded in `Settings.tsx`: USD 50 per refund, USD 200 for daily ad spend and USD 500 for stock reorders. To use your workspace limits or currency, change the copied component's limit values and number formatter. Passing `copy` changes their labels only.

## Components used

- `PageHeader` — Rules title and workspace policy description.
- `Card` — groups existing rules, the New rule form and workspace limits.
- `Switch` — enables or pauses each rule in place.
- `Form`, `Field`, `Input` — accessible form and labeled single-line input for the rule title.
- `SegmentedControl` — chooses between Ask me first and Within limit approval modes.
- `Button`, `Badge`, `EmptyState` — Save rule submit button, saved confirmation badge and empty rulebook guidance.

## Layout

- Desktop (`> 60rem` / `960px`): full-width rulebook `Card` above a two-column grid (`minmax(0, 3fr) minmax(0, 2fr)`) pairing the New rule form beside operating limits.
- Mobile (`<= 60rem` / `960px`): stacks into a single column (`minmax(0, 1fr)`) with full-width controls and zero horizontal overflow.

## Motion and reduced motion

`SegmentedControl` uses a sliding indicator (`--ts-duration-basic`), and `Switch` thumbs and the Save rule button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, the indicator snaps directly and switches cross-fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Rule rows, switches, segmented controls, form fields and labels mirror automatically through logical CSS properties.

## Accessibility

- Every `Switch` is labelled by its rule name; the rule input uses `Field` and `FieldLabel`; `SegmentedControl` carries a group label.
- Submitting the form announces the saved state cleanly via the visible `Badge`.
- Keyboard users move across switches, form inputs, segmented options (arrow keys) and the submit button with Tab, Space and Enter.
