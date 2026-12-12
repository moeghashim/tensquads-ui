---
id: 005
title: A working Get started, and the interactive home card
milestone: v0.17-ux-upgrade
category: site
priority: high
files: ["apps/preview/src/**", "apps/preview/vite.config.ts", "README.md", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

PLAN.md D63 upgrades 6 and 3 (Home, reworked). There is no comp for the home card: D63 is the contract, and the home stays as D40 describes. Evidence: `screenshots/before/get-started-390-en-light.png`, `foundations-1440-en-light.png`, `home-390-en-light.png`. Starts after 002 merges.

## Acceptance criteria

### Get started
- [ ] The page offers two paths, "New app" and "Existing app", in both languages. Each path shows its steps in order.
- [ ] The install line on Get started and on Home shows the commit of the deployed build. The build reads the commit at build time (for example a Vite `define` from `git rev-parse HEAD`). It shows `<commit-sha>` only when the build cannot read a commit, and the copy says what to do then.
- [ ] A live Button with its focus ring sits beside the stylesheet setup and the locale setup, to prove the setup. Each setup rule links to its Foundations page.
- [ ] The equivalent agent instructions open on demand (a disclosure) and match the README setup exactly.
- [ ] The Markdown twin of Get started matches the page. Rebuild `llms.txt` if it changes.

### Home (D63 "3 Home (reworked)")
- [ ] Keep the D40 home: the centered hero with "UI components for people and agents", the install line, the component wall, the stats strip and Stream to screen.
- [ ] Petra's refund card in the wall becomes interactive. Approve or Decline resolves only the sample. A receipt fades in (D36 enter, a fade under reduced motion) with Undo and "See how it works", which opens the ApprovalCard page. Focus moves to the receipt; Undo restores the card and returns focus to the button that was pressed.
- [ ] Nothing is stored and nothing goes into the URL.
- [ ] The header theme switch keeps light, dark and system.

### Tests
- [ ] `e2e/get-started.spec.ts` covers both paths, the install line (a full SHA, or the fallback when no commit is known) and the agent disclosure.
- [ ] One e2e test (en light) for the home card: Approve, receipt, Undo, focus return; and Decline.
- [ ] The smoke specs for `/` and `/get-started` pass.
