---
id: 004
title: Give it to your agent in one click
milestone: v0.26-agents-and-delight
category: site
priority: medium
files: ["apps/preview/src/routes/{get-started,components.$name,templates.$name}.tsx", "apps/preview/src/copy/**", "apps/preview/src/template-readme.ts", "apps/preview/src/template-catalog.ts", "e2e/**"]
---

- [ ] The prompt that "Copy prompt" gives on component and template pages uses `/start.md` and the commands of task 002. It is short, and a fresh agent can finish the job from it alone.
- [ ] Get started opens with the same prompt for a new app, before the manual steps. Both languages.
- [ ] A template page shows the `add` command with a copy button above its code.
- [ ] Copying gives a clear, quiet confirmation, also for assistive technology.
