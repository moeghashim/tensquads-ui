# v0.21 — Video player and media preview (D67)

Add a first-class, token-only, OpenUI-streamable `VideoPlayer` component and wire optional hover-preview and lightbox playback into `GenerationQueue`.

## Tasks
1. `001-plan.md` — D67 recorded in `PLAN.md`, demo media generated in `apps/preview/public/media/`.
2. `002-video-player-component.md` — `VideoPlayer` React component, OpenUI schema & client definition, EN/AR fixtures, `video-player.css`, docs, unit tests, and `llms.txt`.
3. `003-generation-queue-and-gallery.md` — Optional `videoSrc` hover-preview + lightbox playback in `GenerationQueue`, `/components/VideoPlayer` gallery page & search index, and Playwright e2e spec.
4. `004-accept.md` — Full CI verification, merge to `main`, and preview deploy.
