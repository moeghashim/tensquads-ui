---
id: 002
title: Brand v2 on the site: the Signal logo and the v2 portraits
milestone: v0.12-brand
category: site
priority: high
files: ["apps/preview/src/**", "apps/preview/public/**", "e2e/**", "README.md", "llms.txt"]
---

Use the synced brand v2 files (PLAN.md D55, task 001) on the preview site. Keep the app palette, the page backgrounds and every mascot animation. The dashboard redesign is out of scope.

## Acceptance criteria
- [ ] The site header shows the Signal lockup (`wordmark.svg` in light, `wordmark-dark.svg` in dark) at the current header height. The link keeps its accessible name. The header does not overflow at 390 px in English or Arabic.
- [ ] The favicon is the app icon: `favicon.svg`, with `favicon-32.png` and `favicon-16.png` as PNG fallbacks and `apple-touch-icon.png` as the Apple touch icon.
- [ ] The logo foundations page (`/foundations/logo`) shows the mark, the lockup, the one-colour versions and the app icon with its favicons, each on a light or dark tile as it needs. Every public file has a download link with its file name. The text describes the new mark in English and Arabic. Page backgrounds do not change.
- [ ] The mascot foundations page (`/foundations/mascots`) shows each v2 portrait (the 640 px WebP, with a 320 px `srcset` entry) in place of the SVG drawing. The image reserves its size with `width` and `height` (no layout shift). Names, roles, places, palettes and alt text do not change. The states disclosure still shows the animated SVG states.
- [ ] The mascot motion page (`/foundations/mascots/motion`), the mascot states page and every Squadmate on the site still animate as before. Small avatars still use the SVG avatars.
- [ ] README and `llms.txt` describe the new logo and the portraits where they describe the old ones.
- [ ] `pnpm run check` passes. Smoke checks pass for `/`, `/foundations/logo`, `/foundations/mascots`, `/foundations/mascots/motion` and `/reference/mascot-states` in English and Arabic, light and dark, at 1440 and 390 px. CI passes in full.
