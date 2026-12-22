# Tree

Import `Tree`, `TreeItem`, `TreeItemLabel`, `TreeItemIndicator`, `TreeItemCheckbox`, `TreeGroup`, `TreeItems`, `createTreeController`, `toggleTreeChecked`, `treeCheckedStates`, `treeFromPaths`, `visibleTreeRows`, and the matching prop types from `@tensquads/ui/react`. Tree wraps UI SDK's `@ui-sdk/react/tree` parts and keeps their `data-slot`, `render` prop, selection (`mode`, `value`, `defaultValue`, `onValueChange`), expansion (`expanded`, `defaultExpanded`, `onExpandedChange`), checkbox, lazy-loading, and forwarded props.

Give `Tree` an `aria-label` and every `TreeItem` a unique `value`. Up and Down Arrow move between visible rows, Right and Left Arrow expand and collapse branches (mirrored automatically in RTL), Home and End jump to the ends, and Enter or Space selects or activates. `TreeItemIndicator` renders a directional chevron by default.

```tsx
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@tensquads/ui/react";

export function CatalogTree() {
	return (
		<Tree aria-label="Store catalog" defaultExpanded={["catalog", "tableware"]} defaultValue="mugs">
			<TreeItem value="catalog">
				<TreeItemLabel>
					<TreeItemIndicator />
					<span>Catalog</span>
				</TreeItemLabel>
				<TreeGroup>
					<TreeItem value="tableware">
						<TreeItemLabel>
							<TreeItemIndicator />
							<span>Tableware</span>
						</TreeItemLabel>
						<TreeGroup>
							<TreeItem value="mugs">
								<TreeItemLabel>Stoneware mugs</TreeItemLabel>
							</TreeItem>
							<TreeItem value="boards">
								<TreeItemLabel>Olive wood boards</TreeItemLabel>
							</TreeItem>
						</TreeGroup>
					</TreeItem>
				</TreeGroup>
			</TreeItem>
		</Tree>
	);
}
```

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Tree

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `aria-label` | `string` | No | — | Accessible name. Set it. |
| `mode` | `"none" \| "single" \| "multiple"` | No | `"single"` | Selection mode. |
| `value` | `TreeValue<Mode>` | No | — | Controlled selection. |
| `defaultValue` | `TreeValue<Mode>` | No | — | Initial selection. |
| `onValueChange` | `(value: TreeValue<Mode>, details: ChangeDetails<TreeValueChangeReason>) => void` | No | — | Called on selection. |
| `activation` | `"automatic" \| "manual"` | No | — | Whether focus selects a row. |
| `expanded` | `string[]` | No | — | Controlled open branches. |
| `defaultExpanded` | `string[]` | No | — | Initial open branches. |
| `onExpandedChange` | `(expanded: string[], details: ChangeDetails<TreeExpandedChangeReason>) => void` | No | — | Called on expand or collapse. |
| `expandOnPress` | `boolean` | No | — | A press on a branch row toggles it. |
| `checkable` | `boolean` | No | — | Turns on checkboxes. |
| `checked` | `string[]` | No | — | Controlled checked rows. |
| `defaultChecked` | `string[]` | No | — | Initial checked rows. |
| `onCheckedChange` | `(checked: string[], details: ChangeDetails<TreeCheckedChangeReason>) => void` | No | — | Called on check change. |
| `checkStrategy` | `"leaf" \| "trunk" \| "branch" \| "independent"` | No | — | How parent and child checks relate. |
| `items` | `TreeItemData[]` | No | — | Rows as data, in place of composed parts. |
| `paths` | `readonly string[]` | No | — | Rows built from path strings. |
| `onAction` | `(value: string, details: TreeActionDetails) => unknown` | No | — | Called when a row is activated. |
| `pendingAnnouncement` | `string` | No | — | Screen-reader text while work runs. |
| `loadChildren` | `(value: string, details: { signal: AbortSignal }) => void \| Promise<unknown>` | No | — | Loads the children of a branch when it opens. |
| `current` | `string \| null` | No | — | Row for the current page. |
| `disabled` | `boolean` | No | — | Disables the tree. |
| `focusableWhenDisabled` | `boolean` | No | — | Keeps disabled rows focusable. |
| `keepMounted` | `boolean` | No | — | Keeps closed branches in the DOM. |
| `hiddenUntilFound` | `boolean` | No | — | Lets find-in-page open branches. |
| `announcement` | `(change: TreeAnnouncement) => string \| null \| undefined` | No | — | Replaces the announced text. |

### TreeItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Unique value of the row. |
| `branch` | `boolean` | No | — | Marks a row with no rendered children as a branch. |
| `disabled` | `boolean` | No | — | Blocks selection and checking. |
| `label` | `string` | No | — | Text for typeahead when the row has no plain text. |

### TreeGroup

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `keepMounted` | `boolean` | No | — | Keeps the closed group in the DOM. |
| `hiddenUntilFound` | `boolean` | No | — | Lets find-in-page open it. |

### TreeItems

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `items` | `TreeItemData[]` | Yes | — | Rows to render from data. |

`TreeItemLabel`, `TreeItemIndicator` and `TreeItemCheckbox` read the state of their row and need no props of their own.

### TreeItemData

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | Yes | Unique id of the row. |
| `label` | `string` | Yes | Text shown and matched by typeahead. |
| `children` | `TreeItemData[]` | No | Child rows; omit for a leaf. |
| `disabled` | `boolean` | No | Blocks selection and checking. |
| `href` | `string` | No | Makes the row a link. |

## OpenUI

Use `Tree(label, items, defaultExpanded?, defaultValue?)`. The OpenUI definition accepts serializable `label`, nested `items` (`value`, `label`, optional `disabled`, optional `children`), optional `defaultExpanded`, and optional `defaultValue` props. Items support at most three levels, counting the root as level one. Validation rejects children beyond level three instead of dropping them.

Rows indent on the inline-start edge using `--tree-level` so Arabic RTL mirrors automatically. Branch groups fade over `--ts-duration-basic` and `--ts-ease-enter`, and branch chevrons rotate 90 degrees along the inline direction. Reduced motion removes chevron rotation transitions and keeps fades.

Credits: motion recipe and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
