"use client";

import {
	Avatar as UiAvatar,
	AvatarFallback as UiAvatarFallback,
	AvatarImage as UiAvatarImage,
} from "@ui-sdk/react/avatar";
import type { ComponentProps } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Squadmate, squadmateAccessibleName } from "../Squadmate/Squadmate.js";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarPresence = "online" | "away" | "offline";

const SIZE_PX: Record<AvatarSize, number> = {
	sm: 24,
	md: 32,
	lg: 40,
};

const PRESENCE_LABELS: Record<Locale, Record<AvatarPresence, string>> = {
	en: {
		online: "Online",
		away: "Away",
		offline: "Offline",
	},
	ar: {
		online: "متصل",
		away: "بعيد",
		offline: "غير متصل",
	},
};

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function nonEmpty(value: string | undefined): string | undefined {
	return value && value.trim().length > 0 ? value : undefined;
}

export type AvatarProps = ComponentProps<typeof UiAvatar> & {
	size?: AvatarSize;
	src?: string;
	alt?: string;
	initials?: string;
	squadmate?: AgentSlug;
	state?: AgentState;
	locale?: Locale;
	presence?: AvatarPresence;
	presenceLabel?: string;
};

export function Avatar({
	size = "md",
	src,
	alt,
	initials,
	squadmate,
	state = "idle",
	locale = "en",
	presence,
	presenceLabel,
	className,
	children,
	...props
}: AvatarProps) {
	const resolvedPresence = presence ? (presenceLabel ?? PRESENCE_LABELS[locale][presence]) : undefined;
	const presenceNode = presence ? (
		<>
			<span key={presence} className="ts-avatar__presence" data-presence={presence} aria-hidden="true" />
			<span className="ts-avatar__sr">{resolvedPresence}</span>
		</>
	) : null;
	const hasChildren = children !== undefined && children !== null;
	const isHidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
	const hasRender = props.render !== undefined;
	const rootLabel =
		!isHidden && !hasChildren && !hasRender
			? squadmate
				? (nonEmpty(props["aria-label"]) ?? squadmateAccessibleName(squadmate, state, locale))
				: (nonEmpty(props["aria-label"]) ?? nonEmpty(alt) ?? nonEmpty(initials))
			: undefined;
	const isNamedImgRoot = Boolean(rootLabel);
	const resolvedRole = props.role ?? (isNamedImgRoot ? "img" : undefined);
	const baseAriaLabel = !isHidden
		? isNamedImgRoot
			? rootLabel
			: resolvedRole || hasRender
				? props["aria-label"]
				: undefined
		: undefined;
	const resolvedAriaLabel =
		resolvedRole === "img" && baseAriaLabel && resolvedPresence
			? `${baseAriaLabel}${locale === "ar" ? "، " : ", "}${resolvedPresence}`
			: baseAriaLabel;
	const fallbackContent = squadmate ? (
		<span className="ts-avatar__mate" aria-hidden={isNamedImgRoot || undefined}>
			<Squadmate agent={squadmate} state={state} size={SIZE_PX[size]} locale={locale} />
		</span>
	) : src ? (
		<>
			<AvatarImage src={src} alt={isNamedImgRoot ? "" : (alt ?? "")} />
			<AvatarFallback aria-hidden={isNamedImgRoot || undefined}>
				{initials ? <span aria-hidden="true">{initials}</span> : null}
				{!isNamedImgRoot && alt ? <span className="ts-avatar__sr">{alt}</span> : null}
			</AvatarFallback>
		</>
	) : (
		<AvatarFallback aria-hidden={isNamedImgRoot || undefined}>
			{initials ? <span aria-hidden={isNamedImgRoot || Boolean(alt) || undefined}>{initials}</span> : null}
			{!isNamedImgRoot && alt ? <span className="ts-avatar__sr">{alt}</span> : null}
		</AvatarFallback>
	);

	return (
		<UiAvatar
			{...props}
			role={resolvedRole}
			aria-label={resolvedAriaLabel}
			data-size={size}
			data-presence={presence}
			className={classes(className, `ts-avatar ts-avatar--${size}`)}
		>
			{typeof children === "function" ? (
				(avatarState) => (
					<>
						{children(avatarState)}
						{presenceNode}
					</>
				)
			) : (
				<>
					{hasChildren ? children : fallbackContent}
					{presenceNode}
				</>
			)}
		</UiAvatar>
	);
}

export type AvatarImageProps = ComponentProps<typeof UiAvatarImage>;

export function AvatarImage({ className, ...props }: AvatarImageProps) {
	return <UiAvatarImage {...props} className={classes(className, "ts-avatar__image")} />;
}

export type AvatarFallbackProps = ComponentProps<typeof UiAvatarFallback>;

export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
	return <UiAvatarFallback {...props} className={classes(className, "ts-avatar__fallback")} />;
}
