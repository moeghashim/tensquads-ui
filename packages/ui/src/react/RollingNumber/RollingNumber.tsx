import type { ComponentProps } from "react";
import type { Locale } from "../../schemas/index.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";

export type RollingNumberProps = Omit<ComponentProps<"span">, "children"> & {
	value: number;
	locale?: Locale;
	format?: Intl.NumberFormatOptions;
	label?: string;
};

function formatRollingValue(value: number, locale: Locale, format?: Intl.NumberFormatOptions): string {
	if (!Number.isFinite(value)) return String(value);
	const intlLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	return new Intl.NumberFormat(intlLocale, format).format(value);
}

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
