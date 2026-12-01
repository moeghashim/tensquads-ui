"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps } from "react";

const breadcrumbs = definePrimitive({
	name: "breadcrumbs",
	options: {},
	state: () => ({}),
	api: () => ({}),
	slots: (slot) => ({
		root: slot({
			attrs: () => ({}),
		}),
		list: slot({
			attrs: () => ({}),
		}),
		item: slot({
			attrs: () => ({}),
		}),
		link: slot({
			attrs: () => ({}),
		}),
		page: slot({
			attrs: () => ({
				"aria-current": "page",
				"data-current": "",
			}),
		}),
		separator: slot({
			attrs: () => ({
				"aria-hidden": "true",
			}),
		}),
		ellipsis: slot({
			attrs: () => ({}),
		}),
	}),
});

const {
	Root: UiBreadcrumbs,
	List: UiBreadcrumbsList,
	Item: UiBreadcrumbsItem,
	Link: UiBreadcrumbsLink,
	Page: UiBreadcrumbsPage,
	Separator: UiBreadcrumbsSeparator,
	Ellipsis: UiBreadcrumbsEllipsis,
} = createParts(breadcrumbs, {
	root: "nav",
	list: "ol",
	item: "li",
	link: "a",
	page: "span",
	separator: "li",
	ellipsis: "span",
});

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export type BreadcrumbsProps = ComponentProps<typeof UiBreadcrumbs>;
export function Breadcrumbs({
	className,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	...props
}: BreadcrumbsProps) {
	return (
		<UiBreadcrumbs
			{...props}
			aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Breadcrumb")}
			aria-labelledby={ariaLabelledBy}
			className={classes(className, "ts-breadcrumbs")}
		/>
	);
}

export type BreadcrumbsListProps = ComponentProps<typeof UiBreadcrumbsList>;
export function BreadcrumbsList({ className, ...props }: BreadcrumbsListProps) {
	return <UiBreadcrumbsList {...props} className={classes(className, "ts-breadcrumbs__list")} />;
}

export type BreadcrumbsItemProps = ComponentProps<typeof UiBreadcrumbsItem>;
export function BreadcrumbsItem({ className, ...props }: BreadcrumbsItemProps) {
	return <UiBreadcrumbsItem {...props} className={classes(className, "ts-breadcrumbs__item")} />;
}

export type BreadcrumbsLinkProps = ComponentProps<typeof UiBreadcrumbsLink>;
export function BreadcrumbsLink({ className, ...props }: BreadcrumbsLinkProps) {
	return <UiBreadcrumbsLink {...props} className={classes(className, "ts-breadcrumbs__link")} />;
}

export type BreadcrumbsPageProps = ComponentProps<typeof UiBreadcrumbsPage>;
export function BreadcrumbsPage({ className, ...props }: BreadcrumbsPageProps) {
	return <UiBreadcrumbsPage {...props} className={classes(className, "ts-breadcrumbs__page")} />;
}

export type BreadcrumbsSeparatorProps = ComponentProps<typeof UiBreadcrumbsSeparator>;
export function BreadcrumbsSeparator({ className, children, ...props }: BreadcrumbsSeparatorProps) {
	return (
		<UiBreadcrumbsSeparator {...props} className={classes(className, "ts-breadcrumbs__separator")}>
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
		</UiBreadcrumbsSeparator>
	);
}

export type BreadcrumbsEllipsisProps = ComponentProps<typeof UiBreadcrumbsEllipsis>;
export function BreadcrumbsEllipsis({ className, children, ...props }: BreadcrumbsEllipsisProps) {
	return (
		<UiBreadcrumbsEllipsis {...props} className={classes(className, "ts-breadcrumbs__ellipsis")}>
			{children !== undefined ? children : "…"}
		</UiBreadcrumbsEllipsis>
	);
}
