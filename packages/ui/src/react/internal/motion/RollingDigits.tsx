import { type CSSProperties, useState } from "react";

const alphabets = ["0123456789", "٠١٢٣٤٥٦٧٨٩", "۰۱۲۳۴۵۶۷۸۹"];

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

export function RollingDigits({ value }: { value: string }) {
	const [frame, setFrame] = useState({ value, previous: value });
	if (frame.value !== value) setFrame({ value, previous: frame.value });

	const previous = new Map(places(frame.previous).map(({ key, glyph }) => [key, glyph]));
	let stagger = 0;
	const wheels = places(value)
		.map(({ key, glyph, alphabet }) => {
			if (!alphabet) return <span key={key}>{glyph}</span>;
			const changed = previous.has(key) && previous.get(key) !== glyph;
			return (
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
			);
		})
		.reverse();

	return (
		<span className="ts-motion-rolling">
			<span className="ts-motion-sr-text" aria-live="polite" aria-atomic="true">
				<bdi>{value}</bdi>
			</span>
			<bdi className="ts-motion-wheels" aria-hidden="true" dir="ltr">
				{wheels}
			</bdi>
			<bdi
				className="ts-motion-rolling-fade"
				aria-hidden="true"
				key={value}
				data-ts-play={frame.previous !== value ? "" : undefined}
			>
				{value}
			</bdi>
		</span>
	);
}
