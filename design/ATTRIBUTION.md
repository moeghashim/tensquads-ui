# tensquads design system

This repository is the reference for how tensquads looks, and the single source of the design. It holds the product screens, the approved page designs, Agent-UI and the squad mascots. It is served at <https://10squads.com/design> from this repository. The page is `index.html` here.

![The thirteen squad mascots](mascots/lineup.jpg)

## Contents

| Path | What it holds |
|---|---|
| `index.html` | The design system page. It is the same page as <https://10squads.com/design>. |
| `logo/` | The tensquads doorway logo: light, dark, mono and mono-reversed lockups and marks, the app icon (`app-icon.svg`, `app-icon-512.png`), favicons (`favicon.svg`, `favicon-32.png`, `favicon-16.png`), the Apple touch icon (`apple-touch-icon.png`) and PNG exports (`logo-512.png`, `logo-dark-512.png`, `wordmark-1024.png`, `wordmark-dark-1024.png`). Built from `logo/source/` by `scripts/logo.mjs`. |
| `logo/source/` | Outlined SVG masters for the doorway logo, the app icon and the favicon. |
| `logo/previews/` | The brand preview sheet (`tensquads-doorway-preview.png`). It is a preview, not a UI asset. |
| `mascots/portraits/` | The 13 v2 squadmate portrait PNG masters and `PROMPTS.txt`. |
| `mascots/portraits/web/` | Optimized WebP derivatives at 320 px and 640 px wide, with alpha kept. Built by `scripts/portraits.mjs`. |
| `mascots/portraits/avatar/` | Portrait avatar WebP crops: square bust crops at 64 px and 128 px, and full-body crops at 160 px and 320 px wide, with alpha kept. Built by `scripts/portraits.mjs`. |
| `mascots/previews/` | The v2 mascot line-up preview (`lineup-v2.jpg`). |
| `mascots/svg/` | One SVG for each agent. The vector source for motion, states and small avatars. |
| `mascots/art/3d/` | The earlier 3D reference render of each agent (JPEG, 1024 × 1024 px). |
| `mascots/png/` | One static portrait PNG for each agent, 1200 × 1480 px, with a clear background. |
| `mascots/jpeg/` | One static portrait JPEG for each agent, 1200 × 1480 px, with a white background. |
| `mascots/cards/png/`, `mascots/cards/jpeg/` | One card for each agent, 1200 px wide: the v2 portrait, name, role, palette, shape, reason, pose and colour. |
| `mascots/lineup.png`, `mascots/lineup.jpg` | All thirteen mascots in one image, rendered from the v2 portraits. |
| `mascots/mascots.json` | The name, role, palette, shape, reason and pose of each mascot, with its file paths and portrait sizes. |
| `agent-ui/README.md` | Agent-UI, the visual language of the app: principles, content, colour, type, spacing, focus, themes, chat, icons and layout. |
| `agent-ui/data-display.md` | The rules for dashboards and charts. |
| `agent-ui/tokens.json` | Every token: colour in light and dark, type, spacing and sizing, radius, shadow and motion. The product screens use these and nothing else. |
| `agent-ui/tokens.css` | The same tokens as CSS custom properties. Built from `tokens.json`. |
| `agent-ui/components/` | The components: `bundle.css` (the `.aui-*` classes), `bundle.js` (the builders on `window.AgentUI`), `index.d.ts` (their types), and one folder per component with its guide (`README.md`) and its example (`preview.html`). |
| `agent-ui/previews/` | Each component example as a page that runs on its own. Built from `agent-ui/components/`. |
| `mascots/states/` | Each mascot in each Agent loop state, as SVG at 160 px. Built from `scripts/squadmates/`. |
| `screens/` | The product screens from the design canvas, file for file: one `.dc.html` per screen, `canvas.json` and `MANIFEST.json`. `support.js` is a small runtime that draws them in a browser. They started as a copy of the canvas. Since 11 November 2026 they are edited here, and `MANIFEST.json` holds the hash of each approved file. |
| `screens/inventory/` | The texts, styles, handlers and loops of each screen. Built by `scripts/design-inventory.mjs`. |
| `pages/` | The approved designs for pages outside the app: the homepage and the squadmates sidebar, with screenshots. |
| `scripts/` | The mascot names and texts (`mascots.mjs`), the logo builder (`logo.mjs`), the logo preview sheet (`logo-preview.mjs`), the WebP portrait builder (`portraits.mjs`), the main build script (`build.mjs`), `design-check.mjs` and `design-inventory.mjs`. |
| `scripts/squadmates/` | The app's avatar code: the mascots with the Agent loop states. The app package `@tensquads/squadmates` uses the same code. |
| `worker/`, `wrangler.jsonc` | The Cloudflare Worker that serves this repository at 10squads.com/design. |

