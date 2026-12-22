# Menu

Import `Menu`, its parts, and their prop types from `@tensquads/ui/react`. It wraps the UI SDK Menu from `@ui-sdk/react/menu`. The exported parts keep the SDK slots, `render` prop, forwarded props, and action callback shape. `MenuTrigger` supports solid, soft, and ghost styles. Checkbox and radio items show their checked state.

Compose `Menu`, `MenuTrigger`, and `MenuContent`, then add `MenuItem` and `MenuSeparator` as needed. Use `defaultOpen` for an uncontrolled menu, or `open` with `onOpenChange(open, details)` for controlled state. `MenuTrigger` renders a medium `Button` (`variant="solid"` by default) and takes only `variant` (`"solid"`, `"soft"`, or `"ghost"`); it has no `size` prop. Supply visible children or an accessible name. Render the library `MenuTrigger` directly without `render={<Button />}` — wrapping a `Button` via `render` registers a duplicate agent control. For a compact icon-only trigger, add a scoped rule in your own stylesheet (for example `.builder-bar__overflow [data-slot="menu-trigger"].ts-menu-trigger` in `templates/workflow-builder/workflow-builder.css` using `--ts-control-sm` and `--ts-button-sm-*` tokens). `MenuContent` defaults to the SDK placement behavior; `side="bottom"` and `align="start"` keep its start edge aligned with the reading direction in RTL.

```tsx
import { Icon } from "@tensquads/ui/icons";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@tensquads/ui/react";

export function RowActions() {
	return (
		<Menu onAction={(value) => console.log(value)}>
			<MenuTrigger variant="ghost" aria-label="Row actions">
				<Icon name="more" size={16} />
			</MenuTrigger>
			<MenuContent side="bottom" align="start">
				<MenuItem value="duplicate">Duplicate</MenuItem>
			</MenuContent>
		</Menu>
	);
}
```

An `aria-label` on `MenuContent` names the popup instead of the trigger's text. Without it, the popup uses the trigger's name.

Each `MenuItem` accepts a serializable `value` and reports it through `Menu`'s `onAction(value, details)`. UI SDK handles Enter, Space, ArrowDown, arrow navigation, typeahead, Escape, outside press, focus return, and disabled-item focus. It also supports groups, shortcuts, icons, async actions, and submenus through the exported SDK parts. A disabled item stays focusable but cannot run.

Wrap an item icon in `MenuItemIcon` before the label. Add `mirror` to flip the icon in RTL. Use `mirror` only for directional icons (such as `send`, `back`, `redo`, `undo`, or `external`).

```tsx
import { Icon } from "@tensquads/ui/icons";
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuTrigger } from "@tensquads/ui/react";

export function SendMenu() {
	return (
		<Menu onAction={(value) => console.log(value)}>
			<MenuTrigger>Actions</MenuTrigger>
			<MenuContent side="bottom" align="start">
				<MenuItem value="send">
					<MenuItemIcon mirror>
						<Icon name="send" size={16} />
					</MenuItemIcon>
					Send
				</MenuItem>
			</MenuContent>
		</Menu>
	);
}
```

Use `MenuCheckboxItem` for independent options and `MenuRadioGroup` with `MenuRadioItem` for a single choice. A `MenuItemIndicator` with no children draws the check or dot. Use `keepMounted` to show its empty outline while the item is unchecked. An indicator with custom children reserves space while unchecked.

```tsx
import {
	Menu,
	MenuCheckboxItem,
	MenuContent,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuTrigger,
} from "@tensquads/ui/react";

export function ViewOptions() {
	return (
		<Menu>
			<MenuTrigger variant="ghost">View options</MenuTrigger>
			<MenuContent>
				<MenuCheckboxItem value="guides" defaultChecked>
					<MenuItemIndicator keepMounted />
					Show guides
				</MenuCheckboxItem>
				<MenuRadioGroup defaultValue="compact" aria-label="Density">
					<MenuRadioItem value="compact">
						<MenuItemIndicator keepMounted />
						Compact
					</MenuRadioItem>
					<MenuRadioItem value="comfortable">
						<MenuItemIndicator keepMounted />
						Comfortable
					</MenuRadioItem>
				</MenuRadioGroup>
			</MenuContent>
		</Menu>
	);
}
```

