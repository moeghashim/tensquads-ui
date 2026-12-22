# Select

Import `Select` and its parts (`SelectLabel`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectList`, `SelectItem`, `SelectItemIcon`, `SelectItemIndicator`, `SelectGroup`, `SelectGroupLabel`, `SelectSeparator`, `SelectEmpty`, `SelectInput`, `SelectClear`, `SelectSelectAll`) from `@tensquads/ui/react`. They wrap `@ui-sdk/react/select` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

The trigger matches `Input` height and soft fill, and the popup matches `Menu`. Render the library `SelectTrigger` directly without `render={<Button />}` — wrapping a `Button` via `render` registers a duplicate agent control. Arrow keys, Home, and End navigate the list. Enter or Space chooses the highlighted item; Escape closes the popup and returns focus to the trigger.

```tsx
import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectLabel,
	SelectList,
	SelectTrigger,
	SelectValue,
} from "@tensquads/ui/react";

export function AssigneeSelect() {
	return (
		<Select defaultValue="pisa" placeholder="Choose squadmate">
			<SelectLabel>Assigned squadmate</SelectLabel>
			<SelectTrigger>
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectList>
					<SelectItem value="petra">
						Petra · Squad lead
						<SelectItemIndicator />
					</SelectItem>
					<SelectItem value="pisa">
						Pisa · Orders
						<SelectItemIndicator />
					</SelectItem>
				</SelectList>
			</SelectContent>
		</Select>
	);
}
```

Wrap an item icon in `SelectItemIcon` before the label. Add `mirror` to flip the icon in RTL. Use `mirror` only for directional icons (such as `send`, `back`, `redo`, `undo`, or `external`).

```tsx
import { Icon } from "@tensquads/ui/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectLabel,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@tensquads/ui/react";

export function ActionSelect() {
	return (
		<Select defaultValue="send" placeholder="Choose action">
			<SelectLabel>Delivery action</SelectLabel>
			<SelectTrigger>
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectList>
					<SelectItem value="send">
						<SelectItemIcon mirror>
							<Icon name="send" size={16} />
						</SelectItemIcon>
						Send now
						<SelectItemIndicator />
					</SelectItem>
				</SelectList>
			</SelectContent>
		</Select>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Controlled open state of the popup. |
| `defaultOpen` | `boolean` | No | `false` | Initial open state. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<SelectOpenChangeReason>) => void` | No | — | Called when the popup asks to open or close. |
| `value` | `T \| T[] \| ItemsOf<T> \| null` | No | — | Controlled selection; an array with `multiple`. |
| `defaultValue` | `T \| T[] \| ItemsOf<T> \| null` | No | — | Initial selection when uncontrolled. |
| `onValueChange` | `((value: T \| null, details: ChangeDetails<SelectValueChangeReason>) => void) \| ((value: T[], details: ChangeDetails<SelectValueChangeReason>) => void)` | No | — | Called on change; `T[]` with `multiple`. |
| `multiple` | `boolean` | No | `false` | Allows several choices. |
| `items` | `ListData<T>` | No | — | Choices as data, used by `SelectValue`. |
| `placeholder` | `string` | No | — | Shown without a selection. |
| `disabled` | `boolean` | No | `false` | Disables the select. |

`ItemsOf`, `ListData` and the reason types are UI SDK types. The other UI SDK root props are also forwarded.

### SelectItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `T` | Yes | — | Value of the choice. |
| `disabled` | `boolean` | No | `false` | Disables the choice. |

`SelectTrigger` takes `disabled`. `SelectItemIndicator` draws a check without `children`. The other parts forward their UI SDK part props and native HTML props.

## Motion

The popup enters and exits with UI SDK `data-starting-style` and `data-ending-style`, using `--ts-duration-enter`, `--ts-ease-enter`, `--ts-duration-exit`, and `--ts-ease-exit`. Reduced motion replaces scale and offset with a fade.

## OpenUI

The OpenUI definition accepts `Select(label, options, value?, placeholder?, disabled?, name?)`. Supply 1–20 distinct, non-empty option strings. If supplied, `value` must match an option. Omit it to start without a selection. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