## Agent-UI

Agent-UI is the visual language of the app. It came from the "Agent-UI" design system artifact on 2026-11-08, file for file. Load `agent-ui/tokens.css`, then `agent-ui/components/bundle.css`, then `agent-ui/components/bundle.js`. Put the `aui` class on the root of the screen. Set `data-theme="light"` or `data-theme="dark"` on `<html>`, or leave it off to follow the system setting.

The source face is not shipped. IBM Plex Sans replaces it at the same sizes. Code uses JetBrains Mono. The icons in `bundle.js` are original glyphs.

## Logo

The doorway logo pairs an arch, with a coral figure standing in it, with the lowercase wordmark `tensquads`. The arch, the figure and the letters stand on one line. The outlined SVG masters in `logo/source/` need no installed fonts. The brand artwork uses charcoal (`#151515`), warm ivory (`#FFF8F1`), coral (`#E9806A`) on light surfaces and light coral (`#F2927D`) on dark surfaces. These colours apply to the logo artwork only. The app palette and theme tokens do not change.

Use `logo/wordmark.svg` on light surfaces and `logo/wordmark-dark.svg` on dark surfaces. Use the standalone doorway mark (`logo/logo.svg`, `logo/logo-dark.svg`) where a compact mark is needed. Use the monochrome files (`*-mono.svg`, `*-mono-reversed.svg`) for single-colour contexts. Use the charcoal rounded-square app icon (`logo/app-icon.svg`, `logo/app-icon-512.png`, `logo/favicon.svg`, `logo/favicon-32.png`, `logo/favicon-16.png`, `logo/apple-touch-icon.png`) for favicons, app icons and avatars.

## Mascots

Each agent has one clay collectible character. Each body takes its shape from the place the agent is named after. Every mascot has soft studio light, warm brown eyes, a small nose, an open smile, stout hands and walnut lace-up boots. No mascot wears glasses.

The mascots have two sources. The v2 portrait PNG masters in `mascots/portraits/` were generated with ImageGen from the GPT-6.2 Sol clay set as identity references. No script draws them. They feed `mascots/portraits/web/`, `mascots/portraits/avatar/`, `mascots/png/`, `mascots/jpeg/`, `mascots/cards/` and the line-up (`mascots/lineup.png`, `mascots/lineup.jpg`). The `tensquads-ui` library now shows these portrait crops for every squadmate, still or animated (D56). Below 64 px a squadmate shows the bust crop in a round tile; at 64 px and up it shows the full crop with no tile. The SVG drawings in `scripts/squadmates/` stay in this repository for the states view on this site and for the library's deprecated markup API (`mascots/svg/`, `mascots/states/` and `mascots/avatars/`).

