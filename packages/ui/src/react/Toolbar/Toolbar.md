# Toolbar

Import `Toolbar` from `@tensquads/ui/react`. It groups up to six icon controls in a floating toolbar. The toolbar has no OpenUI definition because it is application chrome with callbacks (D28).

Pass `label` as the accessible name and an `items` array of toggles, buttons and separators. Every control has a `label`, an icon and a tooltip with the same text. Toggle state is controlled by `pressed` and `onPressedChange`; buttons call `onClick`. Disabled controls remain reachable with toolbar arrow navigation.

```tsx
import { Toolbar } from "@tensquads/ui/react";
import { Icon } from "@tensquads/ui/icons";
import { useState } from "react";

export function CanvasToolbar() {
	const [pan, setPan] = useState(true);
	return (
		<Toolbar
			label="Canvas tools"
			items={[
				{ type: "toggle", id: "pan", label: "Pan", icon: <Icon name="hand" />, pressed: pan, onPressedChange: setPan },
				{ type: "separator", id: "history" },
				{ type: "button", id: "undo", label: "Undo", icon: <Icon name="undo" />, onClick: () => console.log("undo") },
				{ type: "button", id: "redo", label: "Redo", icon: <Icon name="redo" />, onClick: () => console.log("redo") },
			]}
		/>
	);
}
```

Enabled, unpressed controls use `ghost-hover` on hover. Pressed controls use `primary` ink and a `primary-soft` fill. In light mode, their hover fill is `primary-soft-hover`. In dark mode, a `ghost-active` overlay lifts the pressed fill above the toolbar background, including on hover.

The consumer owns mode groups. To make Pan and Select exclusive, keep one mode in host state and pass `pressed={mode === "pan"}` and `pressed={mode === "select"}` to the two toggle items. Update that one state from both `onPressedChange` callbacks. Place Pan and Select first, then history actions. The spec limits the toolbar to six controls.

The toolbar does not position itself. For a bottom-centre canvas toolbar, use:

```css
.canvas-toolbar {
  position: absolute;
  inset-block-end: var(--ts-space-6);
  inset-inline: 0;
  margin-inline: auto;
  inline-size: fit-content;
}
```

It uses the UI SDK toolbar's one-tab-stop arrow navigation, including Home, End and reading-direction-aware arrows.

Motion recipe: Press (`--ts-duration-press`, `--ts-ease-pop`) on toolbar buttons and toggles. Reduced motion keeps the pressed state and removes scale. Motion recipes adapt ideas from UI Stacks.

## Props

`Toolbar` also forwards the other UI SDK and native HTML props of its element, except `children` and `aria-label`.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Accessible name of the toolbar. |
| `items` | `readonly ToolbarItem[]` | Yes | — | Controls and separators, at most six controls. |
| `orientation` | `"horizontal" \| "vertical"` | No | — | Layout and arrow key direction. |
| `loop` | `boolean` | No | — | Arrow keys wrap at the ends. |
| `disabled` | `boolean` | No | — | Disables all controls. |

`ToolbarItem` is one of three objects, chosen by `type`.

### ToolbarItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `type` | `"toggle" \| "button" \| "separator"` | Yes | Kind of item. |
| `id` | `string` | Yes | Unique key. |
| `label` | `string` | No | Name and tooltip text; required for toggles and buttons. |
| `icon` | `ReactNode` | No | Icon; required for toggles and buttons. |
| `pressed` | `boolean` | No | Toggle state; required for toggles. |
| `onPressedChange` | `(pressed: boolean) => void` | No | Called on press; required for toggles. |
| `onClick` | `() => void` | No | Called on press; required for buttons. |
| `disabled` | `boolean` | No | Disables a toggle or button. |
