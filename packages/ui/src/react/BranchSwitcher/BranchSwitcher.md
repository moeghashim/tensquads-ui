# BranchSwitcher

Previous and next version controls with a localized counter (`2 of 3` / `٢ من ٣`) for switching between reply branches. Pair with `BranchSwitcherContent` to animate the reply swap.

`BranchSwitcherContent` accepts `branchKey`, `direction` (`"next" | "prev"`, default `"next"`), and `children`. Change `branchKey` with the active branch to remount its content and restart the entry animation. Local state inside that content resets on each branch change.

```tsx
import { BranchSwitcher, BranchSwitcherContent, type BranchDirection } from "@tensquads/ui/react";
import { useState } from "react";

const replies = ["Refund approved.", "Refund approved. A replacement ships today.", "I need one photo of the damage."];

export function ReplyVersions() {
	const [branch, setBranch] = useState(1);
	const [direction, setDirection] = useState<BranchDirection>("next");

	return (
		<>
			<BranchSwitcherContent branchKey={branch} direction={direction}>
				<p>{replies[branch - 1]}</p>
			</BranchSwitcherContent>
			<BranchSwitcher
				value={branch}
				total={replies.length}
				onValueChange={(next, details) => {
					setDirection(details.direction);
					setBranch(next);
				}}
			/>
		</>
	);
}
```

## Props

### BranchSwitcher

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number` | No | — | Branch index from 1 (controlled). |
| `defaultValue` | `number` | No | `1` | Branch index at first render. |
| `total` | `number` | Yes | — | Number of reply versions. |
| `onValueChange` | `(value: number, details: BranchChangeDetails) => void` | No | — | Called when the branch changes. |
| `disabled` | `boolean` | No | `false` | Disables both buttons. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Digit format and default labels. |
| `labels` | `BranchSwitcherLabels` | No | — | Overrides default copy. |

Other `<div>` props are forwarded.

### BranchSwitcherContent

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `branchKey` | `string \| number` | Yes | — | A new value remounts the content and plays the entry motion. State inside resets. |
| `direction` | `"prev" \| "next"` | No | `"next"` | Direction of the entry motion. |
| `children` | `ReactNode` | No | — | Content of the branch. |

### BranchChangeDetails

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `direction` | `"prev" \| "next"` | Yes | Button that changed the branch. |

### BranchSwitcherLabels

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `group` | `string` | No | Name of the group. |
| `previous` | `string` | No | Name of the previous button. |
| `next` | `string` | No | Name of the next button. |
| `formatCount` | `(current: number, total: number) => string` | No | Counter text. |

## Keyboard and motion

Built with `definePrimitive` from `@ui-sdk/core` and `createParts` from `@ui-sdk/react/primitive`. The primitive exposes `previous` and `next` actions to UI SDK's agent bridge.

Press Previous or Next with Enter or Space, or use Left and Right arrow keys inside the group (mirrored in RTL). Boundary buttons disable at the first and last version. When the focused button becomes disabled, focus moves to the other button if it is enabled, including when the button received focus before hydration. This also applies when the host updates `value` or `total`. Focus outside the switcher stays where it is.

`BranchSwitcherContent` fades in the replacement content over `--ts-duration-basic` with a directional inline offset that mirrors in RTL; reduced motion fades without movement.

## OpenUI

BranchSwitcher is without an OpenUI definition because branch navigation belongs to local conversation chrome with host state, not streamed agent content.

## Credits

Takes the reply branch switcher idea from UI Stacks (MIT), rebuilt on UI SDK core primitives and Agent-UI tokens.