| Mascot | Role | Named after | Shape | Pose | Colour |
|---|---|---|---|---|---|
| Petra | Master | Petra, Jordan | Arched doorway with a round finial | Waves the team in | Rose sandstone |
| Pisa | Orders | Pisa, Italy | Leaning round tower with a bell top | Carries a parcel | Marble blue |
| Kyoto | Support | Kyoto, Japan | Paper lantern | Listens on a headset | Lantern vermilion |
| Rio | Marketing | Rio de Janeiro, Brazil | Tall rounded dome, like Sugarloaf Mountain | Calls out on a megaphone | Carnival violet |
| Zurich | Finance | Zurich, Switzerland | Thick coin with a milled edge | Holds up a gold coin | Vault silver |
| Giza | Inventory | Giza, Egypt | Pyramid of stacked blocks | Carries a crate | Desert orange |
| Machu | Market researcher | Machu Picchu, Peru | Mountain peak with two terraces | Points up at something it found | Jade |
| Angkor | Website builder | Angkor Wat, Cambodia | Tower of tiers with a lotus-bud tip | Carries a building block | Temple amber |
| Delphi | Analytics | Delphi, Greece | Fluted column with a scroll capital | Holds up a chart | Laurel olive |
| Sydney | People | Sydney, Australia | Two shell sails, like the Opera House | Shows a name badge | Harbour cyan |
| Greenwich | Places | Greenwich, London | Observatory dome with a shutter slit and a red time ball | Holds up a folded map | Meridian lime |
| Alexandria | Catalog | Alexandria, Egypt | Tall bookcase with an arched top and shelves of book spines | Holds up a price tag | Lapis indigo |
| Venice | Channels | Venice, Italy | Humped bridge with a centre arch, a portico and shop windows, like the Rialto | Holds a gondola oar | Murano magenta |

The exact colours are in `mascots/mascots.json`.

## Rules

- Use the files here. Do not redraw a mascot by hand.
- The logo is the doorway wordmark, not a mascot. Use `logo/wordmark.svg` on light surfaces and `logo/wordmark-dark.svg` on dark ones. Use `logo/logo.svg` and `logo/logo-dark.svg` for the standalone mark, and `logo/app-icon.svg` for favicons, app icons and avatars.
- Do not change the shape, the colour or the face of a mascot. The SVG drawings (`mascots/svg/`, `mascots/states/` and `mascots/avatars/`) come from `scripts/squadmates/`. Run `npm run build` to rebuild them. The v2 portraits come from the PNG masters in `mascots/portraits/`. No script draws them. To change a portrait or a crop box, replace its master or update `crops` in `scripts/mascots.mjs`, run `node scripts/portraits.mjs` (needs `cwebp`) to rebuild `mascots/portraits/web/` and `mascots/portraits/avatar/`, then run `npm run build` to rebuild `mascots/png/`, `mascots/jpeg/`, `mascots/cards/`, `mascots/mascots.json`, `index.html` and the line-up.
- Do not edit `agent-ui/tokens.css`, `agent-ui/previews/` or `index.html` by hand. Change the source, then build again.
- Show a mascot on a light surface. The PNG has a clear background. The JPEG has a white one.

## Build the files again

The build needs Node.js and Playwright with Chromium.

```sh
npm install
npx playwright install chromium
npm run build
```

`npm run build` rebuilds the SVG outputs (`mascots/svg/`, `mascots/states/`, `mascots/avatars/`) from `scripts/squadmates/`. It also rebuilds `mascots/png/`, `mascots/jpeg/`, `mascots/cards/`, the line-up, `logo/`, `agent-ui/tokens.css`, `agent-ui/previews/` and `index.html`.

When a portrait master in `mascots/portraits/` or a crop box in `scripts/mascots.mjs` changes, rebuild the WebP copies and avatar crops first. This step needs `cwebp` (for example `brew install webp`).

```sh
node scripts/portraits.mjs
npm run build
```

## Checks

- `node scripts/design-check.mjs` proves that `screens/` matches the canvas version in `screens/MANIFEST.json`. It exits 1 on any difference.
- `node scripts/design-inventory.mjs` writes `screens/inventory/`. `node scripts/design-inventory.mjs --html <file>` lists a built page in the same form, so a build can be compared with its design.

## Deploy

10squads.com/design is the Worker `tensquads-design-system`. Its routes are `10squads.com/design` and `10squads.com/design/*`. They are more specific than the website route `10squads.com/*`, so these paths come here and every other path goes to the website.

1. Run `npm install`, then `npm run build`.
2. Run `CLOUDFLARE_API_TOKEN=<token> npx wrangler deploy`. The token needs Workers Scripts and Workers Routes on the 10squads.com zone.

`.assetsignore` keeps the scripts, the Worker and the package files off the site.
