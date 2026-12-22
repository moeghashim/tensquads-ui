import type { ReactNode } from "react";

// "US$" in a right-to-left run reorders to "$US", so the letters and the sign stay in one left-to-right run.
const letterCurrency = /([A-Z]{1,3}\p{Sc})/u;

export function isolateCurrency(text: ReactNode): ReactNode {
	if (typeof text !== "string") return text;
	const parts = text.split(letterCurrency);
	if (parts.length === 1) return text;
	// The split puts each currency at an odd index.
	return parts.map((part, index) =>
		index % 2 ? (
			<bdi key={index} dir="ltr">
				{part}
			</bdi>
		) : (
			part
		),
	);
}
