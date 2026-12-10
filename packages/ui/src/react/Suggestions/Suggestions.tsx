"use client";

import { Button as UiButton } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";
import type { Locale } from "../../schemas/index.js";

export type SuggestionItem = {
	id?: string;
	label: string;
	prompt?: string;
	disabled?: boolean;
};

export type SuggestionsProps = Omit<ComponentProps<"div">, "onSelect"> & {
	items: readonly (string | SuggestionItem)[];
	onSelect?: (prompt: string, item: SuggestionItem) => void;
	disabled?: boolean;
	locale?: Locale;
	label?: string;
};

function normalizeItem(entry: string | SuggestionItem): SuggestionItem {
	return typeof entry === "string" ? { label: entry, prompt: entry } : entry;
}

export function Suggestions({
	items,
	onSelect,
	disabled = false,
	locale = "en",
	label,
	className,
	...props
}: SuggestionsProps) {
	const groupLabel = label ?? (locale === "ar" ? "اقتراحات" : "Suggestions");
	return (
		// biome-ignore lint/a11y/useSemanticElements: Non-form prompt button group uses ARIA group role.
		<div
			{...props}
			role="group"
			aria-label={props["aria-label"] ?? groupLabel}
			data-slot="suggestions"
			className={["ts-suggestions", className].filter(Boolean).join(" ")}
		>
			{items.map((entry) => {
				const item = normalizeItem(entry);
				const prompt = item.prompt ?? item.label;
				return (
					<UiButton
						key={item.id ?? `${item.label}:${prompt}`}
						type="button"
						disabled={disabled || item.disabled}
						data-slot="suggestion"
						className="ts-suggestion ts-motion-press"
						onClick={() => onSelect?.(prompt, item)}
					>
						{item.label}
					</UiButton>
				);
			})}
		</div>
	);
}
