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

## OpenUI

Use `Tree(label, items, defaultExpanded?, defaultValue?)`. The OpenUI definition accepts serializable `label`, nested `items` (`value`, `label`, optional `disabled`, optional `children`), optional `defaultExpanded`, and optional `defaultValue` props. Items support at most three levels, counting the root as level one. Validation rejects children beyond level three instead of dropping them.

Rows indent on the inline-start edge using `--tree-level` so Arabic RTL mirrors automatically. Branch groups fade over `--ts-duration-basic` and `--ts-ease-enter`, and branch chevrons rotate 90 degrees along the inline direction. Reduced motion removes chevron rotation transitions and keeps fades.

Credits: motion recipe and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
