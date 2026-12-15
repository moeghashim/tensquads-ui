"use client";

import {
	type CSSProperties,
	createContext,
	type PointerEvent,
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { squadmatePortraitCrop } from "../../squadmates/portraits.js";
import { SQUADMATES } from "../../squadmates/roster.js";
import { prefersReducedMotion } from "../internal/motion/spring.js";
import { squadmateAccessibleName, squadmateCharacterName, squadmateStateLabel } from "./labels.js";

import type { SquadmateAction } from "./scene/clips.js";

export { squadmateAccessibleName, squadmateCharacterName, squadmateStateLabel };

const SquadmatePortraitsContext = createContext<string | null>(null);

export type SquadmatePortraitsProps = {
	baseUrl: string;
	children: ReactNode;
};

export function SquadmatePortraits({ baseUrl, children }: SquadmatePortraitsProps) {
	return <SquadmatePortraitsContext.Provider value={baseUrl}>{children}</SquadmatePortraitsContext.Provider>;
}

const SquadmateModelsContext = createContext<string | undefined>(undefined);

export type SquadmateModelsProps = {
	baseUrl?: string;
	children: ReactNode;
};

export function SquadmateModels({ baseUrl, children }: SquadmateModelsProps) {
	return <SquadmateModelsContext.Provider value={baseUrl}>{children}</SquadmateModelsContext.Provider>;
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
	action?: SquadmateAction;
	interactive?: boolean;
	showSkeleton?: boolean;
	speed?: number;
	/** Crossfade between rig animations, in seconds. */
	blendDuration?: number;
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

type CanvasComponent = typeof import("./scene/SquadmateCanvas3D.js").SquadmateCanvas3D;
type Studio = { theme: "light" | "dark"; direction: "ltr" | "rtl" };

function useSquadmateScene(enabled: boolean, agent: AgentSlug, modelsBaseUrl?: string) {
	const root = useRef<HTMLSpanElement>(null);
	const [studio, setStudio] = useState<Studio | null>(null);
	const [Canvas, setCanvas] = useState<CanvasComponent | null>(null);
	const [ready, setReady] = useState<{ agent: AgentSlug; modelsBaseUrl?: string } | null>(null);

	useEffect(() => {
		if (!enabled || !root.current) {
			setStudio(null);
			return;
		}
		const dark = window.matchMedia?.("(prefers-color-scheme: dark)");
		const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
		function sync() {
			const element = root.current;
			if (!element || reduced?.matches || element.closest("[data-ts-motion-reduced]")) {
				setStudio(null);
				return;
			}
			const theme = element.closest("[data-theme]")?.getAttribute("data-theme");
			const dir = element.closest("[dir]")?.getAttribute("dir");
			setStudio({
				theme: theme === "dark" || theme === "light" ? theme : dark?.matches ? "dark" : "light",
				direction:
					dir === "rtl" || dir === "ltr" ? dir : getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr",
			});
		}
		const observer = new MutationObserver(sync);
		for (let parent = root.current.parentElement; parent; parent = parent.parentElement) {
			observer.observe(parent, {
				attributeFilter: ["data-theme", "dir", "data-ts-motion-reduced", "class", "style"],
			});
		}
		dark?.addEventListener?.("change", sync);
		reduced?.addEventListener?.("change", sync);
		sync();
		return () => {
			observer.disconnect();
			dark?.removeEventListener?.("change", sync);
			reduced?.removeEventListener?.("change", sync);
		};
	}, [enabled]);

	const active = enabled && studio !== null;
	useEffect(() => {
		if (!active) {
			setCanvas(null);
			setReady(null);
			return;
		}
		let disposed = false;
		import("./scene/SquadmateCanvas3D.js")
			.then(({ SquadmateCanvas3D }) => {
				if (!disposed) setCanvas(() => SquadmateCanvas3D);
			})
			.catch(() => {
				/* Keep the poster if the scene chunk is unavailable. */
			});
		return () => {
			disposed = true;
		};
	}, [active]);

	return {
		root,
		studio,
		Canvas: active ? Canvas : null,
		ready: active && ready?.agent === agent && ready.modelsBaseUrl === modelsBaseUrl,
		onReady: () => setReady({ agent, modelsBaseUrl }),
		onFallback: () => {
			setCanvas(null);
			setReady(null);
		},
	};
}

export function Squadmate({
	agent,
	state,
	size = 64,
	locale = "en",
	animated = false,
	action,
	interactive,
	showSkeleton,
	speed,
	blendDuration,
}: SquadmateProps) {
	const mate = SQUADMATES.find((entry) => entry.name.toLowerCase() === agent);
	if (!mate) throw new Error(`Unknown squadmate agent: ${agent}`);
	if (typeof size !== "number") throw new TypeError("Squadmate size must be a number");

	const baseUrl = useContext(SquadmatePortraitsContext);
	const isBust = size < 64;
	const isSmall = size <= 24;
	const modelsBaseUrl = useContext(SquadmateModelsContext);
	const { root, studio, Canvas, ready, onReady, onFallback } = useSquadmateScene(
		animated && !isBust,
		agent,
		modelsBaseUrl,
	);
	const tilt = animated && !isBust && !ready;
	const frame = useRef<HTMLSpanElement>(null);
	const previous = useRef(state);
	useLayoutEffect(() => {
		if (
			!ready &&
			animated &&
			!isSmall &&
			previous.current !== state &&
			frame.current &&
			!prefersReducedMotion(frame.current)
		) {
			frame.current.dataset.impulse = "";
		}
		previous.current = state;
	}, [state, animated, isSmall, ready]);
	const crop = squadmatePortraitCrop(agent, isBust ? "bust" : "full", baseUrl);
	const name = squadmateAccessibleName(agent, state, locale);
	const rootStyle = { "--ts-squadmate-size": `${size}px` } as CSSProperties;

	return (
		<span
			ref={root}
			key={animated && !Canvas ? state : undefined}
			data-3d-ready={ready || undefined}
			data-interactive={interactive && Canvas ? "" : undefined}
			className="ts-squadmate"
			onPointerMove={tilt ? followPointer : undefined}
			onPointerLeave={tilt ? resetTilt : undefined}
			onPointerCancel={tilt ? resetTilt : undefined}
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
			{Canvas && studio ? (
				<Canvas
					key={`${agent}:${modelsBaseUrl}`}
					{...studio}
					slug={agent}
					state={state}
					modelsBaseUrl={modelsBaseUrl}
					action={action}
					interactive={interactive}
					showSkeleton={showSkeleton}
					speed={speed}
					blendDuration={blendDuration}
					className="ts-squadmate__canvas"
					onReady={onReady}
					onFallback={onFallback}
				/>
			) : null}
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
