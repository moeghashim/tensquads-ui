---
id: 006
title: Calmer guides on the Nodes, Chat and dashboard demos
milestone: v0.17-ux-upgrade
category: site
priority: medium
files: ["apps/preview/src/**", "templates/workflow-builder/**", "templates/dashboard/**", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

PLAN.md D63 upgrade 8. Evidence: `screenshots/before/nodes-390-en-light.png`, `chat-390-en-light.png`, `dashboards-home-390-en-light.png`. Runs in parallel with 002.

## Acceptance criteria

### Nodes
- [ ] On first entry the graph fits the canvas, at 1440 and 390 px, in both directions. Use Canvas's public `viewport` and `onViewportChange` (zoom stays within 50–200%). Do not change the Canvas API.
- [ ] One "Show next step" hint is anchored to the selected node. Escape dismisses it and returns focus. The full Guide stays available from the header and no longer pushes the canvas down on phones.

### Chat
- [ ] The page has one Replay control. The numbered guide follows the active reply.

### Dashboards
- [ ] Implementation notes move behind a "How it works" disclosure. The approval restriction stays visible.

### Docs and tests
- [ ] Update the Markdown twins and template READMEs that describe these pages. Rebuild `llms.txt` if it changes.
- [ ] `e2e/nodes-builder.spec.ts`, `e2e/chat-demo.spec.ts`, `e2e/dashboard-demos.spec.ts` and the smoke specs for `/nodes`, `/chat` and `/dashboards/home` pass, with new assertions for the fit, the hint, the single Replay and the disclosure.
