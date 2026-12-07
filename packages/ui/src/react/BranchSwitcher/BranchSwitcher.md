# BranchSwitcher

Previous and next version controls with a localized counter (`2 of 3` / `٢ من ٣`) for switching between reply branches. Pair with `BranchSwitcherContent` to animate the reply swap.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `number` | Controlled 1-based branch index (`1..total`). |
| `defaultValue` | `number` | Initial 1-based branch index when uncontrolled. Defaults to `1`. |
| `total` | `number` | Total number of reply versions. |
| `onValueChange` | `(value: number, details: { direction: "prev" \| "next" }) => void` | Called when the active branch changes. |
| `disabled` | `boolean` | Disables both navigation buttons. |
| `locale` | `"en" \| "ar"` | Controls digit formatting and default labels. Defaults to `"en"`. |
| `labels` | `BranchSwitcherLabels` | Overrides default copy for `group`, `previous`, `next`, and `formatCount`. |

`BranchSwitcherContent` accepts `branchKey`, `direction` (`"next" | "prev"`, default `"next"`), and `children`. Change `branchKey` with the active branch to remount its content and restart the entry animation. Local state inside that content resets on each branch change.

## Keyboard and motion

Built with `definePrimitive` from `@ui-sdk/core` and `createParts` from `@ui-sdk/react/primitive`. The primitive exposes `previous` and `next` actions to UI SDK's agent bridge.

Press Previous or Next with Enter or Space, or use Left and Right arrow keys inside the group (mirrored in RTL). Boundary buttons disable at the first and last version. When the focused button becomes disabled, focus moves to the other button if it is enabled, including when the button received focus before hydration. This also applies when the host updates `value` or `total`. Focus outside the switcher stays where it is.

`BranchSwitcherContent` fades in the replacement content over `--ts-duration-basic` with a directional inline offset that mirrors in RTL; reduced motion fades without movement.

```tsx
import { useState } from "react";
import { BranchSwitcher, BranchSwitcherContent, type BranchDirection } from "@tensquads/ui/react";

const [branch, setBranch] = useState(1);
const [direction, setDirection] = useState<BranchDirection>("next");

<>
  <BranchSwitcherContent branchKey={branch} direction={direction}>
    <p>Version {branch}</p>
  </BranchSwitcherContent>
  <BranchSwitcher
    value={branch}
    total={3}
    onValueChange={(next, details) => {
      setDirection(details.direction);
      setBranch(next);
    }}
  />
</>
```

## OpenUI

BranchSwitcher is without an OpenUI definition because branch navigation belongs to local conversation chrome with host state, not streamed agent content.

## Credits

Takes the reply branch switcher idea from UI Stacks (MIT), rebuilt on UI SDK core primitives and Agent-UI tokens.
