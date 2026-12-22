import { createExample, installExample } from "./get-started-examples";
import type { Locale } from "./state";

export const galleryOrigin = "https://tensquads-ui-preview.moe-678.workers.dev";
export const startUrl = `${galleryOrigin}/start.md`;

export function addCommand(template: string) {
	return `npx tensquads-ui add ${template}`;
}

export type AgentPromptTarget =
	| { kind: "app" }
	| { kind: "component"; name: string; page: string }
	| { kind: "template"; name: string; title: string };

export function agentPrompt(target: AgentPromptTarget, locale: Locale) {
	const ar = locale === "ar";
	const goal = {
		app: ar
			? "الهدف: إنشاء تطبيق React جديد يعرض شاشة واحدة جاهزة من @tensquads/ui."
			: "Goal: make a new React app that shows one working screen from @tensquads/ui.",
		component:
			target.kind === "component"
				? ar
					? `الهدف: إضافة مكوّن ${target.name} من @tensquads/ui إلى تطبيق React الحالي.`
					: `Goal: add the ${target.name} component from @tensquads/ui to my React app.`
				: "",
		template:
			target.kind === "template"
				? ar
					? `الهدف: إضافة شاشة «${target.title}» من @tensquads/ui إلى تطبيق React الحالي.`
					: `Goal: add the ${target.title} screen from @tensquads/ui to my React app.`
				: "",
	}[target.kind];
	const read = ar ? `اقرأ هذه الصفحة أولًا: ${startUrl}` : `Read this page first: ${startUrl}`;
	const run =
		target.kind === "app"
			? ar
				? "نفّذ هذه الأوامر:"
				: "Run these commands:"
			: ar
				? "نفّذ في مجلد التطبيق:"
				: "Run in the app folder:";
	const commands = [
		...(target.kind === "app" ? [createExample] : []),
		installExample,
		target.kind === "component"
			? `npx tensquads-ui docs ${target.page}`
			: addCommand(target.kind === "app" ? "dashboard" : target.name),
	].join("\n");
	const next =
		target.kind === "component"
			? ar
				? "استخدم المثال والخصائص من الصفحة التي يطبعها الأمر الأخير."
				: "Use the example and the props from the page that the last command prints."
			: ar
				? "بعدها نفّذ ما يطبعه الأمر الأخير: استيراد الأنماط، وصور الشخصيات، ومثال العرض. ثم ضع بيانات التطبيق مكان البيانات التجريبية."
				: "Then do what the last command prints: style imports, portraits and the render example. Then replace the sample data with my data.";
	const subject = target.kind === "component" ? (ar ? "المكوّن" : "the component") : ar ? "الشاشة" : "the screen";
	const check = ar
		? `للتحقق: ينجح الأمر npm run build، ويظهر ${subject} بشكل صحيح بالإنجليزية، وبالعربية مع lang="ar" dir="rtl".`
		: `To check: npm run build passes, and ${subject} shows correctly in English and, with lang="ar" dir="rtl", in Arabic.`;
	return [goal, read, `${run}\n${commands}`, next, check].join("\n\n");
}
