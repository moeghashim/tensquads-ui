# Autocomplete

Import `Autocomplete` and its parts (`AutocompleteLabel`, `AutocompleteInput`, `AutocompleteTrigger`, `AutocompleteClear`, `AutocompleteContent`, `AutocompleteList`, `AutocompleteItem`, `AutocompleteItemText`, `AutocompleteEmpty`, `AutocompleteGroup`, `AutocompleteGroupLabel`, `AutocompleteSeparator`) from `@tensquads/ui/react`. They wrap `@ui-sdk/react/autocomplete` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

Use `Autocomplete` for a free-text input with typeahead suggestions where any typed text is a valid value. Typing filters suggestions while focus stays in the input. Arrow keys highlight suggestions, Enter fills the highlighted suggestion, and Escape closes the popup while keeping the typed text.

```tsx
import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteEmpty,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteLabel,
	AutocompleteList,
} from "@tensquads/ui/react";

const products = ["Linen throw, sand", "Linen cushion cover, oat", "Stoneware mug, clay"];

export function ProductSearch() {
	return (
		<Autocomplete>
			<AutocompleteLabel>Product SKU or title</AutocompleteLabel>
			<AutocompleteInput placeholder="Search SKU or product name" />
			<AutocompleteContent>
				<AutocompleteEmpty>No matching products.</AutocompleteEmpty>
				<AutocompleteList>
					{products.map((product) => (
						<AutocompleteItem key={product} value={product}>
							{product}
						</AutocompleteItem>
					))}
				</AutocompleteList>
			</AutocompleteContent>
		</Autocomplete>
	);
}
```

## Props

### Autocomplete

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Text of the input (controlled). |
| `defaultValue` | `string` | No | — | Text at first render. |
| `onValueChange` | `(value: string, details: AutocompleteValueChangeDetails) => void` | No | — | Called when the text changes. |
| `open` | `boolean` | No | — | Popup state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Popup state at first render. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<AutocompleteOpenChangeReason>) => void` | No | — | Called when the popup opens or closes. |
| `disabled` | `boolean` | No | `false` | Disables the input. |

The root also forwards other UI SDK props, such as `items`, `filter`, `name`, `required` and `readOnly`.

### AutocompleteItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Text that the input takes on selection. |
| `label` | `string` | No | — | Text used to filter and show the item. |
| `keywords` | `string[]` | No | — | Extra search words. |
| `disabled` | `boolean` | No | `false` | Disables the item. |

The other parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

The suggestion popup enters and exits via `data-starting-style` and `data-ending-style` with `--ts-duration-enter`, `--ts-ease-enter`, `--ts-duration-exit`, and `--ts-ease-exit`. Reduced motion fades without movement.

## OpenUI

The OpenUI definition accepts `Autocomplete(label, suggestions, value?, placeholder?, disabled?, name?)`. Supply 1–30 non-empty suggestion strings. The text value defaults to `""` and can differ from every suggestion. Result announcements read `OpenUILocaleContext` (defaulting to `"en"`). See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
