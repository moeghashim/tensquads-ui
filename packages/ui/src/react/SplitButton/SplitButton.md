# SplitButton

A primary action button paired with an attached dropdown menu trigger for related secondary actions.

```tsx
import { SplitButton } from "@tensquads/ui/react";

export function ExportButton() {
	return (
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
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `ReactNode` | Yes | — | Label of the primary button. |
| `icon` | `ReactNode` | No | — | Leading icon in the primary button. |
| `onPrimaryClick` | `(event: MouseEvent<HTMLElement>, details: ActionDetails) => unknown` | No | — | Called when the primary button is pressed. |
| `items` | `readonly SplitButtonItem[]` | No | — | Secondary menu options. |
| `onAction` | `(value: string) => void` | No | — | Called when a menu item is chosen. |
| `children` | `ReactNode` | No | — | Custom `MenuItem` or `MenuSeparator` parts in the menu. |
| `variant` | `"solid" \| "soft"` | No | `"solid"` | Style of both halves (`"solid" \| "soft"`). |
| `size` | `"sm" \| "md" \| "lg"` | No | `"md"` | Height of both halves. See [Button](../Button/Button.md). |
| `disabled` | `boolean` | No | `false` | Disables both halves. |
| `primaryDisabled` | `boolean` | No | `false` | Disables the primary half. |
| `menuDisabled` | `boolean` | No | `false` | Disables the menu trigger. |
| `open` | `boolean` | No | — | Controlled menu state. |
| `defaultOpen` | `boolean` | No | — | Initial menu state. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void` | No | — | Called when the menu opens or closes. |
| `menuLabel` | `string` | No | — | Name of the chevron trigger. Default "More options" or "خيارات إضافية". |
| `groupLabel` | `string` | No | — | Name of the button group. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of default labels. |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | No | `"bottom"` | Menu side. |
| `align` | `"start" \| "center" \| "end"` | No | `"end"` | Menu alignment. |

`ActionDetails`, `ChangeDetails`, `Side` and `Align` are UI SDK types. Native `div` props (except `children`) are also forwarded.

### SplitButtonItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | Yes | Value for `onAction`. |
| `label` | `string` | Yes | Item text. |
| `disabled` | `boolean` | No | Disables the item. |
| `destructive` | `boolean` | No | Danger style. |
| `separatorBefore` | `boolean` | No | Separator above the item. |
| `confirm` | `string` | No | Sentence sent as `data-agent-confirm`; destructive items default to the label. |
| `onSelect` | `() => void` | No | Item handler. |

## Keyboard and motion

Built on `Button` (`@ui-sdk/react/button`) and `Menu` (`@ui-sdk/react/menu`). Tab moves between the primary button and the menu trigger. Press Enter or Space on the primary button to run the default action, or on the chevron trigger to open the menu. Use Arrow keys inside the menu, Enter to select, and Escape to close and return focus to the trigger. Both halves use the D36 press recipe (`scale(0.97)` independently), and the menu uses the D36 enter/exit popup recipe with reduced motion fading.

Set `confirm` on any destructive or financial option to a sentence that names the effect. `SplitButton` forwards `confirm` as `data-agent-confirm` on the rendered menu item so UI SDK's agent bridge requires a person's confirmation before running it. When `destructive` is `true` and `confirm` is omitted, `data-agent-confirm` defaults to the item label.

## OpenUI

Use `SplitButton(label, items, variant?, menuLabel?, disabled?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The OpenUI definition accepts one to six secondary options. Both halves are disabled while streaming. The primary action emits `{ type: "SplitButtonPrimary", params: { label } }`; a secondary option emits `{ type: "SplitButtonOption", params: { value } }`. The action text is the selected button or option label. The action uses the enclosing form name, or `"SplitButton"` outside a form. See [TensquadsRenderer](../../openui/TensquadsRenderer.md) for action handling.

## Credits

Takes the split action button pattern from UI Stacks (MIT), rebuilt on UI SDK `Button`, `Menu`, and Agent-UI tokens.
