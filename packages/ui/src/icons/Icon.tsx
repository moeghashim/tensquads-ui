import type { JSX } from "react";
import { ICON_PATHS, type IconName } from "./icons.js";

export type IconSize = 14 | 16 | 28;

export type IconProps = {
	name: IconName;
	size?: IconSize;
	label?: string;
};

export function Icon({ name, size = 16, label }: IconProps): JSX.Element {
	const accessibleLabel = label?.trim();
	return (
		<svg
			viewBox="0 0 16 16"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			role={accessibleLabel ? "img" : undefined}
			aria-label={accessibleLabel || undefined}
			aria-hidden={accessibleLabel ? undefined : "true"}
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}
