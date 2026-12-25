import type { ChatTurn } from "@tensquads/ui/schemas";

export type MapScripts = Record<"competitors" | "late" | "gap", { ask: string; reply: string }>;

export function mapSuggestions(turns: readonly ChatTurn[], maps: MapScripts, initial: readonly string[]) {
	const scripts = Object.values(maps);
	for (let i = turns.length - 1; i >= 0; i--) {
		const turn = turns[i];
		if (turn?.role !== "assistant") continue;
		const latest = scripts.find((script) => script.reply === turn.content);
		if (latest) return scripts.filter((script) => script !== latest).map((script) => script.ask);
	}
	return [...initial, maps.competitors.ask];
}
