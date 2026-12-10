"use client";

import { Button as UiButton } from "@ui-sdk/react/button";
import type { ComponentProps, ReactNode } from "react";
import type { Locale } from "../../schemas/index.js";

export type StarterCardIconName = "bar-chart" | "inbox" | "shield" | "file-text" | "code" | "clock";

export type StarterCardItem = {
	id?: string;
	title: string;
	description?: string;
	prompt?: string;
	icon?: StarterCardIconName | ReactNode;
	disabled?: boolean;
};

export type StarterCardsProps = Omit<ComponentProps<"div">, "onSelect"> & {
	items: readonly StarterCardItem[];
	onSelect?: (prompt: string, item: StarterCardItem) => void;
	disabled?: boolean;
	locale?: Locale;
	label?: string;
};

const ICON_PATHS: Record<StarterCardIconName, string> = {
	"bar-chart": "M5 20v-6M12 20V8M19 20v-9M3 20h18",
	inbox: "M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7m-16 0h4.5l1.5 2.5h4l1.5-2.5H20m-16 0v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
	shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z",
	"file-text": "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5ZM14 3v5h5M9 13h6M9 17h4",
	code: "m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16",
	clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5V12l3 1.8",
};

function renderIcon(icon: StarterCardItem["icon"]): ReactNode {
	if (typeof icon === "string" && icon in ICON_PATHS) {
		return (
			<svg
				aria-hidden="true"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d={ICON_PATHS[icon as StarterCardIconName]} />
			</svg>
		);
	}
	return icon;
}

export function StarterCards({
	items,
	onSelect,
	disabled = false,
	locale = "en",
	label,
	className,
	...props
}: StarterCardsProps) {
	const groupLabel = label ?? (locale === "ar" ? "بطاقات البداية" : "Starter prompts");
	return (
		// biome-ignore lint/a11y/useSemanticElements: Non-form starter prompt group uses ARIA group role.
		<div
			{...props}
			role="group"
			aria-label={props["aria-label"] ?? groupLabel}
			data-slot="starter-cards"
			className={["ts-starter-cards", className].filter(Boolean).join(" ")}
		>
			{items.map((item) => {
				const prompt = item.prompt ?? item.title;
				return (
					<UiButton
						key={item.id ?? `${item.title}:${prompt}`}
						type="button"
						disabled={disabled || item.disabled}
						data-slot="starter-card"
						className="ts-starter-card ts-motion-press"
						onClick={() => onSelect?.(prompt, item)}
					>
						{item.icon != null && (
							<span className="ts-starter-card__icon" aria-hidden="true">
								{renderIcon(item.icon)}
							</span>
						)}
						<span className="ts-starter-card__copy">
							<strong className="ts-starter-card__title">{item.title}</strong>
							{item.description && <span className="ts-starter-card__description">{item.description}</span>}
						</span>
					</UiButton>
				);
			})}
		</div>
	);
}
