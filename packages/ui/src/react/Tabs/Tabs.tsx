"use client";

import {
	createTabsController,
	Tabs as UiTabs,
	TabsIndicator as UiTabsIndicator,
	TabsList as UiTabsList,
	TabsPanel as UiTabsPanel,
	TabsTab as UiTabsTab,
	TabsTabIcon as UiTabsTabIcon,
} from "@ui-sdk/react/tabs";
import { type ComponentProps, createContext, type MutableRefObject, useContext, useLayoutEffect, useRef } from "react";
import { animateLayoutFromRect } from "../internal/motion/layout.js";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

type TabsMotionStore = {
	lastRect: MutableRefObject<DOMRect | null>;
	list: MutableRefObject<HTMLElement | null>;
};

const TabsMotionContext = createContext<TabsMotionStore | null>(null);

function TabsActiveBar() {
	const store = useContext(TabsMotionContext);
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

	return <span ref={ref} aria-hidden="true" className="ts-tabs__bar" />;
}

export { createTabsController };

export type TabsProps<T extends string = string> = ComponentProps<typeof UiTabs<T>>;
export function Tabs<T extends string = string>({ className, ...props }: TabsProps<T>) {
	const lastRect = useRef<DOMRect | null>(null);
	const list = useRef<HTMLElement | null>(null);
	const store = useRef<TabsMotionStore>({ lastRect, list }).current;

	return (
		<TabsMotionContext.Provider value={store}>
			<UiTabs {...props} className={classes(className, "ts-tabs")} />
		</TabsMotionContext.Provider>
	);
}

export type TabsListProps = ComponentProps<typeof UiTabsList>;
export function TabsList({ className, ref, ...props }: TabsListProps) {
	const store = useContext(TabsMotionContext);
	return (
		<UiTabsList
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
			className={classes(className, "ts-tabs__list")}
		/>
	);
}

export type TabsTabProps = ComponentProps<typeof UiTabsTab>;
export function TabsTab({ className, children, ...props }: TabsTabProps) {
	return (
		<UiTabsTab {...props} className={classes(className, "ts-tabs__tab")}>
			{(state) => (
				<>
					{typeof children === "function" ? children(state) : children}
					{state.selected && <TabsActiveBar />}
				</>
			)}
		</UiTabsTab>
	);
}

export type TabsTabIconProps = ComponentProps<typeof UiTabsTabIcon>;
export function TabsTabIcon({ className, ...props }: TabsTabIconProps) {
	return <UiTabsTabIcon {...props} className={classes(className, "ts-tabs__icon")} />;
}

export type TabsIndicatorProps = ComponentProps<typeof UiTabsIndicator>;
export function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
	return <UiTabsIndicator {...props} className={classes(className, "ts-tabs__indicator")} />;
}

export type TabsPanelProps = ComponentProps<typeof UiTabsPanel>;
export function TabsPanel({ className, ...props }: TabsPanelProps) {
	return <UiTabsPanel {...props} className={classes(className, "ts-tabs__panel")} />;
}
