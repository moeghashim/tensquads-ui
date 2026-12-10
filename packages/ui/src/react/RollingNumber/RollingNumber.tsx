import type { ComponentProps } from "react";
import type { Locale } from "../../schemas/index.js";
import { formatRollingValue } from "../internal/motion/format.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";

export type RollingNumberProps = Omit<ComponentProps<"span">, "children"> & {
	value: number;
	locale?: Locale;
	format?: Intl.NumberFormatOptions;
	label?: string;
};

export function RollingNumber({ value, locale = "en", format, label, className, ...props }: RollingNumberProps) {
	const formatted = formatRollingValue(value, locale, format);
	return (
		<span
			{...props}
			data-slot="rolling-number"
			className={["ts-rolling-number", className].filter(Boolean).join(" ")}
		>
			{label && <span className="ts-motion-sr-text">{`${label}: `}</span>}
			<RollingDigits value={formatted} />
		</span>
	);
}
