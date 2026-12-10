# Popover

Import `Popover`, its parts, `createPopoverController`, and the matching prop types from `@tensquads/ui/react`. Popover wraps UI SDK's `@ui-sdk/react/popover` parts: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`, `PopoverClose`, `PopoverArrow`, and `PopoverShortcut`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props.

Use Popover for inline controls and quick edits anchored to a trigger. Include a `PopoverTitle` to name the panel. UI SDK manages positioning, collision flipping, focus movement, Escape and outside-press dismissal, and focus return. Use `open` and `onOpenChange` for controlled state, or `defaultOpen` for an initially open panel. `PopoverContent` defaults `sideOffset` to `8` and supports `side`, `align`, `initialFocus`, `finalFocus`, and `keepMounted`.

```tsx
import { Button, Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@tensquads/ui/react";

export function DispatchPopover() {
	return (
		<Popover>
			<PopoverTrigger render={<Button variant="soft" />}>Assign courier</PopoverTrigger>
			<PopoverContent>
				<PopoverTitle>Dispatch settings</PopoverTitle>
				<PopoverDescription>Changes apply to order #1044 only.</PopoverDescription>
				<div data-slot="popover-actions">
					<PopoverClose render={<Button variant="solid" size="sm" />}>Done</PopoverClose>
				</div>
			</PopoverContent>
		</Popover>
	);
}
```

Use `Popover(triggerLabel, title, description, closeLabel)`. The OpenUI definition accepts serializable `triggerLabel`, `title`, `description`, and `closeLabel` props. The OpenUI view loads its Popover parts after mounting in the browser and renders no server content.

The panel uses `surface-elevated`, `border-subtle`, `radius-xl`, `shadow-overlay`, and `shadow-hairline`. Enter motion scales from `0.96` to `1` and fades in via `data-starting-style` over `--ts-duration-enter` and `--ts-ease-enter`. Exit motion uses `data-ending-style` over `--ts-duration-exit` and `--ts-ease-exit`. Reduced motion replaces scaling with a fade. Layout uses logical properties and stays within the viewport.

Credits: motion recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
