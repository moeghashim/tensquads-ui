import { createRoot } from "react-dom/client";
import { ChatReply } from "../../../packages/ui/src/react/index.js";
import "../../../packages/ui/src/styles/layer.css";
import "../../../packages/ui/src/fonts.css";
import "../../../packages/ui/src/tokens/tokens.css";
import "../../../packages/ui/src/styles/styles.css";
import "../../../packages/ui/src/styles/base.css";

// The real replies of v0.30: two prompts, two models, each in English or Arabic.
const replies = import.meta.glob<string>("../../../packages/ui/src/react/ChatReply/replies/*/*/*.txt", {
	query: "?raw",
	import: "default",
	eager: true,
});

function Replies() {
	return (
		<main style={{ padding: "var(--ts-space-4)" }}>
			<h1>Evidence replies</h1>
			{Object.entries(replies).map(([path, text]) => {
				const [prompt, model, file] = path.split("/").slice(-3);
				const name = `${prompt} ${model} ${file.replace(".txt", "")}`;
				const locale = name.endsWith("-ar") ? "ar" : "en";
				return (
					<article key={path} aria-label={name} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
						<ChatReply locale={locale} reply={text} onAction={() => {}} />
					</article>
				);
			})}
		</main>
	);
}

createRoot(document.getElementById("root")!).render(<Replies />);
