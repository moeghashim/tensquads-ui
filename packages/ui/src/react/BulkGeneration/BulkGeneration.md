# BulkGeneration

Import `BulkGeneration`, `BulkGenerationProps`, `BulkGenerationRow`, `BulkGenerationRowStatus`, `BulkGenerationStatus`, and `BulkGenerationLabels` from `@tensquads/ui/react`. `BulkGeneration` tracks one instruction applied across many rows, with a compact cell map, completion counts, SAR cost, review toggles, retry, apply, and undo.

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

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Job title, in the card header and the Apply confirmation. |
| `instruction` | `string` | Yes | — | Instruction applied to every row. |
| `rows` | `readonly BulkGenerationRow[]` | Yes | — | Rows. The host updates their data. |
| `status` | `BulkGenerationStatus` | No | — | Lifecycle status (controlled): `running`, `paused`, `review`, `applying` or `applied`. |
| `defaultStatus` | `BulkGenerationStatus` | No | `"running"` | Status at first render. |
| `onStatusChange` | `(status: BulkGenerationStatus) => void` | No | — | Called when an action requests a status. |
| `costPerRow` | `number` | No | — | Cost of a done row in SAR (`0.22` is SAR 0.22). |
| `agent` | `AgentSlug` | No | — | Squadmate beside the counts. |
| `excludedIds` | `readonly string[]` | No | — | IDs of done rows left out in review (controlled). |
| `defaultExcludedIds` | `readonly string[]` | No | `[]` | Left-out IDs at first render. |
| `onExcludedIdsChange` | `(excludedIds: string[]) => void` | No | — | Receives the new list. |
| `applyProgress` | `number` | No | — | Percentage while `applying`. Omit for an indeterminate bar. |
| `appliedSummary` | `string` | No | — | Text in the applied banner. |
| `confirmApplyText` | `string` | No | — | `data-agent-confirm` sentence on Apply. Defaults to a localized sentence with the count and title. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Copy, counts and SAR format. |
| `headingLevel` | `2 \| 3 \| 4` | No | `3` | Level of the title heading. |
| `disabled` | `boolean` | No | `false` | Disables controls. |
| `labels` | `Partial<BulkGenerationLabels>` | No | — | Overrides default copy. |
| `onPause` | `() => void \| boolean \| Promise<void \| boolean>` | No | — | Pause request. |
| `onResume` | `() => void \| boolean \| Promise<void \| boolean>` | No | — | Resume request. |
| `onCancel` | `() => void \| boolean \| Promise<void \| boolean>` | No | — | Cancel request. |
| `onRetryRow` | `(rowId: string) => void \| boolean \| Promise<void \| boolean>` | No | — | Retry of one failed row. |
| `onRetryFailed` | `(rowIds: string[]) => void \| boolean \| Promise<void \| boolean>` | No | — | Retry of all failed rows. |
| `onApply` | `(includedRowIds: string[]) => void \| boolean \| Promise<void \| boolean>` | No | — | Apply of the included done rows. |
| `onUndo` | `() => void \| boolean \| Promise<void \| boolean>` | No | — | Undo request. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`.

Returning `false`, throwing or rejecting from a callback stops the status change. Controls are disabled while a promise is pending. Other `<article>` props are forwarded.

### BulkGenerationRow

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Row ID. |
| `name` | `string` | Yes | Row name. |
| `status` | `"queued" \| "running" \| "done" \| "failed"` | Yes | Row status. |
| `meta` | `string` | No | Short code or detail. |
| `before` | `string` | No | Old text. |
| `output` | `string` | No | Generated text. |
| `error` | `string` | No | Failure text. |

### BulkGenerationLabels

In `labels`, each field is optional.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `statusRunning` | `string` | Yes | Badge while running. |
| `statusPaused` | `string` | Yes | Badge while paused. |
| `statusReview` | `string` | Yes | Badge in review. |
| `statusApplying` | `string` | Yes | Badge while applying. |
| `statusApplied` | `string` | Yes | Badge after apply. |
| `rowQueued` | `string` | Yes | Queued row text. |
| `rowRunning` | `string` | Yes | Running row text. |
| `rowDone` | `string` | Yes | Done row text. |
| `rowFailed` | `string` | Yes | Failed row text. |
| `cost` | `string` | Yes | Word before the cost. |
| `pause` | `string` | Yes | Pause button. |
| `resume` | `string` | Yes | Resume button. |
| `cancel` | `string` | Yes | Cancel button. |
| `retry` | `string` | Yes | Row retry button. |
| `undo` | `string` | Yes | Undo button. |
| `applyingNote` | `string` | Yes | Note while applying. |
| `reviewRows` | `string` | Yes | Name of the review rows. |
| `ofTotal` | `(total: string) => string` | Yes | Done count text. |
| `failedCount` | `(count: string) => string` | Yes | Failed count text. |
| `queuedCount` | `(count: string) => string` | Yes | Queued count text. |
| `retryFailed` | `(count: string) => string` | Yes | Retry failed button. |
| `apply` | `(count: string, rawCount: number) => string` | Yes | Apply button. |
| `appliedSummary` | `(count: string, rawCount: number) => string` | Yes | Applied banner text. |
| `confirmApply` | `(count: string, rawCount: number, title: string) => string` | Yes | Agent confirmation sentence. |
| `includeRow` | `(name: string) => string` | Yes | Name of a row checkbox. |
| `retryRow` | `(name: string) => string` | Yes | Name of a row retry button. |
| `progressAnnouncement` | `(params: { statusLabel: string; done: string; total: string; failed: string; failedRaw: number }) => string` | Yes | Live region text. |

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
