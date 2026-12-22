# Drawer

Import `Drawer`, its parts, `createDrawerController`, and the matching prop types from `@tensquads/ui/react`. Drawer wraps UI SDK's `@ui-sdk/react/drawer` parts: `Drawer`, `DrawerTrigger`, `DrawerBackdrop`, `DrawerContent`, `DrawerHandle`, `DrawerTitle`, `DrawerDescription`, `DrawerClose`, `DrawerOutlet`, and `DrawerShortcut`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props.

Drawer opens from `inline-end` by default (right in LTR, left in RTL). The `"inline-end"` and `"inline-start"` sides become `"bottom"` after mounting when the viewport matches `max-width: 32rem`. Pass `side="bottom"` for a bottom sheet at every width. Other UI SDK side values pass through without the phone override. Include a `DrawerTitle` to name the sheet. UI SDK manages focus trapping, Escape and backdrop dismissal, scroll locking, and focus return.

```tsx
import { Button, Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@tensquads/ui/react";

export function OrderDrawer() {
	return (
		<Drawer>
			<DrawerTrigger render={<Button variant="outline" />}>Order details</DrawerTrigger>
			<DrawerBackdrop />
			<DrawerContent>
				<DrawerTitle>Order #1044</DrawerTitle>
				<DrawerDescription>Paid via Mada ending in 4421.</DrawerDescription>
				<div data-slot="drawer-body">Handled by Pisa.</div>
				<div data-slot="drawer-actions">
					<DrawerClose render={<Button variant="solid" />}>Close</DrawerClose>
				</div>
			</DrawerContent>
		</Drawer>
	);
}
```

Use `Drawer(triggerLabel, title, description, body, closeLabel, side?)`. The OpenUI definition requires serializable `triggerLabel`, `title`, `description`, `body`, and `closeLabel` props. Its optional `side` accepts `"inline-end"` (the default), `"inline-start"`, or `"bottom"`. The OpenUI view loads its Drawer parts after mounting in the browser and renders no server content.

## Props

### Drawer

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `side` | `"inline-end" \| "inline-start" \| "bottom" \| "top" \| "start" \| "end" \| "left" \| "right"` | No | `"inline-end"` | Edge of the sheet. Below `32rem`, inline sides become `bottom`. |
| `open` | `boolean` | No | — | Open state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Open state at first render. |
| `onOpenChange` | `(open: boolean, details: DialogOpenChangeDetails<DrawerOpenChangeReason>) => void` | No | — | Called when the drawer opens or closes. |

The root also forwards other UI SDK Drawer props, such as `snapPoints`, `dismissible` and `controller`.

The parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

Drag a dismissible sheet toward its edge to close it. Drag the other way to feel rubber-band resistance. A short, slow release springs back. A long drag or fast flick dismisses the sheet. Logical edges mirror in RTL. Snap points, custom drivers and custom physics use UI SDK handling. Reduced motion skips spring travel and uses a fade.

Credits: motion recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
