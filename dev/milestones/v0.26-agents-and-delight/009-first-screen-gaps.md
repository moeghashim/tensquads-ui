---
id: 009
title: The gaps that two fresh agents found
milestone: v0.26-agents-and-delight
category: agents
priority: high
files: ["package.json", "packages/ui/src/{react,styles,lib}/**", "scripts/**", "apps/preview/src/routes/__root.tsx", "apps/preview/scripts/site-markdown.ts", "e2e/**"]
---

On 2026-12-22 two fresh agents (Claude Sonnet 5.6 and GPT-6.3 Astra) built the coffee shop screen from a preview address. Both had a correct screen in less than three minutes, with no wrong prop and no read of `node_modules`. This task removes what still cost them time or left a fault. A template for this screen is task 010.

- [x] **Smaller apps.** An app that uses seven components loads 1,532 kB of script (503 kB with gzip), because the package does not tell bundlers that its modules have no side effects. With a `sideEffects` list in `package.json` the same app is 537 kB (193 kB with gzip) and loads nothing of OpenUI. Set the list correctly: each file that does have a side effect stays in it. A check in the repository builds a small app from the packed package and fails when a simple screen contains OpenUI or three.js in its entry script.
- [x] **No Inspect button.** An app that does not render OpenUI does not show the OpenUI Inspect button in development. An app can still turn it on. `TensquadsRenderer.md` and the start page say how.
- [x] **BarChart, labels.** Each category label is centred under its bar, also the first and the last, at each width and in both directions. A label is not cut at the edge.
- [x] **BarChart, narrow.** When the chart must scroll, it starts at the newest point, in both directions.
- [x] **Dollars in Arabic.** A US dollar amount in Arabic reads `US$`, not `$US`, in every component that formats an amount or shows an amount that the host formatted: `ApprovalCard`, `StatTile`, `BarChart` and the others with money.
- [x] **The home page leads to the start page.** The HTML names `/start.md` before the styles and scripts, in `<head>`, and in one link near the start of `<body>`. `/index.md` links `/start.md` and `/llms.txt` in its first lines.
- [x] **The start page chooses better.** The table names `TaskQueue` for tasks with progress and `LiveRuns` for a live list. It says when a page needs the app shell and when it does not, and the prompt on Get started says the same. It says that the guide and `llms-full.txt` are long and not needed for one screen. The example uses one currency and a task number that a person can read. It is still 5 KB or less.
- [x] No new export, prop, token or dependency. No visual change except the ones above.
