"use client";

import { createContext, createElement, type ReactNode, useContext } from "react";

/** The titles of the cards around a part of a reply. */
export const CardTitlesContext = createContext<readonly string[]>([]);

export const groupThousands = new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }).format;

/**
 * A chart with its label as a caption. The chart has the label as its name already, so the caption is
 * not read again. A card with the same title shows it, so the caption hides.
 */
export function TitledChart({ label, children }: { label?: string; children?: ReactNode }) {
	const titles = useContext(CardTitlesContext);
	return createElement(
		"div",
		{ className: "ts-titled-chart" },
		label && !titles.includes(label.trim())
			? createElement("span", { className: "ts-titled-chart__title", "aria-hidden": true }, label)
			: null,
		children,
	);
}
