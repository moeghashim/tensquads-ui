"use client";

import {
	type CSSProperties,
	createContext,
	type PointerEvent,
	type ReactNode,
	useContext,
	useLayoutEffect,
	useRef,
} from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { squadmatePortraitCrop } from "../../squadmates/portraits.js";
import { SQUADMATES } from "../../squadmates/roster.js";
import { prefersReducedMotion } from "../internal/motion/spring.js";
import { squadmateAccessibleName, squadmateCharacterName, squadmateStateLabel } from "./labels.js";

export { squadmateAccessibleName, squadmateCharacterName, squadmateStateLabel };

const SquadmatePortraitsContext = createContext<string | null>(null);

export type SquadmatePortraitsProps = {
	baseUrl: string;
	children: ReactNode;
};

export function SquadmatePortraits({ baseUrl, children }: SquadmatePortraitsProps) {
	return <SquadmatePortraitsContext.Provider value={baseUrl}>{children}</SquadmatePortraitsContext.Provider>;
}

const BOTTOM_BADGE_SIZES: Record<number, number> = {
	20: 10,
	24: 11,
	28: 12,
	32: 13,
	40: 14,
	48: 16,
	64: 18,
	96: 24,
	160: 36,
};

const TOP_BADGE_SIZES: Record<number, number> = {
	20: 12,
	24: 13,
	28: 14,
	32: 15,
	40: 17,
	48: 19,
	64: 22,
	96: 30,
	160: 44,
};

function bottomBadgeSizeFor(size: number): number {
	return BOTTOM_BADGE_SIZES[size] ?? Math.max(10, Math.min(36, Math.round(size * 0.28)));
}

function topBadgeSizeFor(size: number): number {
	return TOP_BADGE_SIZES[size] ?? Math.max(12, Math.min(44, Math.round(size * 0.34)));
}

export type SquadmateProps = {
	agent: AgentSlug;
	state: AgentState;
	size?: number;
	locale?: Locale;
	animated?: boolean;
};

function followPointer({ currentTarget, pointerType, clientX, clientY }: PointerEvent<HTMLSpanElement>) {
	if (pointerType === "touch" || prefersReducedMotion(currentTarget)) return;
	const box = currentTarget.getBoundingClientRect();
	if (!box.width || !box.height) return;
	const clamp = (value: number) => Math.max(-1, Math.min(1, value));
	const x = clamp((2 * (clientX - box.left)) / box.width - 1);
	const y = clamp((2 * (clientY - box.top)) / box.height - 1);
	currentTarget.style.setProperty(
		"--ts-portrait-tilt",
		`perspective(500px) translate(${x * 2}px, ${y * 2}px) rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`,
	);
}

function resetTilt({ currentTarget }: PointerEvent<HTMLSpanElement>) {
	currentTarget.style.removeProperty("--ts-portrait-tilt");
}

export function Squadmate({ agent, state, size = 64, locale = "en", animated = false }: SquadmateProps) {
	const mate = SQUADMATES.find((entry) => entry.name.toLowerCase() === agent);
	if (!mate) throw new Error(`Unknown squadmate agent: ${agent}`);
	if (typeof size !== "number") throw new TypeError("Squadmate size must be a number");

	const baseUrl = useContext(SquadmatePortraitsContext);
	const isBust = size < 64;
	const isSmall = size <= 24;
	const interactive = animated && !isBust;
	const frame = useRef<HTMLSpanElement>(null);
	const previous = useRef(state);
	useLayoutEffect(() => {
		if (animated && !isSmall && previous.current !== state && frame.current && !prefersReducedMotion(frame.current)) {
			frame.current.dataset.impulse = "";
		}
		previous.current = state;
	}, [state, animated, isSmall]);
	const crop = squadmatePortraitCrop(agent, isBust ? "bust" : "full", baseUrl);
	const name = squadmateAccessibleName(agent, state, locale);
	const rootStyle = { "--ts-squadmate-size": `${size}px` } as CSSProperties;

	return (
		<span
			key={animated ? state : undefined}
			className="ts-squadmate"
			onPointerMove={interactive ? followPointer : undefined}
			onPointerLeave={interactive ? resetTilt : undefined}
			onPointerCancel={interactive ? resetTilt : undefined}
			style={rootStyle}
			data-state={state}
			data-size={size}
			data-crop={isBust ? "bust" : "full"}
			data-bust={isBust ? "" : undefined}
			data-small={isSmall ? "" : undefined}
			data-animated={animated ? "" : undefined}
		>
			<span className="ts-squadmate__motion">
				<span ref={frame} className="ts-squadmate__frame">
					<img
						className="ts-squadmate__img"
						src={crop.x1}
						srcSet={`${crop.x1} 1x, ${crop.x2} 2x`}
						width={size}
						height={size}
						alt={name}
					/>
				</span>
			</span>
			<SquadmateBadge state={state} size={size} animated={animated} />
		</span>
	);
}

