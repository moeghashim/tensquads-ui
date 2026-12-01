import type { HTMLAttributes } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Avatar, type AvatarPresence, type AvatarSize } from "../Avatar/Avatar.js";

export type AvatarStackItem = {
	id: string;
	alt?: string;
	src?: string;
	initials?: string;
	squadmate?: AgentSlug;
	state?: AgentState;
	presence?: AvatarPresence;
	presenceLabel?: string;
};

export type AvatarStackProps = HTMLAttributes<HTMLDivElement> & {
	items?: readonly AvatarStackItem[];
	max?: number;
	overflow?: number;
	size?: AvatarSize;
	locale?: Locale;
};

function formatOverflow(count: number, locale: Locale): { display: string; label: string } {
	const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(count);
	return {
		display: `+${formatted}`,
		label: locale === "ar" ? `${formatted} آخرون` : `${formatted} more`,
	};
}

export function AvatarStack({
	items,
	max,
	overflow = 0,
	size = "md",
	locale = "en",
	className,
	children,
	...props
}: AvatarStackProps) {
	const visibleItems = items ? (max !== undefined ? items.slice(0, Math.max(0, max)) : items) : undefined;
	const hiddenCount = items && visibleItems ? Math.max(0, items.length - visibleItems.length) : 0;
	const totalOverflow = hiddenCount + Math.max(0, overflow);
	const more = totalOverflow > 0 ? formatOverflow(totalOverflow, locale) : undefined;

	return (
		<div
			{...props}
			data-slot="avatar-stack"
			data-size={size}
			className={["ts-avatar-stack", className].filter(Boolean).join(" ")}
		>
			{visibleItems
				? visibleItems.map((item) => (
						<Avatar
							key={item.id}
							size={size}
							locale={locale}
							alt={item.alt}
							src={item.src}
							initials={item.initials}
							squadmate={item.squadmate}
							state={item.state}
							presence={item.presence ?? "online"}
							presenceLabel={item.presenceLabel}
						/>
					))
				: children}
			{more ? (
				<span data-slot="avatar-stack-overflow" className={`ts-avatar-stack__more ts-avatar-stack__more--${size}`}>
					<span aria-hidden="true">{more.display}</span>
					<span className="ts-avatar__sr">{more.label}</span>
				</span>
			) : null}
		</div>
	);
}
