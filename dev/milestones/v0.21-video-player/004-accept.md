---
id: 004
title: Acceptance and milestone close
milestone: v0.21-video-player
category: accept
priority: high
files: ["PLAN.md", "dev/milestones.json", "dev/milestones/v0.21-video-player/**"]
---

Verify the full CI plan on the milestone PR into `main`, merge it, deploy the preview and close `v0.21-video-player`. Fable wrote this file on 2026-12-21 as a record.

## Outcome (recorded by Fable on 2026-12-21)
- PR #319 merged to `main` on 2026-12-17 as d4e6fa9f. The preview was deployed from that commit (Cloudflare version 012b2f2b).
- CI run 49995578171 passed on the merged head ad23105a at its first attempt. An earlier head (614734bd) failed `e2e/video-player.spec.ts` ("RTL reverses arrow seek direction"): a seek before the media was seekable went back to 0. ad23105a fixed the cause in the component (the seek waits until the media is seekable).
- Codex reviewed ba1d321c and had two P2 findings: `videoSrc` was missing from the GenerationQueue OpenUI schema, and caption files on another origin did not load. 5f5aa04f answered both. Three later commits (5f5aa04f, 614734bd, ad23105a) merged without a Codex review.
- Fable reviewed those three commits on 2026-12-21 and found four problems. PR #323 fixes them:
  1. The player set `crossorigin="anonymous"` whenever a caption track had an absolute URL. A video host that does not allow the request then failed to load the video, and a consumer could not turn that off. Now the player tries CORS mode first and loads the video once more without it when the first load fails before metadata. An explicit `crossOrigin` prop gets no second load.
  2. `VideoPlayer.md` did not document `crossOrigin`.
  3. No unit test covered `crossOrigin` or the deferred seek.
  4. `GenerationQueue.openui.schema.ts` had its own, looser URL rule. It now uses `isSafeMediaUrl`.
- The `no-mistakes` review of PR #323 found more, and the same PR fixes it:
  - A caption track that failed to load still showed as on in the Captions button. Failed tracks are now left out, and the button is not offered when no track can load.
  - A video or track that failed before hydration was not seen. The player now reads the native state once when it attaches to a video element.
  - React passes a `<source>` or `<track>` error up to the video's `onError`. On `main` the first failed source in a list showed the unavailable message. Now only the video's own error and the last source count.
- PR #323 also fixes a flaky test at its cause: `e2e/find-by-task.spec.ts` ran its axe scan while the search dialog still animated. It now waits for animations to settle first (D49).
- Process: the task branches went into the milestone branch without task PRs. The `no-mistakes` gate ran for tasks 002 and 003.
- The temporary worktrees and branches were removed on 2026-12-21.
