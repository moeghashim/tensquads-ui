---
id: 007
title: Install a ready-made package in seconds
milestone: v0.27-super-admin
category: tooling
priority: high
files: ["scripts/**", "packages/ui/src/cli/**", "apps/preview/scripts/**", "apps/preview/src/**", "package.json", "README.md", "llms.txt", ".agents/skills/tensquads-ui/SKILL.md", "dev/**"]
---

An install from the Git address builds the package on the machine of the user and takes 45 to 55 seconds. Every agent in the tests of v0.26 reported it. A packed file that is already built needs no build. The repository is public, so a GitHub release can carry the file. This needs no npm account, secret or new service. Publishing to the npm registry stays Moe's decision.

- [ ] One command builds and packs the file, `tensquads-ui.tgz`, and checks its content: the built code, styles, templates, component pages, the command line tool and the notices are in it, and no test, fixture source or secret is.
- [ ] The orchestrator publishes the file as an asset of a GitHub release. README says how. The builder does not publish.
- [ ] Every place that tells a person or an agent how to install uses one shared address, made at one place in the source: `/start.md`, `/llms.txt`, the Get started page, the agent prompt, README, the skill and the messages of the command line tool. The address names one version, so that a lock file stays valid. The Git address stays in README as a second way.
- [ ] A release gets its own package version. The version in `package.json`, the tag and the address agree, and a check proves it.
- [ ] The consumer tests install the packed file with npm and pnpm. Measure the time from an empty folder with a cold and a warm cache. Target: 15 seconds or less for this package on a normal connection.
- [ ] No new dependency.
