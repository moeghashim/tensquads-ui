import { type StageAnswer, type StageView, salesByDay } from "../copy/home-stage";
import type { Locale } from "../state";

export type StageTheme = "light" | "dark";
export type Decision = "approve" | "reject";

export type StageState = {
	view: StageView;
	/** `null` follows the page. */
	locale: Locale | null;
	/** `null` follows the page: the screen has no `data-theme` and inherits the tokens of the site. */
	theme: StageTheme | null;
	refund?: Decision;
	price?: Decision;
	/** The line that Petra said last. */
	answer?: StageAnswer;
	published: boolean;
	soldOut: readonly number[];
	/** Messages that the visitor sent to Petra. */
	sent: readonly string[];
};

export const startState: StageState = {
	view: "dashboard",
	locale: null,
	theme: null,
	published: false,
	soldOut: [],
	sent: [],
};

export type StageActions = {
	decideRefund: (decision: Decision) => void;
	decidePrice: (decision: Decision) => void;
	publish: (published: boolean) => void;
	sell: (index: number, onSale: boolean) => void;
	send: (message: string) => void;
};

export const salesPoints = (days: readonly string[]) =>
	days.map((label, index) => ({ label, value: salesByDay[index] as number }));
