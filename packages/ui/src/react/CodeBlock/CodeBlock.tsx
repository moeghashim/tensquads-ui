import type { ComponentProps, ReactNode } from "react";
import type { Locale } from "../../schemas/index.js";
import { CopyButton, type CopyButtonLabels } from "../CopyButton/CopyButton.js";

export type CodeBlockLabels = CopyButtonLabels & {
	region?: string;
};

export type CodeBlockProps = Omit<ComponentProps<"div">, "children" | "onCopy"> & {
	code: string;
	highlighted?: ReactNode | readonly ReactNode[];
	language?: string;
	filename?: string;
	tag?: string;
	showLineNumbers?: boolean;
	copyable?: boolean;
	locale?: Locale;
	labels?: CodeBlockLabels;
	timeoutMs?: number;
	onCopy?: (value: string) => void;
	onCopyError?: (error: unknown) => void;
};

export function CodeBlock({
	code,
	highlighted,
	language,
	filename,
	tag,
	showLineNumbers = true,
	copyable = true,
	locale = "en",
	labels,
	timeoutMs,
	onCopy,
	onCopyError,
	className,
	...props
}: CodeBlockProps) {
	const ar = locale === "ar";
	const hasHeader = Boolean(filename || language || tag || copyable);
	const plainLines = code.split("\n");
	const highlightedLines = Array.isArray(highlighted) ? highlighted : null;

	const renderBody = () => {
		if (highlighted !== undefined && !highlightedLines) {
			return highlighted;
		}
		const lines = highlightedLines ?? plainLines;
		if (!showLineNumbers) {
			return lines.map((line, index) => (
				<span key={index} className="ts-code-block__code">
					{line === "" ? " " : line}
				</span>
			));
		}
		return lines.map((line, index) => (
			<span key={index + 1} className="ts-code-block__line">
				<span className="ts-code-block__ln" aria-hidden="true">
					{index + 1}
				</span>
				<span className="ts-code-block__code">{line === "" ? " " : line}</span>
			</span>
		));
	};

	return (
		<div
			{...props}
			dir="ltr"
			data-slot="code-block"
			className={["ts-code-block", className].filter(Boolean).join(" ")}
		>
			{hasHeader && (
				<div className="ts-code-block__head" data-slot="code-block-header">
					<div className="ts-code-block__meta">
						{filename && <span className="ts-code-block__file">{filename}</span>}
						{language && <span className="ts-code-block__lang">{language}</span>}
						{tag && <span className="ts-code-block__tag">{tag}</span>}
					</div>
					{copyable && (
						<CopyButton
							value={code}
							variant="ghost"
							size="sm"
							locale={locale}
							labels={labels}
							timeoutMs={timeoutMs}
							onCopy={onCopy}
							onCopyError={onCopyError}
							dir={ar ? "rtl" : "ltr"}
						/>
					)}
				</div>
			)}
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll horizontally overflowing code. */}
			<div className="ts-code-block__scroll" tabIndex={0}>
				<pre className="ts-code-block__pre">
					<code>{renderBody()}</code>
				</pre>
			</div>
		</div>
	);
}
