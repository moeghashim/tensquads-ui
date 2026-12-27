---
id: 003
title: A reply that holds and looks right
milestone: v0.30-chat-ui
category: component
priority: high
files: ["packages/ui/src/openui/*", "packages/ui/src/react/ChatReply/**", "packages/ui/src/react/{Card,Form,Field,Textarea,NumberInput,TimeInput,CurrencyInput,PhoneInput,Bars,BarChart,Suggestions}/**", "packages/ui/src/styles/**", "e2e/**", "llms.txt"]
---

The replies in `evidence/replies-before/` and `evidence/replies-draft/` are real. Copy the ones that you need into test fixtures of the package; do not import from `dev/`.

## A small fault does not remove the UI
- [ ] When a component call has an argument of the wrong type, and the call is right after one or more skipped optional arguments get `null`, the renderer reads it that way. Example: `Card("Setup", [form])` becomes `Card("Setup", null, null, [form])`. A name counts as the thing that it points to.
- [ ] The repair changes a call only when the parser reports a fault in it and when exactly one way with the fewest insertions removes the fault. In every other case the text goes to the parser as it is. It never changes a value, an order or a call without a fault.
- [ ] It works while a reply streams, does not make a finished part jump, and its cost does not grow with the square of the reply. It is one pure function with its own tests, used by `TensquadsRenderer`.
- [ ] `onError` still gets the faults that the repair could not remove.
- [ ] An empty text for an optional text argument counts as absent. A required one keeps its rule.
- [ ] When a finished block draws nothing, the reply shows a quiet line: "This part could not be shown." / "تعذّر عرض هذا الجزء." It never shows while the reply streams.

## A reply that streams in
- [ ] While a reply streams, a component never gets a half text, a half object or a half call (F2, F3). Finished statements show at once, and a long list grows by whole items. No test fixture of the evidence throws or logs an error when it streams one character at a time.
- [ ] A form submits only the fields that the finished form shows. A name that was there for a moment leaves no value.
- [ ] The user turn after an approval names the subject (F4): "Approve: Refund SAR 142 for order 1042", in both languages.

## Text
- [ ] A Markdown table draws as a table in the look of the library: header row, start and end alignment, bold and links in cells, its own scroll at narrow widths, right to left in Arabic. While it streams, no raw bars flash after the header line is complete.
- [ ] A line that is only `<br>` draws nothing. Other HTML stays text, as today.

## Looks
- [ ] `Card` with the layout `stat-grid` in OpenUI is a titled group: the title and subtitle sit on the canvas, the tiles below, with no torn white header. A child that is not a tile takes the full width on its own row, in a card surface when it has none. The last tile of an odd number does not leave a hole that looks like a fault: check 1 to 6 tiles at 320, 390, 720 and 1040 px.
- [ ] A Card in a Card and a Form in a Card show one surface, not two borders.
- [ ] Every control in an OpenUI form has a visible label. In a form all labels sit above the control and all controls have the full width of the form. This is for OpenUI forms; the React `Form` and `Field` do not change.
- [ ] `Bars` in OpenUI: a highlighted row has a badge only when the stream gives `highlightLabel`. The React default stays.
- [ ] An unfinished or damaged program never sends anything: no form, no approval, no button. It says why in one line.
- [ ] A finished block whose list came only from undefined names says that the part could not be shown. It never shows an empty state that is false.
- [ ] `BarChart` in OpenUI: `highlight` also takes one number, or the label of one point. Without it, no bar is highlighted: the default pointed at the last day while the text spoke of another. The label shows as a caption. The axis groups thousands: 10,000 and ١٠٬٠٠٠.
- [ ] `Suggestions` in a reply start at the start edge.
- [ ] All replies of the evidence, drawn in one test page, have no page overflow at 390 px in both languages, no console error and no axe violation. Take them as fixtures of one e2e spec that runs in `en` and light, with the Arabic replies in Arabic.
- [ ] The docs of each changed component say what changed. `pnpm run check` passes.
