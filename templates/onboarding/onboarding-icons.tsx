// Exact icon paths from packages/ui/src/icons/icons.ts
const ONBOARDING_ICON_PATHS = {
	back: "M10 3.5L5.5 8 10 12.5",
	check: "M3.5 8.5l3 3 6-7",
	chevron: "M5 6.5L8 9.5l3-3",
	clock: "M8 8m-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M8 5v3l2 1.5",
	more: "M4 8h.01M8 8h.01M12 8h.01",
	plus: "M8 3v10M3 8h10",
	send: "M8 13V3M4 7l4-4 4 4",
} as const;

export type OnboardingIconName = keyof typeof ONBOARDING_ICON_PATHS;

export function OnboardingIcon({
	name,
	size = 14,
	mirror = false,
	className,
}: {
	readonly name: OnboardingIconName;
	readonly size?: number;
	readonly mirror?: boolean;
	readonly className?: string;
}) {
	const classes = ["ob-icon", mirror ? "ob-icon--mirror" : "", className ?? ""].filter(Boolean).join(" ");
	return (
		<svg
			className={classes}
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ONBOARDING_ICON_PATHS[name]} />
		</svg>
	);
}

// Signal brand mark from design/logo/logo.svg; ring adapts via currentColor
export function SignalBrandMark({ size = 20 }: { readonly size?: number }) {
	return (
		<svg className="ob-brand-mark" width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
			<g transform="matrix(1 0 -0.176327 1 11 0)">
				<circle cx="36.5" cy="23.5" r="9.5" className="ob-brand-mark__accent" />
				<path
					d="M18 56 Q18 48 25 45 L39 39 Q47 36 47 44 V89 C47 98 41 104 32.5 104 C24 104 18 98 18 89 Z"
					className="ob-brand-mark__accent"
				/>
				<path
					d="M90 32 C106 32 115 43 115 59 V74 C115 93 103 104 85 104 C67 104 56 93 56 77 V64 C56 49 65 41 77 37 L87 33 Q89 32 90 32 Z M85 49 C78 49 74 54 74 61 V74 C74 82 78 87 85 87 C92 87 97 82 97 74 V61 C97 54 92 49 85 49 Z"
					fill="currentColor"
					fillRule="evenodd"
				/>
			</g>
		</svg>
	);
}
