# BulkGeneration

Import `BulkGeneration`, `BulkGenerationProps`, `BulkGenerationRow`, `BulkGenerationRowStatus`, `BulkGenerationStatus`, and `BulkGenerationLabels` from `@tensquads/ui/react`. `BulkGeneration` tracks one instruction applied across many rows, with a compact cell map, completion counts, SAR cost, review toggles, retry, apply, and undo.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `title` | `string` | Job title shown in the card header and in the D31 Apply confirmation sentence. |
| `instruction` | `string` | Instruction applied across every row. |
| `rows` | `readonly BulkGenerationRow[]` | Rows require `id`, `name`, and `status` (`"queued" \| "running" \| "done" \| "failed"`). `meta`, `before`, `output`, and `error` are optional. The host updates row data. |
| `status`, `defaultStatus` | `BulkGenerationStatus` | Controlled or uncontrolled lifecycle status: `"running"`, `"paused"`, `"review"`, `"applying"`, or `"applied"`. Defaults to `"running"`. |
| `onStatusChange` | `(status) => void` | Called when an action requests a status transition. |
| `costPerRow` | `number` | Cost per done row in SAR major units (for example `0.22` is `SAR 0.22`). Formats `costPerRow * doneCount` with `Intl.NumberFormat` (`en-US` in English, `ar-EG-u-nu-arab` with Arabic-Indic digits in Arabic). |
| `agent` | `AgentSlug` | Optional squadmate shown beside the counts and cost. |
| `excludedIds`, `defaultExcludedIds` | `readonly string[]` | Controlled or uncontrolled IDs of `done` rows excluded during review. `onExcludedIdsChange` receives the updated list. |
| `applyProgress` | `number` | Optional percentage (`0`–`100`) shown with UI SDK `Progress` while `status` is `"applying"`. Omit for an indeterminate bar. |
| `appliedSummary` | `string` | Optional summary text shown in the applied banner. |
| `confirmApplyText` | `string` | Optional `data-agent-confirm` sentence on the Apply button. Defaults to a localized sentence naming the count and job title (PLAN.md D31). |
| `locale` | `"en" \| "ar"` | Language for copy, counts, and SAR formatting. Defaults to `"en"`. |
| `headingLevel` | `2 \| 3 \| 4` | Heading level for `title`. Defaults to `3`. |
| `disabled` | `boolean` | Disables interactive controls. |
| `labels` | `Partial<BulkGenerationLabels>` | Overrides default localized copy. |
| `onPause`, `onResume`, `onCancel`, `onRetryRow`, `onRetryFailed`, `onApply`, `onUndo` | callbacks | Return `void`, a boolean, or a promise of either. Returning `false`, throwing, or rejecting prevents the status transition and `onStatusChange` call. Controls are disabled while a promise is pending. |

The host supplies generation results through `rows` and enters `review` through `status`; completing every row does not change the lifecycle automatically. Pause requests `paused`, Resume requests `running`, Apply requests `applied`, and Undo requests `review`. Cancel requests `paused` when running and leaves the status unchanged when already paused. Controlled status changes require the host to update `status`.

`onRetryRow` receives one failed row ID. `onRetryFailed` receives all failed row IDs. Retry handlers do not change row data or lifecycle status. `onApply` receives only included `done` row IDs. To show application progress, control `status` and set it to `applying` while the apply promise is pending. Its accepted completion requests `applied`. Other status changes supersede pending action transitions, even if the status later returns to its original value. The component displays Apply and Undo results; the host performs and reverses the actual writes.

```tsx
import { BulkGeneration, type BulkGenerationRow } from "@tensquads/ui/react";

const rows: BulkGenerationRow[] = [
  {
    id: "sku-1042",
    meta: "SKU-1042",
    name: "Ceramic pour-over kettle",
    before: "White kettle for coffee.",
    output: "Matte stoneware kettle with a slow-pour gooseneck spout for balanced daily brews.",
    status: "done",
  },
  {
    id: "sku-1051",
    meta: "SKU-1051",
    name: "Brass spice grinder",
    status: "failed",
    error: "Product dimensions missing from catalog spec.",
  },
];

export function CatalogBulkEdit() {
  return (
    <BulkGeneration
      title="Product descriptions"
      instruction="Two short sentences per product using verified specs."
      rows={rows}
      defaultStatus="review"
      costPerRow={0.22}
      agent="rio"
      onApply={(includedIds) => console.log("Apply", includedIds)}
    />
  );
}
```

## Accessibility and keyboard

- Colour shows state only: done cells use `--ts-primary-solid`, running cells use `--ts-info-solid`, failed cells use `--ts-danger-solid`, and queued cells use `--ts-surface-tertiary`.
- Review checkboxes wrap UI SDK `Checkbox` and `CheckboxGroup`. Tab moves between row checkboxes and action buttons; Space toggles inclusion; Enter activates buttons. Focus rings use 2 px `--ts-ring` with a 2 px offset.
- One polite live region (`role="status"`, `aria-live="polite"`) reports overall progress and status. Individual rows never emit live-region noise.
- The Apply button carries `data-agent-confirm` with a sentence naming the effect so agent bridges require human confirmation (D31).

## OpenUI

The bridge validates incoming props against its schema before rendering. While streaming, incomplete or invalid props render nothing until they pass validation. Valid props render with controls disabled while streaming continues. If props remain invalid after streaming ends, the bridge throws the validation error.

Use `BulkGeneration(title, instruction, rows, status?, costPerRow?, agent?, locale?, excludedIds?, applyProgress?, appliedSummary?)`. The OpenUI definition renders the same component with serializable props (`title`, `instruction`, `rows`, `status`, `costPerRow`, `agent`, `locale`, `excludedIds`, `applyProgress`, `appliedSummary`). When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. Interactive controls emit D23 actions (`BulkGenerationPause`, `BulkGenerationResume`, `BulkGenerationCancel`, `BulkGenerationRetryRow`, `BulkGenerationRetryFailed`, `BulkGenerationApply`, `BulkGenerationUndo`) and stay disabled while streaming. OpenUI defaults `status` to `"review"`. Incoming changes to `status` or `excludedIds` replace the corresponding local state. Unchanged incoming values preserve local interactions.

The card locks before dispatch. An accepted action keeps every control locked for that mounted card, including after later stream updates. Returning `false`, throwing, or rejecting from `onAction` unlocks it for another attempt. Render a new card for the next action, such as Undo after Apply.

## Motion

- Row cell map: colour transition with `--ts-duration-basic` and `--ts-ease-basic`; switches immediately under reduced motion.
- Counts and SAR cost: Rolling digits (`--ts-stagger`, `--ts-ease-move`); fades to the new value under reduced motion.
- Row output on completion: Content resolve (`--ts-duration-enter`, `--ts-ease-enter`); fades without blur under reduced motion.
- Apply complete check: Drawn marks (`--ts-duration-enter`, `--ts-ease-enter`); fades already drawn under reduced motion.

Credits: Idea adapted from UI Stacks (MIT; idea only, no code copied).
