# Approved design comps

Static HTML comps that Moe approved before the build. The `stream/`, `catalog/`, `chat/` and `nodes/` folders include light and dark comps and a build script. From the repository root, run `node apps/preview/.impeccable/mocks/<folder>/<folder>.mjs` to rebuild one of these sets from the current generated token CSS and the assets its script reads. From another directory, use the full path to the script. The `design-system/` and `decision/` folders contain static references without build scripts.

The `mascot-hero/` folder contains light and dark comps of the "Meet the squad" hero and its build script, `mascot-hero.mjs`.

The `motion/` comp plays each D36 recipe on real component classes; use Play and the Reduced motion switch. It reuses `date-range/kit.mjs`. Recipe ideas come from UI Stacks (MIT); nothing is copied.

The `motion-craft/` folder holds the interactive Motion Engine v2 prototype approved by Moe on 2026-12-13 ([PLAN.md D65](../../../../PLAN.md#13-decisions-log)): four RK4-generated CSS `linear()` spring tokens (`snappy`, `smooth`, `bouncy`, `gentle`), a live speed scrubber (`1× / 0.5× / 0.25×`), reduced-motion toggle, and interactive specimens for all five pillars (OpenUI stream + auto-height morph, depth-stacked swipeable toasts + rubber-band drawer, Squadmate state transitions + handoff, and physical Workflow Canvas). Run `node apps/preview/.impeccable/mocks/motion-craft/motion-craft.mjs` from the repository root to rebuild `motion-craft-en-light.html`, `motion-craft-en-dark.html` and `motion-craft-ar-light.html`.

The `mascot-rig/` folder holds the interactive Petra 3D & 2.5D rig comparison prototype (`petra-rig-prototype.html`) approved by Moe on 2026-12-15 ([PLAN.md D66](../../../../PLAN.md#13-decisions-log)), comparing a sculpted Three.js matte-clay 3D rig (`AnimationMixer.crossFadeTo`, click-to-walk, cursor look-at, skeleton overlay) against a 2.5D linear-blend-skinning WebP mesh rig across all 9 states. Run `node apps/preview/.impeccable/mocks/mascot-rig/mascot-rig.mjs` from the repository root to rebuild it.

The `date-range/` and `list-detail/` folders hold English light, English dark and Arabic light comps. `date-range/kit.mjs` holds the shared page setup, the calendar model and the picker's CSS, which is the spec for task 003. Both scripts inline the library and template CSS, so the comps use real component classes.

The `mascot-motion/` folder contains one motion guide comp. Run `node apps/preview/.impeccable/mocks/mascot-motion/mascot-motion.mjs` from the repository root to rebuild `mascot-motion.html` from the generated token CSS, [bundled fonts](../../../../packages/ui/src/fonts/README.md) and library squadmate drawing source.

The `site/` folder holds English light, English dark and Arabic light comps for the site redesign and polish: the three-column component page (`component-page.mjs`, using `ApprovalCard`), the components index (`components-index.mjs`), the home page (`home.mjs`), the Templates index (`templates-index.mjs`), and the template detail page (`templates-page.mjs`, using `Team board`). Shared header, footer, catalog metadata and live preview specimens live in `site/parts.mjs`, which builds on `date-range/kit.mjs`.

The `nodes-header/` folder holds English light, English dark and Arabic light comps comparing two app-mode header options for the Nodes builder (`nodes-header.mjs`). It includes shortcut, focus and Running/Paused specimens, 390 px phone views and D36 motion notes. See [PLAN.md D44](../../../../PLAN.md#13-decisions-log) for the approved direction and header contract.

The `chat-page/` folder holds English light, English dark and Arabic light comps for the redesigned `/chat` demo page. Run `node apps/preview/.impeccable/mocks/chat-page/chat-page.mjs` from the repository root to rebuild them using `site/parts.mjs`. See [PLAN.md D45](../../../../PLAN.md#13-decisions-log) for the approved layout contract.

The `team-board/` folder contains English light, English dark and Arabic light comps for the Team board template and its six new components (`Avatar`, `AvatarStack`, `Progress`, `Timeline`, `Toast` and `AgentRun`). Run `node apps/preview/.impeccable/mocks/team-board/team-board.mjs` from the repository root to rebuild them from the shared kit, library styles and squadmate drawings.

The `run-waterfall/` folder contains English light, English dark and Arabic light comps for `RunWaterfall` (D41), showing long background jobs inside the Team board live work pane, as stand-alone specimens across working, done, paused, folded and failed states, and in a 390 px stacked phone view with a step detail sheet. Run `node apps/preview/.impeccable/mocks/run-waterfall/run-waterfall.mjs` from the repository root to rebuild them from the shared kit, library styles and squadmate drawings.

The `ai-chat/` folder holds four sets of English light, English dark and Arabic light comps for the v0.6 AI and app set (`chat-set.mjs`, `approval.mjs`, `code-and-copy.mjs`, `numbers-and-inputs.mjs`, with shared helpers in `parts.mjs`). Each script reuses `date-range/kit.mjs` so the comps inline the real library CSS, tokens and fonts.

The `sdk-wraps/` folder contains five batch generators (`choice.mjs`, `text-entry.mjs`, `overlays.mjs`, `navigation.mjs` and `status-and-feedback.mjs`, sharing `parts.mjs` and `date-range/kit.mjs`). Each writes English light, English dark and Arabic light comps covering all 27 components of `v0.6-sdk-wraps` (tasks 002–006), their states, D36 motion notes and store-operations examples.

The `agent-ops/` folder contains static HTML design comps for the six D42 agent operations surfaces: `LiveRuns`, `TaskQueue`, `GoalCard`, `BulkGeneration`, `GenerationQueue` and `Canvas flow motion`. Each script (`live-runs.mjs`, `task-queue.mjs`, `goal-card.mjs`, `bulk-generation.mjs`, `generation-queue.mjs`, `canvas-flow.mjs`) reuses `agent-ops/parts.mjs` and `date-range/kit.mjs` to write English light, English dark and Arabic light comps showing all states, a Store workspace context example, a 390 px phone view and D36 motion captions.

The `dashboard-colour/` folder contains English light, English dark and Arabic light comps (`dashboard-colour.mjs`, reusing `site/parts.mjs`) comparing two accessible chart colour directions side by side for the store owner dashboard top section (Option A single purple accent vs Option B ordered categorical palette for Work by squad), alongside equal-height stat tiles, unclipped 14-day revenue bars with legend and hover tooltips, and D36 reveal motion.

The `record-table/` folder contains static HTML comps for `RecordTable` (Option A Sheet and Option B List) across default, editing, selection, column menu, agent column, columns and empty states, in English and Arabic, dark default, 390 px phone views and a spec sheet. Run `node apps/preview/.impeccable/mocks/record-table/record-table.mjs` from the repository root to rebuild them from the generated token CSS, bundled IBM Plex Sans fonts and library styles. See [PLAN.md D54](../../../../PLAN.md#13-decisions-log) for the approved direction.

The `portrait-avatars/` folder contains static HTML comps for the v2 portrait squadmates ([PLAN.md D56](../../../../PLAN.md#13-decisions-log)): an overview (`index.html`), five topic pages (`crops.html`, `small-sizes.html`, `badges.html`, `motion.html`, `in-context.html`, each with live English/Arabic and light/dark switches plus `?locale=` and `?theme=` query parameters), and `portrait-crops.json` (normalized and master-pixel `head`, `bust` and `full` crop boxes for all 13 mascots). Run `node apps/preview/.impeccable/mocks/portrait-avatars/portrait-avatars.mjs` from the repository root to rebuild them from the generated token CSS, bundled IBM Plex Sans fonts, `design/mascots/mascots.json` and the WebP portraits under `design/mascots/portraits/web/`. Moe chose Bust below 64 px and Option A at 64 px and up, and approved the motion, on 2026-12-08 (PLAN.md D56). Head and Option B remain on the pages labeled "Not chosen" as the record of the choice.

| Folder | What | Task |
|---|---|---|
| `design-system/` | Design system home, catalog, foundations, agent docs (D32) | v0.3-design-system 001–003 |
| `stream/` | The stream section on the home page | v0.3-design-system 002 |
| `catalog/` | The component catalog | v0.3-design-system 002 |
| `chat/` | The `/chat` page | v0.3-design-system 002 |
| `nodes/` | The Nodes builder page | v0.3-workflow 006 |
| `mascot-motion/` | Mascot motion guide (D33) | v0.3-design-system 004 |
| `mascot-hero/` | "Meet the squad" hero on the mascot states page | v0.4-trial-gaps 006 |
| `date-range/` | DateRangePicker states, presets and the phone sheet | v0.4-trial-gaps 001, 003 |
| `list-detail/` | List-and-detail template (Orders) | v0.4-trial-gaps 001, 004 |
| `team-board/` | Team board template and Avatar, AvatarStack, Progress, Timeline, Toast and AgentRun specimens (D37) | v0.5-team-board 001–004 |
| `run-waterfall/` | RunWaterfall background-job progress in Team board, stand-alone states and 390 px phone view (D41) | v0.5-team-board 006 |
| `ai-chat/` | Chat set, ApprovalCard upgrades, CodeBlock/Copy/Split/InlineEdit, RollingNumber/CurrencyInput/PhoneInput/StatusIcon (D38) | v0.6-ai-chat 001–005 |
| `sdk-wraps/` | Choice, text entry, overlays, navigation, and status & feedback comps (D38) | v0.6-sdk-wraps 001–006 |
| `motion/` | Motion recipes, tokens and their reduced-motion versions | v0.5-motion 001, 003, 004 |
| `agent-ops/` | LiveRuns, TaskQueue, GoalCard, BulkGeneration, GenerationQueue and Canvas flow motion (D42) | v0.7-agent-ops 001 |
| `decision/` | Stream-to-screen home (D21) | v0.2-home |
| `site/` | Site redesign: component page, components index and home (D40) | v0.5-site 001 |
| `site/templates-index-*.html` | Templates index with visual miniatures, featured Team board, states/D36 motion and 390 px phone frame (D45) | v0.8-site-polish 001 |
| `site/templates-page-*.html` | Template detail page (`templates/team-board`) in the three-column docs layout (D45) | v0.8-site-polish 001 |
| `dashboard-colour/` | Store dashboard chart colour comparison. See PLAN.md D43 for the approved direction. | v0.8-site-polish 001 |
| `nodes-header/` | Nodes builder header comparison. See [PLAN.md D44](../../../../PLAN.md#13-decisions-log) for the approved direction. | v0.8-site-polish 001 |
| `chat-page/` | Chat demo page comps. See [PLAN.md D45](../../../../PLAN.md#13-decisions-log) for the approved direction. | v0.8-site-polish 001 |
| `site-layout/` | Full-width preview site layout system (D50): annotated spec, Team board template (1920/1440/1024/390, dark, RTL), Timeline component (LTR/RTL), Components index, Foundations colour, Store dashboard demo, and Nodes builder (1440 light/dark/RTL, 390) | v0.9-site-layout 001 |
| `surfaces/` | Surface hierarchy options (Current vs Option A white cards on grey ground, Option B raised cards on panel, Option C sunk cards on white panel) across Store dashboard, Owner chat (LTR, RTL, 390 px) and Owner control panel, plus token contrast spec sheet. Approved direction: Option A ([PLAN.md D51](../../../../PLAN.md#13-decisions-log)). | v0.10-surfaces 001 |
| `petra/` | Petra mascot redesign concepts across states, avatars and squad lineups. Approved concept: P2, the striped sandstone pebble ([PLAN.md D53](../../../../PLAN.md#13-decisions-log)). | v0.11-type 002 |
| `type/` | Typeface and scale options for dashboard and app screens (T1 IBM Plex Sans, T2 Readex Pro, T3 Geist with K1 Compact scale). Approved option: T1 + K1, IBM Plex Sans with the Compact scale ([PLAN.md D52](../../../../PLAN.md#13-decisions-log)). | v0.11-type 002 |
| `record-table/` | RecordTable comps (Option A Sheet and Option B List) across default, editing, selection, column menu, agent column, columns and empty states, en and ar, a dark default, 390 px phone views and a spec sheet. Approved direction: Option A ([PLAN.md D54](../../../../PLAN.md#13-decisions-log)). | v0.12-record-table 001 |
| `portrait-avatars/` | Portrait squadmate comps (`index.html`, `crops.html`, `small-sizes.html`, `badges.html`, `motion.html`, `in-context.html`, `portrait-crops.json`): 13-mascot head crops, bust crops and full frames, look-alike strip, Head vs Bust at 20–48 px, Option A (no tile) vs Option B (`--ts-surface-secondary` round tile) at 64 px and up, 10 state badges with clamped small-size scaling, whole-portrait CSS motion spec, and 6 product contexts in en/ar, light/dark, 1440/390 px. Moe chose Bust below 64 px and Option A at 64 px and up, and approved the motion, on 2026-12-08 ([PLAN.md D56](../../../../PLAN.md#13-decisions-log)). | v0.13-brand-followups 005 |

The comp wins on layout and copy. Component specs under `design/agent-ui/` win on component visuals.

The `ux-upgrade/` folder holds the UI/UX upgrade proposal by GPT-6.3 Astra (`proposal.md`), the approved comps (`find/`, `edit/` and `market/`) and the evidence screenshots (`screenshots/before/` and `screenshots/comps/`). The comps link the built styles in `packages/ui/dist`, so run `pnpm run build` before you open them. Moe approved option A on 2026-12-12. The home comp was not approved and is not kept. See [PLAN.md D63](../../../../PLAN.md#13-decisions-log) for the contract. Where a comp differs from D63, D63 wins.
