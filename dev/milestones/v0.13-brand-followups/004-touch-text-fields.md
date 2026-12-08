---
id: 004
title: 16 px text fields on touch screens
milestone: v0.13-brand-followups
category: library
priority: high
files: ["packages/ui/src/**", "templates/**", "e2e/**", "DESIGN.md", "llms.txt"]
---

PLAN.md D57. Stop iOS Safari from zooming the page when a person taps a text field.

## Acceptance criteria
- [ ] One shared rule inside `@media (pointer: coarse)` sets the font size and line height of every text-entry control from the `text-md` token (16 px). Cover Input, Textarea, the Chat composer, search fields (including the RecordTable search), Combobox, Autocomplete, NumberInput, CurrencyInput, PhoneInput, PasswordInput, OtpInput, TimeInput, TokenInput, InlineEdit, the CommandPalette input, the RecordTable cell editors and the RecordTable filter value field. List each control in the PR. No text-entry control stays under 16 px on a touch screen.
- [ ] Sizes with a fine pointer (desktop) do not change.
- [ ] No text is clipped on a touch screen. A field may grow taller. Layouts at 390 px still have no overflow.
- [ ] The viewport meta keeps user zoom: no `maximum-scale` and no `user-scalable=no`.
- [ ] DESIGN.md states the touch rule next to the type sizes.
- [ ] A new e2e spec emulates a touch screen in Chromium (`hasTouch` and `isMobile`). It first confirms that `(pointer: coarse)` matches in the page. Then it checks that the computed `font-size` is 16 px for each control on its component page, and 14 px with a fine pointer. D57 allows this computed-style check. The spec runs in `en` and light only.
- [ ] `pnpm run check` passes. The new spec and the smoke checks for the changed component pages pass.
