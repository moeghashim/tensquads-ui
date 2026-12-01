"use client";

import {
	createPaginationController,
	paginationRange,
	Pagination as UiPagination,
	PaginationEllipsis as UiPaginationEllipsis,
	PaginationFirst as UiPaginationFirst,
	PaginationItem as UiPaginationItem,
	PaginationLast as UiPaginationLast,
	PaginationLink as UiPaginationLink,
	PaginationList as UiPaginationList,
	PaginationNext as UiPaginationNext,
	PaginationPrevious as UiPaginationPrevious,
} from "@ui-sdk/react/pagination";
import { type ComponentProps, createContext, type MutableRefObject, useContext, useLayoutEffect, useRef } from "react";
import { animateLayoutFromRect } from "../internal/motion/layout.js";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

type PaginationMotionStore = {
	lastRect: MutableRefObject<DOMRect | null>;
	list: MutableRefObject<HTMLElement | null>;
};

const PaginationMotionContext = createContext<PaginationMotionStore | null>(null);

function PaginationActivePill() {
	const store = useContext(PaginationMotionContext);
	const ref = useRef<HTMLSpanElement>(null);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element || !store) return;
		const previous = store.lastRect.current;
		if (previous) {
			animateLayoutFromRect(element, previous, store.list.current ?? element);
		}
		return () => {
			store.lastRect.current = element.getBoundingClientRect();
		};
	}, [store]);

	return <span ref={ref} aria-hidden="true" className="ts-pagination__indicator" />;
}

function StepIcon({ direction }: { direction: "previous" | "next" }) {
	return (
		<svg
			aria-hidden="true"
			className="ts-pagination__icon"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={direction === "previous" ? "M10 4L6 8l4 4" : "M6 4l4 4-4 4"} />
		</svg>
	);
}

export { createPaginationController, paginationRange };

export type PaginationProps = ComponentProps<typeof UiPagination>;
export function Pagination({ className, ...props }: PaginationProps) {
	const lastRect = useRef<DOMRect | null>(null);
	const list = useRef<HTMLElement | null>(null);
	const store = useRef<PaginationMotionStore>({ lastRect, list }).current;

	return (
		<PaginationMotionContext.Provider value={store}>
			<UiPagination {...props} className={classes(className, "ts-pagination")} />
		</PaginationMotionContext.Provider>
	);
}

export type PaginationListProps = ComponentProps<typeof UiPaginationList>;
export function PaginationList({ className, ref, ...props }: PaginationListProps) {
	const store = useContext(PaginationMotionContext);
	return (
		<UiPaginationList
			{...props}
			ref={(node) => {
				if (store) store.list.current = node;
				const cleanup = typeof ref === "function" ? ref(node) : undefined;
				if (ref && typeof ref !== "function") ref.current = node;
				return () => {
					if (store) store.list.current = null;
					if (typeof cleanup === "function") cleanup();
					else if (typeof ref === "function") ref(null);
					else if (ref) ref.current = null;
				};
			}}
			className={classes(className, "ts-pagination__list")}
		/>
	);
}

export type PaginationItemProps = ComponentProps<typeof UiPaginationItem>;
export function PaginationItem({ className, ...props }: PaginationItemProps) {
	return <UiPaginationItem {...props} className={classes(className, "ts-pagination__item")} />;
}

export type PaginationLinkProps = ComponentProps<typeof UiPaginationLink>;
export function PaginationLink({ className, children, page, ...props }: PaginationLinkProps) {
	return (
		<UiPaginationLink {...props} page={page} className={classes(className, "ts-pagination__link")}>
			{(state) => (
				<>
					{state.current && <PaginationActivePill />}
					<span className="ts-pagination__label">
						{typeof children === "function" ? children(state) : (children ?? page)}
					</span>
				</>
			)}
		</UiPaginationLink>
	);
}

export type PaginationPreviousProps = ComponentProps<typeof UiPaginationPrevious>;
export function PaginationPrevious({ className, children, ...props }: PaginationPreviousProps) {
	return (
		<UiPaginationPrevious {...props} className={classes(className, "ts-pagination__step")}>
			{children !== undefined ? children : <StepIcon direction="previous" />}
		</UiPaginationPrevious>
	);
}

export type PaginationNextProps = ComponentProps<typeof UiPaginationNext>;
export function PaginationNext({ className, children, ...props }: PaginationNextProps) {
	return (
		<UiPaginationNext {...props} className={classes(className, "ts-pagination__step")}>
			{children !== undefined ? children : <StepIcon direction="next" />}
		</UiPaginationNext>
	);
}

export type PaginationFirstProps = ComponentProps<typeof UiPaginationFirst>;
export function PaginationFirst({ className, ...props }: PaginationFirstProps) {
	return <UiPaginationFirst {...props} className={classes(className, "ts-pagination__step")} />;
}

export type PaginationLastProps = ComponentProps<typeof UiPaginationLast>;
export function PaginationLast({ className, ...props }: PaginationLastProps) {
	return <UiPaginationLast {...props} className={classes(className, "ts-pagination__step")} />;
}

export type PaginationEllipsisProps = ComponentProps<typeof UiPaginationEllipsis>;
export function PaginationEllipsis({ className, ...props }: PaginationEllipsisProps) {
	return <UiPaginationEllipsis {...props} className={classes(className, "ts-pagination__ellipsis")} />;
}
