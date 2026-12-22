"use client";

import { Toggle, type ToggleOptions } from "@ui-sdk/react/toggle";
import { useState } from "react";
import { Icon } from "../../icons/index.js";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { isolateCurrency } from "../internal/currency.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type InsightCardMetric = {
	value: string;
	label: string;
};

export type InsightCardProps = {
	title: string;
	finding: string;
	metric?: InsightCardMetric;
	squadmate?: AgentSlug;
	actionLabel?: string;
	appliedLabel?: string;
	applied?: boolean;
	defaultApplied?: boolean;
	// biome-ignore lint/suspicious/noConfusingVoidType: Preserve support for async handlers that return no value or a boolean veto.
	onAppliedChange?: (applied: boolean) => void | boolean | Promise<void | boolean>;
	disabled?: boolean;
	locale?: Locale;
	className?: string;
};

export function InsightCard({
	title,
	finding,
	metric,
	squadmate,
	actionLabel,
	appliedLabel,
	applied,
	defaultApplied = false,
	onAppliedChange,
	disabled = false,
	locale = "en",
	className,
}: InsightCardProps) {
	const [localApplied, setLocalApplied] = useState(defaultApplied);
	const [pending, setPending] = useState(false);
	const isControlled = applied !== undefined;
	const isApplied = isControlled ? applied : localApplied;
	const resolvedAppliedLabel = appliedLabel ?? (locale === "ar" ? "مُعتمد" : "Used");

	const handlePressedChange: NonNullable<ToggleOptions["onPressedChange"]> = (next, details) => {
		if (disabled || pending) {
			details.cancel();
			return;
		}
		const result = onAppliedChange?.(next);
		if (result && typeof result === "object" && "then" in result) {
			setPending(true);
			void Promise.resolve(result).then(
				(accepted) => {
					setPending(false);
					if (!isControlled && accepted !== false) setLocalApplied(next);
				},
				() => {
					setPending(false);
				},
			);
			return;
		}
		if (result === false) {
			details.cancel();
			return;
		}
		if (!isControlled) {
			setLocalApplied(next);
		}
	};

	const classes = ["ts-insight-card", className].filter(Boolean).join(" ");
	const hasFooter = Boolean(actionLabel || squadmate || isApplied);

	return (
		<article className={classes} data-slot="insight-card" data-applied={isApplied ? "true" : "false"}>
			{metric && (
				<div className="ts-insight-card__metric" data-slot="insight-card-metric">
					<span className="ts-insight-card__metric-value">{isolateCurrency(metric.value)}</span>
					<span className="ts-insight-card__metric-label">{metric.label}</span>
				</div>
			)}
			<h3 className="ts-insight-card__title" data-slot="insight-card-title">
				{title}
			</h3>
			<p className="ts-insight-card__finding" data-slot="insight-card-finding">
				{isolateCurrency(finding)}
			</p>
			{hasFooter && (
				<div className="ts-insight-card__foot" data-slot="insight-card-foot">
					{(isApplied || actionLabel) && (
						<div className="ts-insight-card__actions" data-slot="insight-card-actions">
							{isApplied ? (
								<span className="ts-insight-card__applied" data-slot="insight-card-applied">
									<Badge tone="success" className="ts-insight-card__applied-badge">
										<Icon name="check" size={14} />
										{resolvedAppliedLabel}
									</Badge>
								</span>
							) : null}
							{actionLabel ? (
								<Toggle
									pressed={isApplied}
									disabled={disabled || pending}
									onPressedChange={handlePressedChange}
									className={`ts-button ts-motion-press ts-button--sm ${isApplied ? "ts-button--soft" : "ts-button--solid"}`}
								>
									{isApplied ? <Icon name="check" size={14} /> : null}
									{actionLabel}
								</Toggle>
							) : null}
						</div>
					)}
					{squadmate ? (
						<div className="ts-insight-card__source" data-slot="insight-card-source">
							<Squadmate agent={squadmate} state="done" size={24} locale={locale} />
							<span className="ts-insight-card__agent">{squadmateCharacterName(squadmate, locale)}</span>
						</div>
					) : null}
				</div>
			)}
		</article>
	);
}