function SquadmateBadge({ state, size, animated }: { state: AgentState; size: number; animated: boolean }) {
	if (state === "escalated") {
		const badgeSize = bottomBadgeSizeFor(size);
		const style = { "--ts-squadmate-badge-size": `${badgeSize}px` } as CSSProperties;
		return (
			<span
				className="ts-squadmate__badge ts-squadmate__badge--bottom"
				data-badge="escalated"
				style={style}
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					{animated ? (
						<circle className="ts-squadmate__ring" cx="12" cy="12" r="9.5" fill="none" strokeWidth="2.2" />
					) : null}
					<circle className="ts-squadmate__badge-bg" cx="12" cy="12" r="9.5" strokeWidth="3" />
					<rect className="ts-squadmate__badge-glyph" x="10.75" y="6.3" width="2.5" height="7.2" rx="1.25" />
					<circle className="ts-squadmate__badge-glyph" cx="12" cy="16.8" r="1.4" />
				</svg>
			</span>
		);
	}
	if (state === "blocked") {
		const badgeSize = bottomBadgeSizeFor(size);
		const style = { "--ts-squadmate-badge-size": `${badgeSize}px` } as CSSProperties;
		return (
			<span
				className="ts-squadmate__badge ts-squadmate__badge--bottom"
				data-badge="blocked"
				style={style}
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<circle className="ts-squadmate__badge-bg" cx="12" cy="12" r="9.5" strokeWidth="3" />
					<rect className="ts-squadmate__badge-glyph" x="8.2" y="7.8" width="2.7" height="8.4" rx="1.2" />
					<rect className="ts-squadmate__badge-glyph" x="13.1" y="7.8" width="2.7" height="8.4" rx="1.2" />
				</svg>
			</span>
		);
	}
	if (state === "done") {
		const badgeSize = bottomBadgeSizeFor(size);
		const style = { "--ts-squadmate-badge-size": `${badgeSize}px` } as CSSProperties;
		return (
			<span
				className="ts-squadmate__badge ts-squadmate__badge--bottom"
				data-badge="done"
				style={style}
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<circle className="ts-squadmate__badge-bg" cx="12" cy="12" r="9.5" strokeWidth="3" />
					<path
						className="ts-squadmate__badge-check"
						d="M7.6 12.2 l3 3 l5.8 -6"
						fill="none"
						strokeWidth="2.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</span>
		);
	}
	if (state === "planning") {
		const badgeSize = topBadgeSizeFor(size);
		const style = { "--ts-squadmate-top-badge-size": `${badgeSize}px` } as CSSProperties;
		return (
			<span
				className="ts-squadmate__badge ts-squadmate__badge--top"
				data-badge="planning"
				style={style}
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<circle className="ts-squadmate__dot ts-squadmate__dot-1" cx="9" cy="15.5" r="3" strokeWidth="1.6" />
					<circle className="ts-squadmate__dot ts-squadmate__dot-2" cx="16.5" cy="8.5" r="4.2" strokeWidth="1.6" />
				</svg>
			</span>
		);
	}
	if (state === "dropped") {
		const badgeSize = topBadgeSizeFor(size);
		const style = { "--ts-squadmate-top-badge-size": `${badgeSize}px` } as CSSProperties;
		return (
			<span
				className="ts-squadmate__badge ts-squadmate__badge--top"
				data-badge="dropped"
				style={style}
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<text
						className="ts-squadmate__z ts-squadmate__z-1"
						x="5"
						y="18"
						fontSize="13"
						fontWeight="700"
						strokeWidth="2.2"
						paintOrder="stroke"
					>
						z
					</text>
					<text
						className="ts-squadmate__z ts-squadmate__z-2"
						x="14"
						y="10"
						fontSize="9.5"
						fontWeight="700"
						strokeWidth="2"
						paintOrder="stroke"
					>
						z
					</text>
				</svg>
			</span>
		);
	}
	return null;
}
