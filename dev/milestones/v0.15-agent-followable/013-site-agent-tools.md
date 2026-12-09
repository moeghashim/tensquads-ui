---
id: 013
title: Site agent tools and the scripted "Watch Petra build" run (D31)
milestone: v0.15-agent-followable
category: site
priority: high
files: ["templates/workflow-builder/**", "templates/dashboard/**", "apps/preview/src/**", "e2e/**", "README.md", "llms.txt"]
---

After tasks 011 and 012. PLAN.md D31 and D61. This is `dev/milestones/v0.3-agent/002-site-agent-tools.md`, which was never built, updated to the current rules. The builder now lives in `templates/workflow-builder/`, so the agent wiring goes there and is documented in its README.

## Acceptance criteria
- [ ] The builder template and `/dashboards/home` each create one bridge in the browser. Each registers WebMCP tools with `registerTools(agent, { allow: (step) => !step.confirm })`, and removes them when the person leaves the page. Browsers without `document.modelContext` see no change. Put the wiring in a small client-only file in the template, so a host can copy it, and document it in the README.
- [ ] The builder has a "Watch Petra build" button. It runs a scripted list of `agent.act` steps at a readable pace: insert an agent node, rename it, connect it, move it. Petra's `Squadmate` is shown in the planning and running states. Each action gets a step row in a small side log; use `AgentRun` or `ActivityFeed`, not a new design. There is no model, no network and no API key (D21). The person can stop the run, and every step goes through undo history.
- [ ] The script includes one delete. The run asks the page's confirmation dialog (the library `AlertDialog`) with the confirm sentence, waits for the person's answer, and logs it.
- [ ] On `/dashboards/home`, a short note says that an assistant in a WebMCP browser can read the dashboard and answer questions, and cannot approve money without the owner.
- [ ] Both locales and themes work. Under reduced motion the steps show without animation.
- [ ] E2E:
  - the scripted run completes and the final graph matches;
  - the delete waits for confirmation, and Cancel keeps the node;
  - `registerTools` is called when `modelContext` is stubbed, and its cleanup runs on navigation;
  - axe passes, and nothing overflows at 390 px.
