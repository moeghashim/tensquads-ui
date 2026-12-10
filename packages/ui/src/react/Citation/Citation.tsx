"use client";

import { Button as UiButton } from "@ui-sdk/react/button";
import {
	Popover,
	PopoverContent,
	type PopoverContentProps,
	PopoverDescription,
	type PopoverProps,
	PopoverTitle,
	PopoverTrigger,
} from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";
import type { Locale } from "../../schemas/index.js";

export type CitationSource = {
	index: number;
	title: string;
	domain?: string;
	excerpt?: string;
	href?: string;
	linkLabel?: string;
};

export type CitationProps = {
	index: number;
	title: string;
	domain?: string;
	excerpt?: string;
	href?: string;
	linkLabel?: string;
	locale?: Locale;
	side?: PopoverContentProps["side"];
	align?: PopoverContentProps["align"];
	sideOffset?: number;
	open?: PopoverProps["open"];
	defaultOpen?: PopoverProps["defaultOpen"];
	onOpenChange?: PopoverProps["onOpenChange"];
	className?: string;
	"aria-label"?: string;
};

function formatIndex(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function safeHref(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const trimmed = value.trim();
	if (!trimmed) return undefined;
	if (trimmed.startsWith("#") || trimmed.startsWith("/")) return trimmed;
	try {
		const url = new URL(trimmed);
		if (["http:", "https:", "mailto:"].includes(url.protocol)) return trimmed;
	} catch {
		return undefined;
	}
	return undefined;
}

function isExternalHref(href: string): boolean {
	return /^https?:\/\//i.test(href);
}

function ExternalIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M14 5h5v5M10 14 19 5M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
		</svg>
	);
}

export function Citation({
	index,
	title,
	domain,
	excerpt,
	href,
	linkLabel,
	locale = "en",
	side = "bottom",
	align = "start",
	sideOffset = 6,
	open,
	defaultOpen,
	onOpenChange,
	className,
	"aria-label": ariaLabel,
}: CitationProps) {
	const num = formatIndex(index, locale);
	const resolvedHref = safeHref(href);
	const external = resolvedHref ? isExternalHref(resolvedHref) : false;
	const triggerLabel = ariaLabel ?? (locale === "ar" ? `المصدر ${num}` : `Source ${num}`);
	const openLabel = linkLabel ?? (locale === "ar" ? "فتح السجل" : "Open record");

	return (
		<Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
			<PopoverTrigger
				className={["ts-citation ts-motion-press", className].filter(Boolean).join(" ")}
				data-slot="citation"
				aria-label={triggerLabel}
			>
				{num}
			</PopoverTrigger>
			<PopoverContent
				side={side}
				align={align}
				sideOffset={sideOffset}
				className="ts-citation-popover ts-motion-popup"
				data-slot="citation-popover"
			>
				<div className="ts-citation-popover__head">
					<span className="ts-citation ts-citation--static" aria-hidden="true">
						{num}
					</span>
					<div className="ts-citation-popover__meta">
						<PopoverTitle className="ts-citation-popover__title">{title}</PopoverTitle>
						{domain && (
							<span className="ts-citation-popover__domain" dir="ltr">
								{domain}
							</span>
						)}
					</div>
				</div>
				{excerpt && <PopoverDescription className="ts-citation-popover__excerpt">{excerpt}</PopoverDescription>}
				{resolvedHref && (
					<a
						href={resolvedHref}
						className="ts-citation-popover__link"
						target={external ? "_blank" : undefined}
						rel={external ? "noreferrer" : undefined}
					>
						{openLabel}
						<span className="ts-citation-popover__link-icon" aria-hidden="true">
							<ExternalIcon />
						</span>
					</a>
				)}
			</PopoverContent>
		</Popover>
	);
}

export type CitationListProps = Omit<ComponentProps<"section">, "onSelect"> & {
	sources: readonly CitationSource[];
	activeIndex?: number;
	locale?: Locale;
	label?: string;
	onSelect?: (source: CitationSource) => void;
};

export function CitationList({
	sources,
	activeIndex,
	locale = "en",
	label,
	onSelect,
	className,
	...props
}: CitationListProps) {
	const groupLabel = label ?? (locale === "ar" ? "المصادر" : "Sources");
	return (
		<section
			{...props}
			aria-label={props["aria-label"] ?? groupLabel}
			data-slot="citation-list"
			className={["ts-citation-list", className].filter(Boolean).join(" ")}
		>
			{sources.map((source) => {
				const num = formatIndex(source.index, locale);
				const resolvedHref = safeHref(source.href);
				const external = resolvedHref ? isExternalHref(resolvedHref) : false;
				const active = activeIndex === source.index ? "" : undefined;
				const content = (
					<>
						<span className="ts-citation-chip__num" aria-hidden="true">
							{num}
						</span>
						<span className="ts-citation-chip__title">{source.title}</span>
						{source.domain && (
							<span className="ts-citation-chip__path" dir="ltr">
								{source.domain}
							</span>
						)}
					</>
				);

				if (resolvedHref && !onSelect) {
					return (
						<a
							key={`${source.index}:${source.title}`}
							href={resolvedHref}
							target={external ? "_blank" : undefined}
							rel={external ? "noreferrer" : undefined}
							className="ts-citation-chip ts-motion-press"
							data-slot="citation-chip"
							data-active={active}
						>
							{content}
						</a>
					);
				}

				return (
					<UiButton
						key={`${source.index}:${source.title}`}
						type="button"
						className="ts-citation-chip ts-motion-press"
						data-slot="citation-chip"
						data-active={active}
						onClick={() => onSelect?.(source)}
					>
						{content}
					</UiButton>
				);
			})}
		</section>
	);
}
