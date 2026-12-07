"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { formatNumber } from "./logic.js";
import type { SelectionBarTarget } from "./types.js";

type BarPhase = "entering" | "open" | "exiting";

export function SelectionBar({
	rowIds,
	locale,
	onClear,
	renderContent,
}: {
	rowIds: string[];
	locale: Locale;
	onClear: () => void;
	renderContent: (target: SelectionBarTarget) => ReactNode;
}) {
	const active = rowIds.length > 0;
	const [mounted, setMounted] = useState(active);
	const [phase, setPhase] = useState<BarPhase>(active ? "entering" : "exiting");
	const [lastIds, setLastIds] = useState<string[]>(rowIds);
	const barRef = useRef<HTMLElement | null>(null);

	if (active && rowIds !== lastIds) {
		setLastIds(rowIds);
	}
	if (active && !mounted) {
		setMounted(true);
		setPhase("entering");
	} else if (active && phase === "exiting") {
		setPhase("open");
	} else if (!active && mounted && phase !== "exiting") {
		setPhase("exiting");
	}

	useEffect(() => {
		if (!mounted) return;
		if (phase === "entering") {
			const frame = requestAnimationFrame(() => {
				setPhase("open");
			});
			return () => cancelAnimationFrame(frame);
		}
		if (phase === "exiting") {
			const el = barRef.current;
			const duration = el ? window.getComputedStyle(el).transitionDuration : "";
			const hasTransition = Boolean(duration && duration !== "0s" && duration !== "0ms");
			if (!el || !hasTransition) {
				setMounted(false);
				return;
			}
			let finished = false;
			const done = () => {
				if (finished) return;
				finished = true;
				setMounted(false);
			};
			el.addEventListener("transitionend", done, { once: true });
			const fallback = window.setTimeout(done, 250);
			return () => {
				el.removeEventListener("transitionend", done);
				window.clearTimeout(fallback);
			};
		}
	}, [mounted, phase]);

	if (!mounted) return null;

	const displayIds = active ? rowIds : lastIds;
	const countText =
		locale === "ar"
			? `${formatNumber(displayIds.length, "ar")} محدّدة`
			: `${formatNumber(displayIds.length, "en")} selected`;

	return (
		<section
			ref={barRef}
			aria-label={locale === "ar" ? "إجراءات التحديد" : "Selection actions"}
			data-slot="record-table-selection-bar"
			data-starting-style={phase === "entering" ? "" : undefined}
			data-ending-style={phase === "exiting" ? "" : undefined}
			className="ts-rt-selection-bar"
		>
			<span className="ts-rt-selection-bar__count" aria-live="polite">
				{countText}
			</span>
			<Button variant="ghost" size="sm" className="ts-rt-selection-bar__clear" onClick={onClear}>
				{locale === "ar" ? "مسح" : "Clear"}
			</Button>
			<div className="ts-rt-selection-bar__actions">{renderContent({ rowIds: displayIds })}</div>
		</section>
	);
}
