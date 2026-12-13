"use client";

import {
	createToaster,
	type Toaster,
	type ToastItem,
	type ToastOptions,
	type ToastType,
	toast,
	Toast as UiToast,
	ToastAction as UiToastAction,
	ToastClose as UiToastClose,
	ToastDescription as UiToastDescription,
	ToastRegion as UiToastRegion,
	ToastTitle as UiToastTitle,
} from "@ui-sdk/react/toast";
import { type ComponentProps, createContext, useContext } from "react";
import { Icon } from "../../icons/Icon.js";
import type { Locale } from "../../schemas/index.js";
import { useSurfaceDrag } from "../internal/useSurfaceDrag.js";

export type { Toaster, ToastItem, ToastOptions, ToastType };
export { createToaster, toast };

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function ToastStatusIcon({ type }: { type: ToastType }) {
	if (type === "default") return null;
	if (type === "success") {
		return (
			<span className="ts-toast__icon ts-toast__icon--success" aria-hidden="true">
				<Icon name="check" size={14} />
			</span>
		);
	}
	if (type === "warning") {
		return (
			<span className="ts-toast__icon ts-toast__icon--warning" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
				>
					<path d="M5.5 3.5v9M10.5 3.5v9" />
				</svg>
			</span>
		);
	}
	if (type === "error") {
		return (
			<span className="ts-toast__icon ts-toast__icon--error" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<circle cx="8" cy="8" r="6" />
					<path d="M8 5v3.5M8 11h.01" />
				</svg>
			</span>
		);
	}
	return (
		<span className={`ts-toast__icon ts-toast__icon--${type}`} aria-hidden="true">
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<circle cx="8" cy="8" r="6" />
				<path d="M8 7.5V11M8 5h.01" />
			</svg>
		</span>
	);
}

export type ToastRegionProps = ComponentProps<typeof UiToastRegion> & {
	locale?: Locale;
	closeLabel?: string;
};

const SwipeContext = createContext<(() => void) | undefined>(undefined);

export function ToastRegion({ ref, locale = "en", closeLabel, className, children, ...props }: ToastRegionProps) {
	const dismissLabel = closeLabel ?? (locale === "ar" ? "إغلاق الإشعار" : "Dismiss notice");
	const regionLabel = props["aria-label"] ?? (locale === "ar" ? "الإشعارات" : "Notifications");
	return (
		<UiToastRegion
			{...props}
			ref={(node) => {
				node?.querySelector('[data-slot="toast-list"]')?.classList.add("ts-motion-toast-deck");
				if (typeof ref === "function") return ref(node);
				if (ref) ref.current = node;
			}}
			aria-label={regionLabel}
			className={classes(className, "ts-toast-region")}
		>
			{(item, state) => (
				<SwipeContext.Provider
					value={
						item.dismissible === false || item.onDismiss || state.leaving
							? undefined
							: () => (props.toaster ?? toast).dismiss(item.id)
					}
				>
					{children ? (
						children(item, state)
					) : (
						<Toast>
							<ToastStatusIcon type={item.type} />
							<div className="ts-toast__copy">
								<ToastTitle />
								<ToastDescription />
							</div>
							<div className="ts-toast__actions">
								{item.action ? <ToastAction /> : null}
								{item.cancel ? (
									<ToastClose action={item.cancel.onCancel} className="ts-toast__cancel">
										{item.cancel.label}
									</ToastClose>
								) : null}
								{item.dismissible !== false ? (
									<ToastClose aria-label={dismissLabel}>
										<Icon name="close" size={14} />
									</ToastClose>
								) : null}
							</div>
						</Toast>
					)}
				</SwipeContext.Provider>
			)}
		</UiToastRegion>
	);
}

export type ToastProps = ComponentProps<typeof UiToast>;

export function Toast({ className, ...props }: ToastProps) {
	const dismiss = useContext(SwipeContext);
	const drag = useSurfaceDrag<HTMLLIElement>(props, "end", dismiss);
	return (
		<UiToast
			{...props}
			{...drag}
			data-ts-swipe={dismiss ? "" : undefined}
			className={classes(className, "ts-toast")}
		/>
	);
}

export type ToastTitleProps = ComponentProps<typeof UiToastTitle>;

export function ToastTitle({ className, ...props }: ToastTitleProps) {
	return <UiToastTitle {...props} className={classes(className, "ts-toast__title")} />;
}

export type ToastDescriptionProps = ComponentProps<typeof UiToastDescription>;

export function ToastDescription({ className, ...props }: ToastDescriptionProps) {
	return <UiToastDescription {...props} className={classes(className, "ts-toast__description")} />;
}

export type ToastActionProps = ComponentProps<typeof UiToastAction>;

export function ToastAction({ className, ...props }: ToastActionProps) {
	return <UiToastAction {...props} className={classes(className, "ts-toast__action")} />;
}

export type ToastCloseProps = ComponentProps<typeof UiToastClose>;

export function ToastClose({ className, ...props }: ToastCloseProps) {
	return <UiToastClose {...props} className={classes(className, "ts-toast__close")} />;
}
