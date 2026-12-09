# Palette

`Palette` lists workflow node kinds in named sections. Press a row to ask the host to insert that kind. It does not position itself. A host can float it from the inline start of the canvas, aligned at the top with the Inspector (using `--builder-panel-gutter`, 24 px at 1024 px and up and 16 px below, in `templates/workflow-builder/workflow-builder.css`, or `--ts-page-gutter` in standalone canvases).

Import `Palette`, `PaletteProps`, `PaletteSection`, `PaletteItem`, `PaletteInsertDetails`, and `DEFAULT_PALETTE_SECTIONS` from `@tensquads/ui/react`. Supply localized `label`, `sections`, and `onInsert`. The default sections contain Core, Tools, Logic, and Data in order for English and Arabic. Start is omitted.

`onInsert(kind, details)` reports the node kind and UI SDK `source`. A pointer press reports its pointer source; Enter or Space reports `keyboard`. Pass the `CanvasHandle` ref as `canvas` to enable drag and drop. Mouse and pen drags that end over the canvas call `onInsert` once with `position` in logical graph coordinates; the host decides how to center the node. Drops outside the canvas and drops on Canvas overlays do nothing. Escape and pointer cancellation also do nothing. Without `canvas`, rows only insert by press or keyboard. Touch never starts a drag, so touch remains available for scrolling and pressing.

A row press inserts the same kind without a pointer drag, so keyboard and assistive technology need no drag. The host chooses the place of a pressed row.

The Palette agent bridge registers `workflow-palette` with `insert(kind)` and exposes its available node kinds as snapshot items (queryable with `agent.query({ within })`). `insert` accepts an exact node kind ID and calls `onInsert(kind, { source: "agent" })`. Unknown kinds are refused with an error listing the available kinds.

## Keyboard

The vertical Toolbar has one Tab stop. Up and Down move between rows; Home and End move to the first and last row. Enter and Space insert the focused kind. Focus does not wrap past the ends.

Palette is used without an OpenUI definition because it is interactive application chrome, not streamed content.
