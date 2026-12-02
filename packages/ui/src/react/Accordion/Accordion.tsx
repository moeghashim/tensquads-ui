"use client";

import {
	createAccordionController,
	Accordion as UiAccordion,
	AccordionHeader as UiAccordionHeader,
	AccordionItem as UiAccordionItem,
	AccordionPanel as UiAccordionPanel,
	AccordionTrigger as UiAccordionTrigger,
} from "@ui-sdk/react/accordion";
import type { ComponentProps } from "react";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function ChevronIcon() {
	return (
		<span aria-hidden="true" className="ts-accordion__chevron">
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M4 6l4 4 4-4" />
			</svg>
		</span>
	);
}

export { createAccordionController };

export type AccordionProps<T extends string = string> = ComponentProps<typeof UiAccordion<T>>;
export function Accordion<T extends string = string>({ className, ...props }: AccordionProps<T>) {
	return <UiAccordion {...props} className={classes(className, "ts-accordion")} />;
}

export type AccordionItemProps = ComponentProps<typeof UiAccordionItem>;
export function AccordionItem({ className, ...props }: AccordionItemProps) {
	return <UiAccordionItem {...props} className={classes(className, "ts-accordion__item")} />;
}

export type AccordionHeaderProps = ComponentProps<typeof UiAccordionHeader>;
export function AccordionHeader({ className, ...props }: AccordionHeaderProps) {
	return <UiAccordionHeader {...props} className={classes(className, "ts-accordion__header")} />;
}

export type AccordionTriggerProps = ComponentProps<typeof UiAccordionTrigger>;
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
	return (
		<UiAccordionTrigger {...props} className={classes(className, "ts-accordion__trigger")}>
			{(state) => (
				<>
					<span className="ts-accordion__label">
						{typeof children === "function" ? children(state) : children}
					</span>
					<ChevronIcon />
				</>
			)}
		</UiAccordionTrigger>
	);
}

export type AccordionPanelProps = ComponentProps<typeof UiAccordionPanel>;
export function AccordionPanel({ className, children, ...props }: AccordionPanelProps) {
	return (
		<UiAccordionPanel {...props} className={classes(className, "ts-accordion__panel")}>
			{(state) => (
				<div className="ts-accordion__panel-body">
					{typeof children === "function" ? children(state) : children}
				</div>
			)}
		</UiAccordionPanel>
	);
}
