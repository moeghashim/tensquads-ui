import { galleryOrigin } from "../../../scripts/gallery-origin";
import { createExample, installExample } from "./install-commands";
import type { Locale } from "./state";

const startUrl = `${galleryOrigin}/start.md`;

export function addCommand(template: string) {
	return `npx tensquads-ui add ${template}`;
}

export type AgentPromptTarget =
	| { kind: "app" }
	| { kind: "component"; name: string; page: string }
	| { kind: "template"; name: string; title: string };

export const handoffCopy = {
	en: {
		title: "Give it to your agent",
		lead: "Paste this prompt into your coding agent to make a new app. The manual steps are below.",
	},
	ar: {
		title: "سلّم المهمة لوكيلك",
		lead: "الصق هذا التوجيه في وكيل البرمجة لإنشاء تطبيق جديد. الخطوات اليدوية في الأسفل.",
	},
};

// The start page says what the library is and how it works. The prompt only says what that page cannot know.
export function agentPrompt(target: AgentPromptTarget, locale: Locale, install = installExample) {
	const ar = locale === "ar";
	const read = ar ? `اقرأ هذه الصفحة أولًا: ${startUrl}` : `Read this page first: ${startUrl}`;
	const data = ar ? "ضع بيانات التطبيق مكان البيانات التجريبية." : "Replace the sample data with my data.";
	let goal: string;
	let run = ar ? "نفّذ في مجلد التطبيق:" : "Run in the app folder:";
	let commands: string[];
	let next: string;
	if (target.kind === "app") {
		goal = ar
			? "الهدف: إنشاء تطبيق React جديد يعرض شاشة واحدة جاهزة من @tensquads/ui."
			: "Goal: make a new React app that shows one working screen from @tensquads/ui.";
		run = ar ? "نفّذ هذه الأوامر:" : "Run these commands:";
		commands = [createExample, install, addCommand("owner-home")];
		next = ar
			? `بعدها نفّذ ما يطبعه الأمر الأخير. ضع أسطر الأنماط في src/main.tsx مكان السطر الذي يستورد index.css، وضع الصفحة في src/App.tsx. ${data} لا تستخدم هيكل التطبيق إلا إذا كان للتطبيق أكثر من صفحة: ${addCommand("app-shell")}.`
			: `Then do what the last command prints. Put the style lines in src/main.tsx in place of the index.css import, and the page in src/App.tsx. ${data} Use the app shell only if my app has more than one page: ${addCommand("app-shell")}.`;
	} else if (target.kind === "component") {
		goal = ar
			? `الهدف: إضافة مكوّن ${target.name} من @tensquads/ui إلى تطبيق React الحالي.`
			: `Goal: add the ${target.name} component from @tensquads/ui to my React app.`;
		commands = [install, `npx tensquads-ui docs ${target.page}`];
		next = ar
			? "اعرض مثال تلك الصفحة على إحدى شاشات التطبيق ببيانات التطبيق، بالإنجليزية والعربية. وإذا لم يحمّل التطبيق أنماط المكتبة بعد، فأضفها كما في صفحة البداية."
			: "Show the example from that page on a screen of my app, with my data in English and Arabic. If the app does not load the library styles yet, add them as the start page says.";
	} else {
		goal = ar
			? `الهدف: إضافة شاشة «${target.title}» من @tensquads/ui إلى تطبيق React الحالي.`
			: `Goal: add the ${target.title} screen from @tensquads/ui to my React app.`;
		commands = [install, addCommand(target.name)];
		next = ar
			? `بعدها نفّذ ما يطبعه الأمر الأخير. وإذا عرض أيضًا صفحة بتنقّل جانبي، فاستخدمها ما لم يكن للتطبيق تنقّله الخاص. ${data}`
			: `Then do what the last command prints. If it also shows a page with side navigation, use that page, unless my app has its own navigation. ${data}`;
	}
	const check = ar
		? "للتحقق: ينجح الأمر npm run build، ثم طبّق القاعدة ٥ في صفحة البداية."
		: "To check: npm run build passes. Then do rule 5 of the start page.";
	return [goal, read, `${run}\n${commands.join("\n")}`, next, check].join("\n\n");
}
