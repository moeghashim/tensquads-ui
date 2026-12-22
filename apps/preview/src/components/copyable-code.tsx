import { CopyButton } from "@tensquads/ui/react";
import type { Locale } from "../state";

export type CopyLabels = { copy: string; copied: string; copyFailed: string };

export function CopyableCode({
	code,
	label,
	copy,
	language,
	wrap,
	variant = "ghost",
	promptLocale,
}: {
	code: string;
	label: string;
	copy: CopyLabels;
	language?: string;
	wrap?: boolean;
	variant?: "ghost" | "soft" | "solid";
	promptLocale?: Locale;
}) {
	const direction = promptLocale ? (promptLocale === "ar" ? "rtl" : "ltr") : wrap ? "auto" : "ltr";
	return (
		<div className="get-started-code">
			<div className="get-started-code__header">
				<span>{label}</span>
				<CopyButton
					value={code}
					variant={variant}
					pill={variant !== "ghost"}
					size="sm"
					labels={{ copy: copy.copy, copied: copy.copied, failed: copy.copyFailed }}
				/>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll long code samples. */}
			<section aria-label={label} className="get-started-code__scroll" dir="ltr" tabIndex={0}>
				<pre dir={direction} data-wrap={wrap || undefined}>
					<code className={language ? `language-${language}` : undefined}>
						{promptLocale ? <PromptLines code={code} locale={promptLocale} /> : code}
					</code>
				</pre>
			</section>
		</div>
	);
}

// Each line has its own direction. The text content stays equal to the copied text.
function PromptLines({ code, locale }: { code: string; locale: Locale }) {
	let offset = 0;
	return code.split("\n").map((line) => {
		const start = offset;
		offset += line.length + 1;
		const rtl = locale === "ar" && !/^(?:npm|npx|cd) /.test(line);
		return (
			<span key={start} data-line="" dir={rtl ? "rtl" : "ltr"}>
				{rtl ? isolateLatin(line) : line}
				{offset <= code.length ? "\n" : null}
			</span>
		);
	});
}

// Keeps addresses, commands and attributes in order inside right-to-left text.
function isolateLatin(line: string) {
	let offset = 0;
	return line.split(/([A-Za-z@](?:[ -~]*[A-Za-z0-9"/])?)/).map((part, position) => {
		const start = offset;
		offset += part.length;
		return position % 2 ? (
			<bdi key={start} dir="ltr">
				{part}
			</bdi>
		) : (
			part
		);
	});
}
