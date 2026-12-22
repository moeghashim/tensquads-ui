"use client";

import { type CSSProperties, useState } from "react";
import { isolateCurrency } from "../currency.js";

const alphabets = ["0123456789", "٠١٢٣٤٥٦٧٨٩", "۰۱۲۳۴۵۶۷۸۹"];
// Keep intra-number separators (UBA W4/W5) inside one LTR run so RTL does not reverse digit groups like ٠١:٠٠.
const numericRun =
	/[٠-٩]+(?:[.,:/٬٫\u00A0\u060C\u202F\u2044][٠-٩]+)*|(?:(?<![A-Z])[$¢£¥€#])?[0-9۰-۹]+(?:[.,:/+\-٬٫\u00A0\u060C\u202F\u2044][0-9۰-۹]+)*(?:[%°‰‱]|[A-Za-z]+)?/g;

function places(value: string) {
	let place = 0;
	const separators = new Map<string, number>();
	return Array.from(value)
		.reverse()
		.map((glyph) => {
			const alphabet = alphabets.find((digits) => digits.includes(glyph));
			if (alphabet) return { key: `digit-${place++}`, glyph, alphabet };
			const slot = `text-${place}-${glyph}`;
			const occurrence = separators.get(slot) ?? 0;
			separators.set(slot, occurrence + 1);
			return { key: `${slot}-${occurrence}`, glyph };
		});
}

function hasDigits(value: string) {
	return /[0-9٠-٩۰-۹]/.test(value);
}

export function RollingDigits({ value, live = "polite" }: { value: string; live?: "polite" | "off" }) {
	const [frame, setFrame] = useState({ value, previous: value });
	if (frame.value !== value) setFrame({ value, previous: frame.value });

	if (!hasDigits(value)) {
		return <span className="ts-motion-rolling">{isolateCurrency(value)}</span>;
	}

	const previous = new Map(places(frame.previous).map(({ key, glyph }) => [key, glyph]));
	let stagger = 0;
	const parts = places(value)
		.map(({ key, glyph, alphabet }) => {
			if (!alphabet) return { key, glyph, node: <span key={key}>{glyph}</span> };
			const changed = previous.has(key) && previous.get(key) !== glyph;
			return {
				key,
				glyph,
				node: (
					<span key={key} className="ts-motion-wheel">
						<span
							style={
								{
									"--motion-digit": alphabet.indexOf(glyph),
									"--motion-order": changed ? stagger++ : 0,
								} as CSSProperties
							}
						>
							{Array.from(alphabet, (digit) => (
								<span key={digit}>{digit}</span>
							))}
						</span>
					</span>
				),
			};
		})
		.reverse();

	const runs: Array<{ key: string; content: React.ReactNode }> = [];
	let cursor = 0;
	for (const match of value.matchAll(numericRun)) {
		const start = match.index ?? 0;
		const end = start + match[0].length;
		if (start > cursor) {
			runs.push({ key: `prefix-${cursor}`, content: isolateCurrency(value.slice(cursor, start)) });
		}
		runs.push({
			key: `num-${start}`,
			content: (
				<bdi className="ts-motion-number" dir="ltr">
					{parts.slice(start, end).map((part) => part.node)}
				</bdi>
			),
		});
		cursor = end;
	}
	if (cursor < value.length) {
		runs.push({ key: `suffix-${cursor}`, content: isolateCurrency(value.slice(cursor)) });
	}

	return (
		<span className="ts-motion-rolling">
			<span
				className="ts-motion-rolling-text"
				aria-live={live === "polite" ? "polite" : undefined}
				aria-atomic={live === "polite" ? "true" : undefined}
			>
				<bdi key={value} data-ts-play={frame.previous !== value ? "" : undefined}>
					{isolateCurrency(value)}
				</bdi>
			</span>
			<span className="ts-motion-wheels" aria-hidden="true">
				{runs.map((run) => (
					<span key={run.key}>{run.content}</span>
				))}
			</span>
		</span>
	);
}
