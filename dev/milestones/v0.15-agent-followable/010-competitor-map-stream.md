---
id: 010
title: CompetitorMap keeps rendering while its OpenUI props stream in
milestone: v0.15-agent-followable
category: component
priority: medium
files: ["packages/ui/src/react/CompetitorMap/**", "llms.txt"]
---

v0.14 task 008 fixed this for `WebsiteBuildFrame` (#262). `CompetitorMap.openui.ts` still parses its props with the full schema on every streamed chunk, so it can throw on a half-streamed `places` array before the stream ends.

## Acceptance criteria
- [ ] `CompetitorMap.openui.ts` follows the `WebsiteBuildFrame.openui.ts` pattern. It reads `useIsStreaming()` and uses `safeParse`. While streaming, it keeps the last props that parsed. It throws only when the stream has ended and the props are still invalid. It renders nothing until the first valid parse.
- [ ] The existing late-initial-value keying still works, and a reader's selection survives a chunk that does not change the selected id.
- [ ] A unit test streams the program in chunks that cut through the `places` array and asserts no error and a final map with every pin. A second test checks that invalid props still throw after the stream ends.
- [ ] `pnpm run check` passes. The OpenUI round-trip fixtures for CompetitorMap pass.
