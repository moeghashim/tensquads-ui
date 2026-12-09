import { type CSSProperties, createContext, type ReactNode, useContext } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { squadmatePortraitCrop } from "../../squadmates/portraits.js";
import { AGENT_LOOP_STATES, SQUADMATES } from "../../squadmates/roster.js";

const SquadmatePortraitsContext = createContext<string | null>(null);

export type SquadmatePortraitsProps = {
	baseUrl: string;
	children: ReactNode;
};

export function SquadmatePortraits({ baseUrl, children }: SquadmatePortraitsProps) {
	return <SquadmatePortraitsContext.Provider value={baseUrl}>{children}</SquadmatePortraitsContext.Provider>;
}

const ARABIC_NAMES: Record<AgentSlug, string> = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
	machu: "ماتشو",
	angkor: "أنغكور",
	delphi: "دلفي",
	sydney: "سيدني",
	greenwich: "غرينتش",
	alexandria: "الإسكندرية",
	venice: "البندقية",
};

const ARABIC_STATES: Record<AgentState, string> = {
	waiting: "بانتظارك",
	planning: "تخطيط",
	running: "قيد العمل",
	checking: "قيد التحقق",
	done: "تم",
	sentback: "إعادة للتعديل",
	blocked: "معلّق",
	escalated: "بانتظار قرارك",
	dropped: "أُلغي",
	idle: "في استراحة",
};

const ENGLISH_STATES = Object.fromEntries([...AGENT_LOOP_STATES.map(({ id, label }) => [id, label]), ["idle", "Idle"]]);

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

export function squadmateCharacterName(agent: AgentSlug, locale: Locale = "en"): string {
	const mate = SQUADMATES.find((entry) => entry.name.toLowerCase() === agent);
	return locale === "ar" ? ARABIC_NAMES[agent] : (mate?.name ?? agent);
}

export function squadmateStateLabel(state: AgentState, locale: Locale = "en"): string {
	return locale === "ar" ? ARABIC_STATES[state] : ENGLISH_STATES[state];
}

export function squadmateAccessibleName(agent: AgentSlug, state: AgentState, locale: Locale = "en"): string {
	const name = squadmateCharacterName(agent, locale);
	const stateLabel = squadmateStateLabel(state, locale);
	return `${name}${locale === "ar" ? "،" : ","} ${stateLabel}`;
}

export type SquadmateProps = {
	agent: AgentSlug;
	state: AgentState;
	size?: number;
	locale?: Locale;
	animated?: boolean;
};

export function Squadmate({ agent, state, size = 64, locale = "en", animated = false }: SquadmateProps) {
	const mate = SQUADMATES.find((entry) => entry.name.toLowerCase() === agent);
	if (!mate) throw new Error(`Unknown squadmate agent: ${agent}`);
	if (typeof size !== "number") throw new TypeError("Squadmate size must be a number");

	const baseUrl = useContext(SquadmatePortraitsContext);
	const isBust = size < 64;
	const isSmall = size <= 24;
	const crop = squadmatePortraitCrop(agent, isBust ? "bust" : "full", baseUrl);
	const name = squadmateAccessibleName(agent, state, locale);
	const rootStyle = { "--ts-squadmate-size": `${size}px` } as CSSProperties;

	return (
		<span
			key={animated ? state : undefined}
			className="ts-squadmate"
			style={rootStyle}
			data-state={state}
			data-size={size}
			data-crop={isBust ? "bust" : "full"}
			data-bust={isBust ? "" : undefined}
			data-small={isSmall ? "" : undefined}
			data-animated={animated ? "" : undefined}
		>
			<span className="ts-squadmate__motion">
				<span className="ts-squadmate__frame">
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
