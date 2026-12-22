import { Link, useRouterState } from "@tanstack/react-router";
import { addCommand, agentPrompt, handoffCopy } from "../agent-prompt";
import { siteCopy } from "../copy";
import { type Locale, readerSearch } from "../state";
import { CopyableCode } from "./copyable-code";

export function NewAppPrompt({ locale }: { locale: Locale }) {
	const ar = locale === "ar";
	return (
		<section className="agent-handoff" aria-labelledby="handoff-heading">
			<h2 id="handoff-heading">{handoffCopy[locale].title}</h2>
			<p>{handoffCopy[locale].lead}</p>
			<CopyableCode
				code={agentPrompt({ kind: "app" }, locale)}
				label={ar ? "توجيه لتطبيق جديد" : "Prompt for a new app"}
				copy={{ ...siteCopy[locale].getStartedPage, copy: siteCopy[locale].designSystem.copyPrompt }}
				variant="solid"
				promptLocale={locale}
				wrap
			/>
		</section>
	);
}

export function TemplateAddCommand({ name, locale }: { name: string; locale: Locale }) {
	const ar = locale === "ar";
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	return (
		<div className="agent-handoff">
			<CopyableCode
				code={addCommand(name)}
				label={ar ? "أضف هذه الشاشة" : "Add this screen"}
				copy={{ ...siteCopy[locale].getStartedPage, copy: ar ? "نسخ الأمر" : "Copy command" }}
				variant="soft"
			/>
			<p>
				<Link to="/get-started" search={search}>
					{ar ? "ثبّت @tensquads/ui أولًا." : "Install @tensquads/ui first."}
				</Link>
			</p>
		</div>
	);
}
