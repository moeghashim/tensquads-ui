# Combobox

Import `Combobox` and its parts (`ComboboxLabel`, `ComboboxInput`, `ComboboxTrigger`, `ComboboxClear`, `ComboboxContent`, `ComboboxList`, `ComboboxItem`, `ComboboxItemIndicator`, `ComboboxItemText`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxSeparator`, `ComboboxChips`, `ComboboxChip`, `ComboboxChipRemove`) from `@tensquads/ui/react`. They wrap `@ui-sdk/react/combobox` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

Use `Combobox` when the value must be chosen from a list of options and users benefit from filtering by typing. Typing filters options while focus stays in the input. Arrow keys move the highlight, Enter selects the highlighted option, and Escape closes the popup and restores the selected label.

`ComboboxEmpty` announces its message through its own polite status region (`role="status"`, `aria-live="polite"`). The shared result announcer does not repeat that empty message.

```tsx
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
} from "@tensquads/ui/react";

const cities = [
	{ value: "riyadh", label: "Riyadh" },
	{ value: "jeddah", label: "Jeddah" },
];

export function DestinationCity() {
	return (
		<Combobox defaultValue="riyadh">
			<ComboboxLabel>Destination city</ComboboxLabel>
			<div className="ts-combobox-control">
				<ComboboxInput placeholder="Search cities" />
				<ComboboxTrigger aria-label="Show cities" />
			</div>
			<ComboboxContent>
				<ComboboxEmpty>No cities match.</ComboboxEmpty>
				<ComboboxList>
					{cities.map((city) => (
						<ComboboxItem key={city.value} value={city.value} label={city.label}>
							{city.label}
							<ComboboxItemIndicator />
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}
```

## Props

### Combobox

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `T \| T[] \| null` | No | — | Selected value (controlled). An array with `multiple`. |
| `defaultValue` | `T \| T[] \| null` | No | — | Selected value at first render. |
| `onValueChange` | `(value: T \| T[] \| null, details: ChangeDetails<ComboboxValueChangeReason>) => void` | No | — | Called when the selection changes. |
| `multiple` | `boolean` | No | `false` | Allows several selections. |
| `open` | `boolean` | No | — | Popup state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Popup state at first render. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<ComboboxOpenChangeReason>) => void` | No | — | Called when the popup opens or closes. |
| `disabled` | `boolean` | No | `false` | Disables the control. |

The root also forwards other UI SDK props, such as `items`, `filter`, `name` and `required`.

### ComboboxItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `T` | Yes | — | Value of the option. |
| `label` | `string` | No | — | Text used to filter and show the option. |
| `keywords` | `string[]` | No | — | Extra search words. |
| `disabled` | `boolean` | No | `false` | Disables the option. |

The other parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

The popup uses the enter and exit overlay recipe through `data-starting-style` and `data-ending-style` (`--ts-duration-enter` and `--ts-duration-exit`). Reduced motion fades without movement.

## OpenUI

The OpenUI definition accepts `Combobox(label, options, value?, placeholder?, emptyText?, disabled?, name?)`. Supply 1–30 distinct, non-empty option strings. If supplied, `value` must match an option. Omit it to start without a selection. Invalid props render no control and register no form default. Result announcements read `OpenUILocaleContext` (defaulting to `"en"`). When `emptyText` is omitted, the empty message also uses that locale. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
