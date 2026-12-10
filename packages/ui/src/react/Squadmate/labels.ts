import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { AGENT_LOOP_STATES, SQUADMATES } from "../../squadmates/roster.js";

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
