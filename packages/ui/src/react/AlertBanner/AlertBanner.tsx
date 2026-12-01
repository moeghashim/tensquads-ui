"use client";

import { createChange, definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../icons/Icon.js";

export type AlertBannerTone = "info" | "success" | "warning" | "danger";

export type AlertBannerProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
	tone?: AlertBannerTone;
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	dismissible?: boolean;
	dismissLabel?: string;
	onDismiss?: () => void;
	open?: boolean;
	defaultOpen?: boolean;
	locale?: "en" | "ar";
	icon?: ReactNode;
};

type AlertBannerOptions = {
	open?: boolean;
	defaultOpen?: boolean;
	dismissible?: boolean;
	onDismiss?: () => void;
};

const alertBanner = definePrimitive({
	name: "alert-banner",
	options: { open: "boolean", defaultOpen: "boolean", dismissible: "boolean", onDismiss: "callback" },
	controlled: ["open"],
	state: (options: AlertBannerOptions) => ({ open: options.open ?? options.defaultOpen ?? true, closing: false }),
	sync: (options) => (options.open === undefined ? {} : { open: options.open }),
	api: (context) => {
		const change = createChange(context);
		return {
			dismiss: () => {
				if (!context.options().dismissible || !context.store.get().open || context.store.get().closing) return;
				if (context.options().open !== undefined) {
					context.options().onDismiss?.();
					return;
				}
				const element = context.element("root");
				const finish = () => {
					if (element && !element.isConnected) return;
					context.store.set({ closing: false });
					change("open", false, { reason: "dismiss-press" });
					context.options().onDismiss?.();
				};
				context.store.set({ closing: true });
				element?.setAttribute("data-closing", "");
				const animations = element?.getAnimations?.() ?? [];
				if (animations.length === 0) finish();
				else void Promise.allSettled(animations.map((animation) => animation.finished)).then(finish);
			},
		};
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({ hidden: state.open ? undefined : "", "data-closing": state.closing ? "" : undefined }),
		}),
		icon: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
		copy: slot({ attrs: () => ({}) }),
		title: slot({ attrs: () => ({}) }),
		description: slot({ attrs: () => ({}) }),
		end: slot({ attrs: () => ({}) }),
		dismiss: slot({
			role: "button",
			focus: "native",
			attrs: () => ({ type: "button" }),
			press: ({ api }) => api.dismiss(),
		}),
	}),
	agent: { actions: ["dismiss"] },
});

const {
	Root,
	Icon: BannerIcon,
	Copy,
	Title,
	Description,
	End,
	Dismiss,
} = createParts(alertBanner, {
	root: "div",
	icon: "span",
	copy: "div",
	title: "p",
	description: "p",
	end: "div",
	dismiss: "button",
});

function ToneIcon({ tone }: { tone: AlertBannerTone }) {
	switch (tone) {
		case "info":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="M12 11v5M12 8h.01" />
				</svg>
			);
		case "success":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="m8.5 12.2 2.3 2.3 4.7-5" />
				</svg>
			);
		case "warning":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="M10.7 4.4 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.3 4.4a1.5 1.5 0 0 0-2.6 0z" />
					<path d="M12 9.5v4.5M12 17h.01" />
				</svg>
			);
		case "danger":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="m14.8 9.2-5.6 5.6M9.2 9.2l5.6 5.6" />
				</svg>
			);
	}
}

export function AlertBanner({
	tone = "info",
	title,
	description,
	action,
	dismissible = false,
	dismissLabel,
	onDismiss,
	open,
	defaultOpen = true,
	locale = "en",
	icon,
	role,
	className,
	...props
}: AlertBannerProps) {
	const resolvedRole = role ?? (tone === "danger" ? "alert" : "status");
	const resolvedDismissLabel = dismissLabel ?? (locale === "ar" ? "إغلاق" : "Dismiss");

	const hasEnd = Boolean(action) || dismissible;

	return (
		<Root
			{...props}
			open={open}
			defaultOpen={open === undefined ? defaultOpen : undefined}
			dismissible={dismissible}
			onDismiss={onDismiss}
			// biome-ignore lint/complexity/noUselessFragments: UI SDK render requires an element even when closed.
			render={(rootProps) => (rootProps.hidden !== undefined ? <></> : <div {...rootProps} />)}
			role={resolvedRole}
			data-tone={tone}
			className={["ts-alert-banner", `ts-alert-banner--${tone}`, className].filter(Boolean).join(" ")}
		>
			<BannerIcon className="ts-alert-banner__icon">{icon ?? <ToneIcon tone={tone} />}</BannerIcon>
			<Copy className="ts-alert-banner__copy">
				<Title className="ts-alert-banner__title">{title}</Title>
				{description !== undefined && description !== null ? (
					<Description className="ts-alert-banner__description">{description}</Description>
				) : null}
			</Copy>
			{hasEnd ? (
				<End className="ts-alert-banner__end">
					{action}
					{dismissible ? (
						<Dismiss className="ts-alert-banner__dismiss" aria-label={resolvedDismissLabel}>
							<Icon name="close" size={14} />
						</Dismiss>
					) : null}
				</End>
			) : null}
		</Root>
	);
}
