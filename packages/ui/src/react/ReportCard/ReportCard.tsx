"use client";

import type { AgentSlug, Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type ReportCardProps = {
	title: string;
	description?: string;
	/** A day as `"2026-12-28"`. Other text shows as written. */
	date?: string;
	squadmate?: AgentSlug;
	actionLabel?: string;
	/** Makes the control a link. It wins over `onOpen`. */
	href?: string;
	/** Makes the control a button. */
	onOpen?: () => void;
	locale?: Locale;
	className?: string;
};

const COPY = {
	en: { open: "Open full report", separator: " · " },
	ar: { open: "افتح التقرير الكامل", separator: "، " },
};

function day(date: string, locale: Locale): string {
	const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
	// A day that no month has rolls over, so it shows as written.
	if (!time || Number.isNaN(time.getTime()) || !time.toISOString().startsWith(date)) return date;
	return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(time);
}

export function ReportCard({
	title,
	description,
	date,
	squadmate = "machu",
	actionLabel,
	href,
	onOpen,
	locale = "en",
	className,
}: ReportCardProps) {
	const copy = COPY[locale];
	const action = actionLabel ?? copy.open;
	// The visible words come first, and the title says which report.
	const name = `${action}: ${title}`;
	return (
		<article
			className={["ts-report-card", className].filter(Boolean).join(" ")}
			data-slot="report-card"
			dir={locale === "ar" ? "rtl" : "ltr"}
		>
			<h2 className="ts-report-card__title">
				<bdi>{title}</bdi>
			</h2>
			{description ? (
				<p className="ts-report-card__description">
					<bdi>{description}</bdi>
				</p>
			) : null}
			<p className="ts-report-card__meta">
				<span className="ts-report-card__face" aria-hidden="true">
					<Squadmate agent={squadmate} state="done" size={24} locale={locale} />
				</span>
				<span>
					{[squadmateCharacterName(squadmate, locale), date ? day(date, locale) : ""]
						.filter(Boolean)
						.join(copy.separator)}
				</span>
			</p>
			{href ? (
				<a
					className="ts-report-card__open ts-button ts-motion-press ts-button--sm ts-button--solid"
					data-slot="button"
					href={href}
					aria-label={name}
				>
					{action}
				</a>
			) : onOpen ? (
				<Button className="ts-report-card__open" size="sm" aria-label={name} onClick={onOpen}>
					{action}
				</Button>
			) : null}
		</article>
	);
}
