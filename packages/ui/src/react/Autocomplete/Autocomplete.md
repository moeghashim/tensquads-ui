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

<Autocomplete>
  <AutocompleteLabel>Product SKU or title</AutocompleteLabel>
  <AutocompleteInput placeholder="Search SKU or product name" />
  <AutocompleteContent>
    <AutocompleteEmpty>No matching products.</AutocompleteEmpty>
    <AutocompleteList>
      <AutocompleteItem value="Linen throw, sand">Linen throw, sand</AutocompleteItem>
      <AutocompleteItem value="Linen cushion cover, oat">Linen cushion cover, oat</AutocompleteItem>
    </AutocompleteList>
  </AutocompleteContent>
</Autocomplete>;
```

## Motion

The suggestion popup enters and exits via `data-starting-style` and `data-ending-style` with `--ts-duration-enter`, `--ts-ease-enter`, `--ts-duration-exit`, and `--ts-ease-exit`. Reduced motion fades without movement.

## OpenUI

The OpenUI definition accepts `Autocomplete(label, suggestions, value?, placeholder?, disabled?, name?)`. Supply 1–30 non-empty suggestion strings. The text value defaults to `""` and can differ from every suggestion. Result announcements read `OpenUILocaleContext` (defaulting to `"en"`). See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
