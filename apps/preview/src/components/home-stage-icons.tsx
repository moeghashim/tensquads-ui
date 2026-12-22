import type { StageView } from "../copy/home-stage";

export const viewIcons: Record<StageView, string> = {
	dashboard: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
	chat: "M4 5h16v11H9l-5 4z",
	website: "M3 5h18v14H3zM3 10h18",
	menu: "M5 6h14M5 12h14M5 18h9",
};

export const cupIcon = "M6 8h11v5a5.5 5.5 0 0 1-11 0zM17 9h2a2.5 2.5 0 0 1 0 5h-2.4M8 3v2M12 3v2";

export const playIcon = "M8 5l11 7-11 7z";
export const stopIcon = "M7 7h10v10H7z";

export function Glyph({ d }: { d: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={d} />
		</svg>
	);
}
