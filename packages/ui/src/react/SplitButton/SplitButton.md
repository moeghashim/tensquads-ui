# SplitButton

A primary action button paired with an attached dropdown menu trigger for related secondary actions.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `label` | `ReactNode` | Visible label for the primary button. |
| `icon` | `ReactNode` | Optional leading icon rendered inside the primary button. |
| `onPrimaryClick` | `ButtonProps["onClick"]` | Called when the primary button is pressed. |
| `items` | `readonly SplitButtonItem[]` | Secondary menu options (`value`, `label`, `disabled`, `destructive`, `separatorBefore`, `confirm`, `onSelect`). |
| `onAction` | `(value: string) => void` | Called when a menu item is chosen. |
| `children` | `ReactNode` | Optional custom `MenuItem` or `MenuSeparator` parts rendered in the menu. |
| `variant` | `"solid" \| "soft"` | Visual style for both halves. Defaults to `"solid"`. |
| `size` | `"sm" \| "md" \| "lg"` | Control height for both halves. Defaults to `"md"`. |
| `disabled` | `boolean` | Disables both halves. |
| `primaryDisabled` | `boolean` | Disables only the primary half. |
| `menuDisabled` | `boolean` | Disables only the menu trigger half. |
| `open` / `defaultOpen` / `onOpenChange` | `MenuProps` | Controlled or uncontrolled popup menu state forwarded to `Menu`. |
| `menuLabel` | `string` | Accessible label for the chevron trigger. Defaults to `"More options"` or `"خيارات إضافية"`. |
| `groupLabel` | `string` | Accessible label for the button group. |
| `locale` | `"en" \| "ar"` | Sets default trigger label language. Defaults to `"en"`. |
| `side` / `align` | `MenuContentProps` | Popup menu placement. Defaults to `side="bottom"` and `align="end"`. |

## Keyboard and motion

Built on `Button` (`@ui-sdk/react/button`) and `Menu` (`@ui-sdk/react/menu`). Tab moves between the primary button and the menu trigger. Press Enter or Space on the primary button to run the default action, or on the chevron trigger to open the menu. Use Arrow keys inside the menu, Enter to select, and Escape to close and return focus to the trigger. Both halves use the D36 press recipe (`scale(0.97)` independently), and the menu uses the D36 enter/exit popup recipe with reduced motion fading.

Set `confirm` on any destructive or financial option to a sentence that names the effect. `SplitButton` forwards `confirm` as `data-agent-confirm` on the rendered menu item so UI SDK's agent bridge requires a person's confirmation before running it. When `destructive` is `true` and `confirm` is omitted, `data-agent-confirm` defaults to the item label.

```tsx
import { SplitButton } from "@tensquads/ui/react";

<SplitButton
  label="Export"
  menuLabel="More export options"
  onPrimaryClick={() => console.log("export")}
  items={[
    { value: "csv", label: "Export CSV" },
    { value: "pdf", label: "Export PDF" },
    { value: "schedule", label: "Schedule weekly export", separatorBefore: true },
    {
      value: "delete",
      label: "Delete export history",
      destructive: true,
      separatorBefore: true,
      confirm: "Deletes the export history permanently.",
    },
  ]}
  onAction={(value) => console.log(value)}
/>
```

## OpenUI

Use `SplitButton(label, items, variant?, menuLabel?, disabled?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts one to six secondary options. Both halves are disabled while streaming. The primary action emits `{ type: "SplitButtonPrimary", params: { label } }`; a secondary option emits `{ type: "SplitButtonOption", params: { value } }`. The action text is the selected button or option label. The action uses the enclosing form name, or `"SplitButton"` outside a form. See [TensquadsRenderer](../../openui/TensquadsRenderer.md) for action handling.

## Credits

Takes the split action button pattern from UI Stacks (MIT), rebuilt on UI SDK `Button`, `Menu`, and Agent-UI tokens.