Use `Menu(label, items)`. The OpenUI definition accepts a non-empty trigger `label` and an `items` array with one to six actions. Each action requires non-empty `label` and `value` strings. The optional `danger` and `disabled` flags default to `false`. At most one action can be destructive. The renderer validates these limits before rendering; invalid props produce a Menu render error through `TensquadsRenderer`'s `onError` callback. OpenUI streams cannot serialize action functions. The OpenUI renderer dispatches a `tensquads:menu-action` `CustomEvent` on `document` with `{ value }` in `detail`. A client can listen for that event and run the matching local action. Hand-built React menus use the UI SDK `onAction(value, details)` callback instead.

OpenUI places the destructive action last, after a separator, and marks it with `data-agent-confirm` using its label so UI SDK's agent bridge requires a person's confirmation. For hand-built React menus, place a `MenuItem` with `destructive` last, add the separator yourself, and set `data-agent-confirm` naming the target. Menu styles use Agent-UI surface, border, shadow, radius, motion, and danger color tokens. Popup placement and collision handling come from UI SDK and follow page direction.

Motion recipes: Enter and exit on `MenuContent` and `MenuSubContent` (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit) and Press on menu items (`--ts-duration-press`, `--ts-ease-pop`). Reduced motion replaces popup movement with a fade and removes item scale. Motion recipes adapt ideas from UI Stacks.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Controlled open state. |
| `defaultOpen` | `boolean` | No | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void` | No | — | Called when the menu asks to open or close. |
| `onAction` | `(value: string, details: MenuActionDetails) => unknown` | No | — | Runs when an item is selected. |
| `onCheckedChange` | `(checked: boolean, details: MenuCheckedChangeDetails) => void` | No | — | Called when a checkbox item changes. |
| `onValueChange` | `(value: string, details: MenuValueChangeDetails) => void` | No | — | Called when a radio group changes. |

The other UI SDK root props are also forwarded. `ChangeDetails` and the `Menu*` reason and details types are UI SDK types.

### MenuTrigger

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `variant` | `"solid" \| "soft" \| "ghost"` | No | `"solid"` | Button style. There is no `size`. |
| `disabled` | `boolean` | No | `false` | Disables the trigger. |

### MenuContent

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | No | — | Side of the trigger on which the menu opens. |
| `align` | `"start" \| "center" \| "end"` | No | — | Alignment along that side. |
| `sideOffset` | `number` | No | — | Gap between trigger and menu, in pixels. |

### MenuItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Value that `onAction` reports. |
| `disabled` | `boolean` | No | `false` | Stays focusable but cannot run. |
| `destructive` | `boolean` | No | `false` | Danger style. |
| `onSelect` | `(event: Event, details: ActionDetails) => unknown` | No | — | Runs when the item is selected. |
| `data-agent-confirm` | `string` | No | — | Sentence that makes the agent bridge ask a person before this action. |

### MenuCheckboxItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Item value. |
| `checked` | `boolean` | No | — | Controlled checked state. |
| `defaultChecked` | `boolean` | No | `false` | Initial state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<MenuCheckedChangeReason>) => void` | No | — | Called on change. |
| `disabled` | `boolean` | No | `false` | Disables the item. |

### MenuRadioGroup

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string \| null` | No | — | Controlled chosen value. |
| `defaultValue` | `string \| null` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: string, details: ChangeDetails<MenuValueChangeReason>) => void` | No | — | Called on change. |

### MenuRadioItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Item value. |
| `disabled` | `boolean` | No | `false` | Disables the item. |

### MenuSub

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Controlled open state of the submenu. |
| `defaultOpen` | `boolean` | No | `false` | Initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void` | No | — | Called on change. |

`MenuSubTrigger` and `MenuContextTrigger` take `disabled`. `MenuSubContent` takes the same placement props as `MenuContent`. `MenuItems` takes `items: MenuData` (UI SDK type). The other parts forward their UI SDK part props and native HTML props.
