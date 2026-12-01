"use client";

import {
	createTreeController,
	type TreeMode,
	toggleTreeChecked,
	treeCheckedStates,
	treeFromPaths,
	Tree as UiTree,
	TreeGroup as UiTreeGroup,
	TreeItem as UiTreeItem,
	TreeItemCheckbox as UiTreeItemCheckbox,
	TreeItemIndicator as UiTreeItemIndicator,
	TreeItemLabel as UiTreeItemLabel,
	TreeItems as UiTreeItems,
	visibleTreeRows,
} from "@ui-sdk/react/tree";
import type { ComponentProps } from "react";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export type { TreeItemData, TreeMode } from "@ui-sdk/react/tree";
export { createTreeController, toggleTreeChecked, treeCheckedStates, treeFromPaths, visibleTreeRows };

export type TreeProps<Mode extends TreeMode = "single"> = ComponentProps<typeof UiTree<Mode>>;
export function Tree<Mode extends TreeMode = "single">({ className, ...props }: TreeProps<Mode>) {
	return <UiTree {...props} className={classes(className, "ts-tree")} />;
}

export type TreeItemProps = ComponentProps<typeof UiTreeItem>;
export function TreeItem({ className, ...props }: TreeItemProps) {
	return <UiTreeItem {...props} className={classes(className, "ts-tree__item")} />;
}

export type TreeItemLabelProps = ComponentProps<typeof UiTreeItemLabel>;
export function TreeItemLabel({ className, ...props }: TreeItemLabelProps) {
	return <UiTreeItemLabel {...props} className={classes(className, "ts-tree__label")} />;
}

export type TreeItemIndicatorProps = ComponentProps<typeof UiTreeItemIndicator>;
export function TreeItemIndicator({ className, children, ...props }: TreeItemIndicatorProps) {
	return (
		<UiTreeItemIndicator {...props} className={classes(className, "ts-tree__indicator")}>
			{children !== undefined ? (
				children
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M6 4l4 4-4 4" />
				</svg>
			)}
		</UiTreeItemIndicator>
	);
}

export type TreeItemCheckboxProps = ComponentProps<typeof UiTreeItemCheckbox>;
export function TreeItemCheckbox({ className, children, ...props }: TreeItemCheckboxProps) {
	return (
		<UiTreeItemCheckbox {...props} className={classes(className, "ts-tree__checkbox")}>
			{children !== undefined
				? children
				: (state) => (
						<svg
							aria-hidden="true"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							{state.checked === "indeterminate" ? (
								<path d="M3.5 8h9" />
							) : state.checked ? (
								<path d="M3.5 8.5l3 3 6-7" />
							) : null}
						</svg>
					)}
		</UiTreeItemCheckbox>
	);
}

export type TreeGroupProps = ComponentProps<typeof UiTreeGroup>;
export const TreeGroup = UiTreeGroup;

export type TreeItemsProps = ComponentProps<typeof UiTreeItems>;
export const TreeItems = UiTreeItems;
