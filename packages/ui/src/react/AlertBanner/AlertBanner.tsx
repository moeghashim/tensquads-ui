"use client";

import { type HTMLAttributes, type ReactNode, useEffect, useRef, useState } from "react";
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
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const [closing, setClosing] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const isControlled = open !== undefined;
	const visible = isControlled ? open : uncontrolledOpen;

	useEffect(() => {
		if (!closing) return;
		const element = rootRef.current;
		const reducedMotion =
			typeof window !== "undefined" &&
			(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
				document.documentElement.hasAttribute("data-ts-motion-reduced"));
		const hasAnimations =
			!reducedMotion && element && typeof element.getAnimations === "function" && element.getAnimations().length > 0;
		if (!hasAnimations) {
			setClosing(false);
			setUncontrolledOpen(false);
			onDismiss?.();
			return;
		}
		const timer = window.setTimeout(() => {
			setClosing(false);
			setUncontrolledOpen(false);
			onDismiss?.();
		}, 200);
		return () => window.clearTimeout(timer);
	}, [closing, onDismiss]);

	if (!visible) return null;

	const resolvedRole = role ?? (tone === "danger" ? "alert" : "status");
	const resolvedDismissLabel = dismissLabel ?? (locale === "ar" ? "إغلاق" : "Dismiss");

	const handleDismiss = () => {
		if (isControlled) {
			onDismiss?.();
			return;
		}
		setClosing(true);
	};

	const handleAnimationEnd = () => {
		if (!closing) return;
		setClosing(false);
		setUncontrolledOpen(false);
		onDismiss?.();
	};

	const hasEnd = Boolean(action) || dismissible;

	return (
		<div
			{...props}
			ref={rootRef}
			role={resolvedRole}
			data-slot="alert-banner"
			data-tone={tone}
			data-closing={closing ? "" : undefined}
			onAnimationEnd={handleAnimationEnd}
			className={["ts-alert-banner", `ts-alert-banner--${tone}`, className].filter(Boolean).join(" ")}
		>
			<span className="ts-alert-banner__icon" data-slot="alert-banner-icon" aria-hidden="true">
				{icon ?? <ToneIcon tone={tone} />}
			</span>
			<div className="ts-alert-banner__copy" data-slot="alert-banner-copy">
				<p className="ts-alert-banner__title" data-slot="alert-banner-title">
					{title}
				</p>
				{description !== undefined && description !== null ? (
					<p className="ts-alert-banner__description" data-slot="alert-banner-description">
						{description}
					</p>
				) : null}
			</div>
			{hasEnd ? (
				<div className="ts-alert-banner__end" data-slot="alert-banner-end">
					{action}
					{dismissible ? (
						<button
							type="button"
							className="ts-alert-banner__dismiss"
							data-slot="alert-banner-dismiss"
							aria-label={resolvedDismissLabel}
							onClick={handleDismiss}
						>
							<Icon name="close" size={14} />
						</button>
					) : null}
				</div>
			) : null}
		</div>
	);
}
