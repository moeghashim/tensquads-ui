import { Link, useRouterState } from "@tanstack/react-router";
import { CopyButton } from "@tensquads/ui/react";
import { addCommand, agentPrompt } from "../agent-prompt";
import { siteCopy } from "../copy";
import type { Locale } from "../state";

export function NewAppPrompt({ locale }: { locale: Locale }) {
	const ar = locale === "ar";
	return (
		<section className="agent-handoff" aria-labelledby="handoff-heading">
			<h2 id="handoff-heading">{ar ? "سلّم المهمة لوكيلك" : "Give it to your agent"}</h2>
			<p>
				{ar
					? "الصق هذا التوجيه في وكيل البرمجة لإنشاء تطبيق جديد. الخطوات اليدوية في الأسفل."
					: "Paste this prompt into your coding agent to make a new app. The manual steps are below."}
			</p>
			<HandoffCode
				locale={locale}
				code={agentPrompt({ kind: "app" }, locale)}
				label={ar ? "توجيه لتطبيق جديد" : "Prompt for a new app"}
				copyLabel={siteCopy[locale].designSystem.copyPrompt}
				wrap
			/>
		</section>
	);
}

export function TemplateAddCommand({ name, locale }: { name: string; locale: Locale }) {
	const ar = locale === "ar";
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	return (
		<div className="agent-handoff">
			<HandoffCode
				locale={locale}
				code={addCommand(name)}
				label={ar ? "أضف هذه الشاشة" : "Add this screen"}
				copyLabel={ar ? "نسخ الأمر" : "Copy command"}
			/>
			<p>
				<Link to="/get-started" search={search}>
					{ar ? "ثبّت @tensquads/ui أولًا." : "Install @tensquads/ui first."}
				</Link>
			</p>
		</div>
	);
}

function HandoffCode({
	locale,
	code,
	label,
	copyLabel,
	wrap,
}: {
	locale: Locale;
	code: string;
	label: string;
	copyLabel: string;
	wrap?: boolean;
}) {
	const copy = siteCopy[locale].getStartedPage;
	return (
		<div className="get-started-code">
			<div className="get-started-code__header">
				<span>{label}</span>
				<CopyButton
					value={code}
					variant={wrap ? "solid" : "soft"}
					size="sm"
					pill
					labels={{ copy: copyLabel, copied: copy.copied, failed: copy.copyFailed }}
				/>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll long commands. */}
			<section aria-label={label} className="get-started-code__scroll" dir="ltr" tabIndex={0}>
				<pre dir={wrap && locale === "ar" ? "rtl" : "ltr"} data-wrap={wrap || undefined}>
					<code>{wrap ? <PromptLines code={code} locale={locale} /> : code}</code>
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
