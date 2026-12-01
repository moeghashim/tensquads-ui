# Approved design comps

Static HTML comps that Moe approved before the build. The `stream/`, `catalog/`, `chat/` and `nodes/` folders include light and dark comps and a build script. From the repository root, run `node apps/preview/.impeccable/mocks/<folder>/<folder>.mjs` to rebuild one of these sets from the current generated token CSS and the assets its script reads. From another directory, use the full path to the script. The `design-system/` and `decision/` folders contain static references without build scripts.

The `mascot-hero/` folder contains light and dark comps of the "Meet the squad" hero and its build script, `mascot-hero.mjs`.

The `motion/` comp plays each D36 recipe on real component classes; use Play and the Reduced motion switch. It reuses `date-range/kit.mjs`. Recipe ideas come from UI Stacks (MIT); nothing is copied.

The `date-range/` and `list-detail/` folders hold English light, English dark and Arabic light comps. `date-range/kit.mjs` holds the shared page setup, the calendar model and the picker's CSS, which is the spec for task 003. Both scripts inline the library and template CSS, so the comps use real component classes.

The `mascot-motion/` folder contains one motion guide comp. Run `node apps/preview/.impeccable/mocks/mascot-motion/mascot-motion.mjs` from the repository root to rebuild `mascot-motion.html` from the generated token CSS, bundled Inter fonts and library squadmate drawing source.

The `team-board/` folder contains English light, English dark and Arabic light comps for the Team board template and its six new components (`Avatar`, `AvatarStack`, `Progress`, `Timeline`, `Toast` and `AgentRun`). Run `node apps/preview/.impeccable/mocks/team-board/team-board.mjs` from the repository root to rebuild them from the shared kit, library styles and squadmate drawings.

The `run-waterfall/` folder contains English light, English dark and Arabic light comps for `RunWaterfall` (D41), showing long background jobs inside the Team board live work pane, as stand-alone specimens across working, done, paused, folded and failed states, and in a 390 px stacked phone view with a step detail sheet. Run `node apps/preview/.impeccable/mocks/run-waterfall/run-waterfall.mjs` from the repository root to rebuild them from the shared kit, library styles and squadmate drawings.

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
| `motion/` | Motion recipes, tokens and their reduced-motion versions | v0.5-motion 001, 003, 004 |
| `decision/` | Stream-to-screen home (D21) | v0.2-home |

The comp wins on layout and copy. Component specs under `design/agent-ui/` win on component visuals.
